// Passo 5 — equipamentos recomendados, alertas elétricos e serviços adicionais.
// Referência: docs/prototipo/5-equipamentos.html
import { Redirect } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Aviso, Cartao, Grade, Selo, TituloSecao } from '@/componentes/Blocos';
import { BotaoPequeno } from '@/componentes/Botoes';
import { Ilustracao } from '@/componentes/Ilustracao';
import { Carregando, Tela } from '@/componentes/Tela';
import { marcaModelo, type Produto } from '@/dados/catalogo';
import type { NomeIlustracao } from '@/dados/ilustracoes';
import { useApp, useMarcarTela } from '@/estado/projeto';
import { irPara, voltarOu } from '@/logica/navegar';
import { desenhoDoServico, recomendar, type Linha } from '@/logica/recomendar';
import { cores, raio, sombra } from '@/tema';

const NOME_ASSISTENTE = { alexa: 'Alexa', google: 'Google', nenhum: 'Sem assistente' } as const;

export default function TelaLista() {
  const { estado, dispatch } = useApp();
  const [aberta, setAberta] = useState<string | null>(null);
  useMarcarTela('/projeto/lista');
  const projeto = estado.projeto;

  if (!estado.carregado) return <Carregando />;
  if (!projeto) return <Redirect href="/" />;

  const rec = recomendar(projeto);
  const atencao = rec.alertas.filter((a) => a.nivel === 'atencao').map((a) => a.mensagem);
  const lembretes = rec.alertas.filter((a) => a.nivel === 'info').map((a) => a.mensagem);
  const adicionais = rec.servicos.filter((s) => s.adicional);
  const { tensao, assistente } = projeto.respostas;
  const vazio = rec.grupos.length === 0;

  return (
    <Tela
      passo={5}
      titulo="Equipamentos recomendados"
      subtitulo="Confira a lista. Toque em “Trocar” para ver outras opções."
      voltar={() => voltarOu('/projeto/perguntas?q=0')}
      continuar={() => irPara('/projeto/valores')}
      podeContinuar={!vazio}
      motivo="Nenhum item foi escolhido nos cômodos.">
      {tensao || assistente ? (
        <View style={s.fichas}>
          {tensao ? <Ficha desenho="q_tensao" texto={tensao === 'ambas' ? '127 V e 220 V' : `${tensao} V`} /> : null}
          {assistente ? <Ficha desenho="q_assistente" texto={NOME_ASSISTENTE[assistente]} /> : null}
        </View>
      ) : null}

      {vazio ? (
        <Aviso nivel="info" titulo="Nenhum item escolhido" itens={['Volte ao passo 3 e use + nos itens de cada cômodo.']} />
      ) : null}

      {atencao.length > 0 ? <Aviso titulo="Atenção elétrica" itens={atencao} ilustracao="q_quadro" /> : null}

      <Grade>
        {rec.grupos.flatMap((grupo) =>
          grupo.linhas.map((linha) => (
            <CartaoLinha
              key={linha.chave}
              rotulo={linha.descricao ? `${grupo.titulo} · ${linha.descricao}` : grupo.titulo}
              linha={linha}
              aberta={aberta === linha.chave}
              onAbrir={() => setAberta(aberta === linha.chave ? null : linha.chave)}
              onTrocar={(produto) => {
                dispatch({ tipo: 'trocar', chave: linha.chave, produtoId: produto.id });
                setAberta(null);
              }}
            />
          )),
        )}
      </Grade>

      {adicionais.length > 0 ? (
        <Cartao estilo={s.cartao}>
          <TituloSecao>Serviços adicionais</TituloSecao>
          {adicionais.map((servico) => (
            <View key={servico.servico} style={s.servico}>
              <Ilustracao nome={desenhoDoServico(servico.servico)} tamanho={36} />
              <Text style={s.servicoNome}>{servico.servico}</Text>
              <Text style={s.servicoQtd}>×{servico.quantidade}</Text>
            </View>
          ))}
        </Cartao>
      ) : null}

      {lembretes.length > 0 ? <Aviso nivel="info" titulo="Para lembrar" itens={lembretes} /> : null}
    </Tela>
  );
}

/** Ficha pequena com o que foi respondido (tensão, assistente). */
function Ficha({ desenho, texto }: { desenho: NomeIlustracao; texto: string }) {
  return (
    <View style={s.ficha}>
      <Ilustracao nome={desenho} tamanho={26} />
      <Text style={s.fichaTexto}>{texto}</Text>
    </View>
  );
}

