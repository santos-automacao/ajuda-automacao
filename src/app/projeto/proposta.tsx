// Proposta pronta: salvar PDF, enviar no WhatsApp, prévia e guia de instalação.
// Referência: docs/prototipo/7-proposta.html
import { Redirect, router } from 'expo-router';
import { useEffect, useEffectEvent, useState } from 'react';
import { Linking, Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Cartao, TituloSecao } from '@/componentes/Blocos';
import { Botao } from '@/componentes/Botoes';
import { Ilustracao } from '@/componentes/Ilustracao';
import { Carregando, Tela } from '@/componentes/Tela';
import { Texto } from '@/componentes/Texto';
import { marcaModelo } from '@/dados/catalogo';
import { useApp, useMarcarTela } from '@/estado/projeto';
import { useSessao } from '@/estado/sessao';
import { formatarReais } from '@/logica/dinheiro';
import { irPara, voltarOu } from '@/logica/navegar';
import { salvarOrcamento } from '@/logica/nuvem';
import { salvarPdf } from '@/logica/pdf';
import { vibrar } from '@/logica/vibrar';
import { calcularTotais, dataDeHoje, htmlProposta, linkWhatsapp, montarEnvio, textoWhatsapp } from '@/logica/proposta';
import { recomendar } from '@/logica/recomendar';
import { cores, entrelinha, fonte, peso, sombraBarra } from '@/tema';

type Mensagem = { texto: string; tipo: 'ok' | 'erro' };

type Nuvem = 'guardando' | 'guardado' | 'na-fila';

export default function TelaProposta() {
  const { estado, dispatch } = useApp();
  const { sessao } = useSessao();
  const [mensagem, setMensagem] = useState<Mensagem | null>(null);
  const [nuvem, setNuvem] = useState<Nuvem>('guardando');
  const { width } = useWindowDimensions();
  useMarcarTela('/projeto/proposta');
  const { projeto, perfil } = estado;
  const usuario = sessao?.user.id;

  const rec = projeto ? recomendar(projeto) : null;
  const totais = projeto && rec ? calcularTotais(projeto, perfil, rec) : null;
  const html = projeto && rec && totais ? htmlProposta(projeto, perfil, rec, totais) : '';

  /** Guarda na conta (ou na fila, sem internet). O banco devolve o número do orçamento. */
  const guardar = async (enviado: boolean) => {
    if (!usuario || !projeto || !rec || !totais) return;
    setNuvem('guardando');
    const numero = await salvarOrcamento(usuario, montarEnvio(projeto, perfil, rec, totais, html, enviado)).catch(() => null);
    if (numero) dispatch({ tipo: 'numero', projetoId: projeto.id, numero });
    setNuvem(numero ? 'guardado' : 'na-fila');
  };
  const aoMudarProposta = useEffectEvent(() => guardar(false));

  // Chegou na proposta (ou ela mudou, ex.: recebeu o número): guarda na conta. A espera curta
  // junta mudanças seguidas num envio só.
  useEffect(() => {
    if (!html) return;
    const espera = setTimeout(aoMudarProposta, 600);
    return () => clearTimeout(espera);
  }, [html]);

  if (!estado.carregado) return <Carregando />;
  if (!projeto || !rec || !totais) return <Redirect href="/" />;

  const eletricistaCompra = projeto.quemCompra === 'eletricista';
  const linhas = rec.grupos.flatMap((g) => g.linhas);
  const lado = width >= 700;

  const pdf = async () => {
    try {
      // A janela do PDF abre primeiro (o navegador bloqueia janela aberta depois de esperar a internet).
      const resultado = await salvarPdf(html);
      guardar(true);
      if (resultado !== 'bloqueado') vibrar('sucesso');
      if (resultado === 'bloqueado') {
        setMensagem({ tipo: 'erro', texto: 'O navegador bloqueou a janela do PDF. Permita pop-ups para este site e toque de novo.' });
      } else if (Platform.OS === 'web') {
        setMensagem({ tipo: 'ok', texto: 'Escolha “Salvar como PDF” e anexe no WhatsApp.' });
      }
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Não foi possível gerar o PDF. Tente de novo.' });
    }
  };

  const whatsapp = () => {
    Linking.openURL(linkWhatsapp(projeto.cliente.telefone, textoWhatsapp(projeto, perfil, rec, totais)));
    guardar(true);
  };

  const textoNuvem: Record<Nuvem, string> = {
    guardando: 'Guardando na sua conta...',
    guardado: `☁️ Guardado na sua conta${projeto.numero ? ` como orçamento nº ${projeto.numero}` : ''}. Veja em “Meus orçamentos”.`,
    'na-fila': 'Sem internet agora: o orçamento ficou guardado no aparelho e vai para a sua conta quando a internet voltar.',
  };

  return (
    <Tela
      cabecalho="fechar"
      tituloCabecalho="Proposta"
      voltar={() => voltarOu('/projeto/valores')}
      continuar={() => router.replace('/')}
      textoContinuar="Início">
      <Cartao estilo={s.pronta}>
        <View style={s.okBola}>
          <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
            <Path d="M5 12l5 5 9-10" stroke={cores.sucessoTexto} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        </View>
        <View style={s.prontaTextos}>
          <Texto style={s.prontaTitulo} accessibilityRole="header">
            {projeto.numero ? `Proposta nº ${projeto.numero} pronta!` : 'Proposta pronta!'}
          </Texto>
          <Texto style={s.prontaTexto}>Salve o PDF e envie para o cliente.</Texto>
        </View>
      </Cartao>

      <View style={[s.acoes, lado && s.acoesLado]}>
        <Botao texto="Salvar PDF" onPress={pdf} estilo={[s.salvar, lado && s.metade]} />
        <Botao
          variante="whatsapp"
          texto="Enviar no WhatsApp"
          detalhe={projeto.cliente.telefone ? `Para ${projeto.cliente.nome || projeto.cliente.telefone}` : 'Você escolhe o contato'}
          onPress={whatsapp}
          estilo={[s.whatsapp, lado && s.metade]}
        />
      </View>
      {mensagem ? (
        <Texto accessibilityRole="alert" style={[s.mensagem, mensagem.tipo === 'erro' && s.mensagemErro]}>
          {mensagem.texto}
        </Texto>
      ) : null}
      <Texto style={[s.nuvem, nuvem === 'na-fila' && s.nuvemFila]} accessibilityLiveRegion="polite">
        {textoNuvem[nuvem]}
      </Texto>

      <TituloSecao>Prévia do PDF</TituloSecao>
      <View style={s.folha}>
        <View style={s.cabecalho}>
          <View style={s.cabecalhoTextos}>
            <Texto style={s.folhaTitulo}>Proposta de automação residencial</Texto>
            <Texto style={s.data}>
              {projeto.numero ? `Orçamento nº ${projeto.numero}, ` : ''}
              {dataDeHoje()}, validade 15 dias
            </Texto>
          </View>
          <Ilustracao nome="imovel_casa" tamanho={40} />
        </View>
        <Texto style={s.pessoas}>
          Cliente: <Texto style={s.negrito}>{projeto.cliente.nome || '—'}</Texto>. Eletricista:{' '}
          <Texto style={s.negrito}>{perfil.nome || '—'}</Texto>
        </Texto>

        <View style={s.equipamentos}>
          <Texto style={s.secao}>Equipamentos</Texto>
          {linhas.map((linha) => (
            <View key={linha.chave} style={s.item}>
              <Ilustracao nome={linha.ilustracao} tamanho={20} />
              <Texto style={s.itemTexto}>
                {linha.quantidade} × {linha.descricao ?? linha.titulo}{' '}
                <Texto style={s.itemMarca}>{linha.produto ? marcaModelo(linha.produto) : 'a definir'}</Texto>
              </Texto>
            </View>
          ))}
        </View>

        {eletricistaCompra ? (
          <View style={s.subtotal}>
            <Texto style={s.subtotalTexto}>Equipamentos</Texto>
            <Texto style={s.subtotalTexto}>{formatarReais(totais.totalEquipamentos)}</Texto>
          </View>
        ) : null}
        <View style={s.total}>
          <Texto style={s.totalRotulo}>{eletricistaCompra ? 'Total' : 'Total mão de obra'}</Texto>
          <Texto style={s.totalValor}>{formatarReais(totais.total)}</Texto>
        </View>
      </View>

      <Botao
        variante="secundario"
        texto="Como instalar (guia da obra)"
        estiloTexto={s.guiaTexto}
        onPress={() => irPara('/projeto/instalacao')}
      />
    </Tela>
  );
}

