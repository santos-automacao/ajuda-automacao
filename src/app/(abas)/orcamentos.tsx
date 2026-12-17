// "Meus orçamentos": lista com número, cliente, data e valor. Tocou, abre o PDF
// (a cópia exata da proposta que foi gerada). Decisão do dono, 29/11/2026.
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated';

import { Aviso, Selo } from '@/componentes/Blocos';
import { Botao } from '@/componentes/Botoes';
import { Icone } from '@/componentes/Icone';
import { Carregando, Tela } from '@/componentes/Tela';
import { Texto } from '@/componentes/Texto';
import { Tocavel } from '@/componentes/Tocavel';
import { useSessao } from '@/estado/sessao';
import { formatarReais } from '@/logica/dinheiro';
import { listarOrcamentos, pdfDoOrcamento, type ResumoOrcamento } from '@/logica/nuvem';
import { abrirPdf } from '@/logica/pdf';
import { cores, espaco, fonte, movimento, peso, raio, sombra, TOQUE_MINIMO } from '@/tema';

function dataCurta(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

export default function MeusOrcamentos() {
  const { sessao } = useSessao();
  const usuario = sessao?.user.id ?? '';
  const [lista, setLista] = useState<ResumoOrcamento[] | null>(null);
  const [semInternet, setSemInternet] = useState(false);
  const [abrindo, setAbrindo] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [recarregar, setRecarregar] = useState(0);

  useEffect(() => {
    let ativo = true;
    listarOrcamentos(usuario)
      .then((r) => {
        if (!ativo) return;
        setLista(r.lista);
        setSemInternet(r.semInternet);
      })
      .catch(() => ativo && (setLista([]), setSemInternet(true)));
    return () => {
      ativo = false;
    };
  }, [usuario, recarregar]);

  async function abrir(orcamento: ResumoOrcamento) {
    if (abrindo) return;
    setAbrindo(orcamento.id);
    setMensagem(null);
    try {
      const r = await abrirPdf(() => pdfDoOrcamento(usuario, orcamento.id));
      if (r === 'bloqueado') setMensagem('O navegador bloqueou a janela do PDF. Permita pop-ups para este site e toque de novo.');
      else if (r === 'sem-dados') setMensagem('Não foi possível abrir este PDF. Para abrir, o aparelho precisa de internet.');
      else if (Platform.OS === 'web') setMensagem('Na janela que abriu, escolha “Salvar como PDF” ou “Imprimir”.');
    } finally {
      setAbrindo(null);
    }
  }

  if (lista === null) return <Carregando />;

  return (
    <Tela
      cabecalho="abas"
      tituloCabecalho="Meus orçamentos"
      comAbas
      subtitulo="Toque num orçamento para abrir o PDF.">
      {semInternet ? (
        <Aviso nivel="info" itens={['Sem internet: mostrando a última lista guardada neste aparelho.']}>
          <Botao variante="secundario" texto="Tentar de novo" onPress={() => setRecarregar((n) => n + 1)} />
        </Aviso>
      ) : null}
      {mensagem ? <Aviso nivel="info" itens={[mensagem]} /> : null}

      {lista.length === 0 ? (
        <Aviso
          nivel="info"
          titulo="Nenhum orçamento ainda"
          itens={['O orçamento aparece aqui quando você chega na tela “Proposta pronta”.']}
        />
      ) : null}

      <View style={s.lista} accessibilityRole="list">
        {lista.map((o, i) => (
          // Os cartões entram um depois do outro (só os 6 primeiros, para não demorar).
          <Animated.View key={o.id} entering={i < 6 ? entradaCartao(i) : undefined}>
            <Tocavel
              accessibilityRole="button"
              accessibilityLabel={`Orçamento ${o.numero ? `número ${o.numero}` : 'sem número'}, ${o.clienteNome || 'sem nome do cliente'}, ${dataCurta(o.data)}, ${formatarReais(o.total)}. Abrir PDF.`}
              onPress={() => abrir(o)}
              disabled={!!abrindo}
              style={({ pressed }) => [s.cartao, pressed && s.cartaoPressionado]}>
              <View style={s.linha}>
                <Texto style={s.cliente} numberOfLines={1}>
                  {o.clienteNome || 'Cliente sem nome'}
                </Texto>
                <Texto style={s.data}>{dataCurta(o.data)}</Texto>
              </View>
              <View style={s.linha}>
                <Texto style={s.numero}>{o.numero ? `Nº ${o.numero}` : 'Nº a definir'}</Texto>
                <Texto style={s.valor}>{formatarReais(o.total)}</Texto>
              </View>
              {o.pendente ? <Selo texto="Aguardando internet para guardar na conta" /> : null}
              <View style={s.rodape}>
                <Icone nome="orcamentos" tamanho={18} cor={cores.primaria} />
                <Texto style={s.abrir}>{abrindo === o.id ? 'Abrindo...' : 'Abrir PDF'}</Texto>
                <Icone nome="seta" tamanho={18} cor={cores.primaria} />
              </View>
            </Tocavel>
          </Animated.View>
        ))}
      </View>
    </Tela>
  );
}

function entradaCartao(i: number) {
  return FadeInDown.withInitialValues({ transform: [{ translateY: -6 }] })
    .duration(movimento.aviso)
    .delay(i * movimento.sequencia)
    .reduceMotion(ReduceMotion.System);
}

const s = StyleSheet.create({
  lista: { gap: espaco.entreCartoes },
  cartao: {
    minHeight: TOQUE_MINIMO,
    gap: 6,
    backgroundColor: cores.cartao,
    borderRadius: raio.cartao,
    padding: espaco.dentroCartao,
    ...sombra,
  },
  cartaoPressionado: { backgroundColor: cores.trilho },
  linha: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  cliente: { flex: 1, minWidth: 0, fontSize: fonte.tituloCartao, fontWeight: peso.medio },
  data: { fontSize: fonte.detalhe, color: cores.textoSuave },
  numero: { color: cores.textoSuave },
  valor: { fontWeight: peso.medio, fontVariant: ['tabular-nums'] },
  rodape: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: cores.divisoria,
  },
  abrir: { flex: 1, fontWeight: peso.medio, color: cores.primaria },
});