function CartaoLinha(props: {
  rotulo: string;
  linha: Linha;
  aberta: boolean;
  onAbrir: () => void;
  onTrocar: (p: Produto) => void;
}) {
  const { rotulo, linha, aberta, onAbrir, onTrocar } = props;
  const p = linha.produto;
  const opcoes = linha.alternativas.length;
  const verificado = p?.status === 'Verificado';
  return (
    <Cartao estilo={s.cartao}>
      <View style={s.linhaTopo}>
        <Ilustracao nome={linha.ilustracao} tamanho={48} />
        <View style={s.linhaTextos}>
          <Text style={s.rotulo}>{rotulo}</Text>
          <Text style={s.produtoNome}>{p ? p.nome : linha.titulo}</Text>
          <Text style={s.produtoMarca}>{p ? marcaModelo(p) : 'Produto a definir'}</Text>
        </View>
        <View style={s.quantidade} accessible accessibilityLabel={`Quantidade: ${linha.quantidade}`}>
          <Text style={s.quantidadeTexto}>×{linha.quantidade}</Text>
        </View>
      </View>
      <View style={s.linhaPe}>
        <View style={s.selos}>
          {p ? <Selo texto={verificado ? 'Verificado' : 'Em verificação'} cor={verificado ? 'sucesso' : 'atencao'} /> : null}
          {p?.fabricadoBrasil?.startsWith('Sim') ? <Selo texto="Fabricado no Brasil" cor="sucesso" /> : null}
          {p?.protocolo?.includes('Zigbee') ? <Selo texto="Precisa de central" cor="info" /> : null}
        </View>
        <BotaoPequeno
          texto={opcoes === 0 ? 'Única opção' : aberta ? 'Fechar' : `Trocar (${opcoes})`}
          desabilitado={opcoes === 0}
          onPress={onAbrir}
        />
      </View>
      {linha.nota ? <Text style={s.nota}>{linha.nota}</Text> : null}
      {aberta ? (
        <View style={s.alternativas}>
          {linha.alternativas.map((alt) => (
            <Pressable
              key={alt.id}
              onPress={() => onTrocar(alt)}
              accessibilityRole="button"
              accessibilityLabel={`Trocar por ${alt.nome}, ${marcaModelo(alt)}`}
              style={({ pressed }) => [s.alternativa, pressed && s.alternativaPressionada]}>
              <Text style={s.alternativaNome}>{alt.nome}</Text>
              <Text style={s.alternativaMarca}>{marcaModelo(alt)}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </Cartao>
  );
}

const s = StyleSheet.create({
  fichas: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  ficha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingLeft: 6,
    paddingRight: 12,
    borderRadius: raio.cartao,
    borderWidth: 1,
    borderColor: cores.bordaVidro,
    backgroundColor: cores.cartao,
    ...sombra,
  },
  fichaTexto: { fontSize: 14, fontWeight: '700', color: cores.texto },
  cartao: { padding: 14, gap: 10 },
  linhaTopo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  linhaTextos: { flex: 1, minWidth: 0, gap: 2 },
  rotulo: { fontSize: 13, fontWeight: '700', color: cores.textoSuave },
  produtoNome: { fontSize: 16, fontWeight: '800', lineHeight: 21, color: cores.texto },
  produtoMarca: { fontSize: 14, color: cores.textoSuave },
  quantidade: {
    minWidth: 48,
    height: 40,
    borderRadius: 14,
    backgroundColor: cores.primaria,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  quantidadeTexto: { fontSize: 18, fontWeight: '800', color: '#FFFFFF' },
  linhaPe: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  selos: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  nota: { fontSize: 13, color: cores.atencaoTexto, fontStyle: 'italic' },
  alternativas: { gap: 8 },
  alternativa: {
    minHeight: 54,
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: raio.campo,
    borderWidth: 1,
    borderColor: cores.bordaVidro,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
  },
  alternativaPressionada: { backgroundColor: cores.cartaoSolido },
  alternativaNome: { fontSize: 15, fontWeight: '700', color: cores.texto },
  alternativaMarca: { fontSize: 13, color: cores.textoSuave },
  servico: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  servicoNome: { flex: 1, fontSize: 15, fontWeight: '700', color: cores.texto },
  servicoQtd: { fontSize: 16, fontWeight: '800', color: cores.texto },
});