const s = StyleSheet.create({
  nuvem: { fontSize: fonte.texto, color: cores.sucessoTexto, fontWeight: peso.forte, textAlign: 'center', lineHeight: entrelinha.texto },
  nuvemFila: { color: cores.atencaoTexto },
  pronta: { flexDirection: 'row', alignItems: 'center', gap: 14, flexGrow: 0 },
  okBola: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: cores.sucessoClaro,
    alignItems: 'center',
    justifyContent: 'center',
  },
  prontaTextos: { flex: 1 },
  prontaTitulo: { fontSize: fonte.pergunta, fontWeight: peso.forte, color: cores.texto },
  prontaTexto: { fontSize: fonte.texto, color: cores.textoSuave, marginTop: 4 },
  acoes: { gap: 14 },
  acoesLado: { flexDirection: 'row' },
  metade: { flex: 1 },
  salvar: { minHeight: 62, borderRadius: 31 },
  whatsapp: { minHeight: 66, borderRadius: 33 },
  mensagem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: cores.sucessoClaro,
    color: cores.sucessoTextoForte,
    fontSize: fonte.texto,
    fontWeight: peso.medio,
  },
  mensagemErro: { backgroundColor: cores.atencaoFundo, color: cores.atencaoTexto },
  folha: {
    backgroundColor: cores.cartao,
    borderRadius: 20,
    padding: 18,
    gap: 12,
    boxShadow: sombraBarra.boxShadow,
  },
  cabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    borderBottomWidth: 3,
    borderBottomColor: cores.primaria,
    paddingBottom: 10,
  },
  cabecalhoTextos: { flex: 1 },
  folhaTitulo: { fontSize: fonte.tituloCartao, fontWeight: peso.forte, color: cores.texto },
  data: { fontSize: fonte.detalhe, color: cores.textoSuave, marginTop: 4 },
  pessoas: { fontSize: fonte.texto, color: cores.texto },
  negrito: { fontWeight: peso.forte },
  equipamentos: { gap: 6 },
  secao: { fontSize: fonte.texto, fontWeight: peso.forte, color: cores.texto },
  item: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  itemTexto: { flex: 1, fontSize: fonte.detalhe, color: cores.texto },
  itemMarca: { color: cores.textoSuave },
  subtotal: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  subtotalTexto: { fontSize: fonte.texto, color: cores.texto },
  total: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    borderTopWidth: 2,
    borderTopColor: cores.primaria,
    paddingTop: 8,
  },
  totalRotulo: { fontSize: fonte.tituloCartao, fontWeight: peso.forte, color: cores.texto },
  totalValor: { fontSize: fonte.tituloCartao, fontWeight: peso.forte, color: cores.texto },
  guiaTexto: { fontSize: fonte.tituloCartao },
});
