// Passo 4 — perguntas da instalação, uma por tela. Ao tocar numa resposta, avança sozinho.
// Referência: docs/prototipo/4-perguntas.html
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useRef } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Cartao } from '@/componentes/Blocos';
import { BotaoOpcao } from '@/componentes/Botoes';
import { Contador } from '@/componentes/Contador';
import { Ilustracao } from '@/componentes/Ilustracao';
import { Carregando, Tela } from '@/componentes/Tela';
import { Texto } from '@/componentes/Texto';
import { useApp, useMarcarTela, type Respostas } from '@/estado/projeto';
import { irPara, voltarOu } from '@/logica/navegar';
import { opcaoSelecionada, perguntasDoProjeto, respondida, valorDaOpcao, type Opcao } from '@/logica/perguntas';
import { cores, entrelinha, fonte, LARGURA_MAXIMA, peso } from '@/tema';

/** Largura máxima das perguntas e respostas no notebook. */
const LARGURA_PERGUNTA = 560;

export default function TelaPerguntas() {
  const { estado, dispatch } = useApp();
  const { q } = useLocalSearchParams<{ q?: string }>();
  const { width } = useWindowDimensions();
  const avancando = useRef(false);
  const projeto = estado.projeto;
  const lista = projeto ? perguntasDoProjeto(projeto) : [];
  const indice = Math.min(Math.max(Number(q) || 0, 0), Math.max(lista.length - 1, 0));
  useMarcarTela(`/projeto/perguntas?q=${indice}`);

  if (!estado.carregado) return <Carregando />;
  if (!projeto) return <Redirect href="/" />;

  const pergunta = lista[indice];
  const atual = projeto.respostas[pergunta.chave];
  const selecionada = opcaoSelecionada(pergunta, atual);
  const ultimoComodo = Math.max(projeto.comodos.length - 1, 0);

  // Faixa de desenhos: 48 px cada, encolhe se houver muitas perguntas no celular estreito.
  const larguraFaixa = Math.min(width, LARGURA_MAXIMA + 32, LARGURA_PERGUNTA + 32) - 32 - 22;
  const casa = Math.min(48, Math.floor((larguraFaixa - 6 * (lista.length - 1)) / lista.length));

  const ir = (i: number) => router.setParams({ q: String(i) });

  const avancar = (respostas: Respostas) => {
    const proximas = perguntasDoProjeto({ ...projeto, respostas });
    if (indice + 1 < proximas.length) ir(indice + 1);
    else irPara('/projeto/lista');
  };

  const responder = (opcao: Opcao) => {
    if (avancando.current) return;
    const valor = valorDaOpcao(pergunta, opcao, atual);
    dispatch({ tipo: 'responder', chave: pergunta.chave, valor });
    if (pergunta.contador && opcao.valor === 'sim') return; // espera a quantidade
    avancando.current = true;
    const respostas = { ...projeto.respostas, [pergunta.chave]: valor };
    setTimeout(() => {
      avancando.current = false;
      avancar(respostas);
    }, 350);
  };

  return (
    <Tela
      passo={4}
      chaveRolagem={indice}
      voltar={() => (indice > 0 ? ir(indice - 1) : voltarOu(`/projeto/itens?c=${ultimoComodo}`))}
      continuar={() => avancar(projeto.respostas)}
      podeContinuar={respondida(projeto, pergunta)}
      motivo="Escolha uma resposta.">
      <View style={[s.largura, s.faixa]}>
        {lista.map((p, i) => {
          const esta = i === indice;
          const feita = respondida(projeto, p);
          return (
            <Pressable
              key={p.chave}
              onPress={() => ir(i)}
              accessibilityRole="button"
              accessibilityLabel={`Pergunta ${i + 1}`}
              accessibilityState={{ selected: esta }}
              style={[s.casa, { width: casa, height: casa }, esta && s.casaAtual]}>
              <View style={{ opacity: esta || feita ? 1 : 0.55 }}>
                <Ilustracao nome={p.ilustracao} tamanho={casa - 14} />
              </View>
            </Pressable>
          );
        })}
      </View>

      <Cartao estilo={[s.largura, s.pergunta]}>
        <Ilustracao nome={pergunta.ilustracao} tamanho={120} />
        <Texto style={s.contagem}>
          Pergunta {indice + 1} de {lista.length}
        </Texto>
        <Texto style={s.titulo} accessibilityRole="header">
          {pergunta.titulo}
        </Texto>
        <Texto style={s.ajuda}>{pergunta.ajuda}</Texto>
      </Cartao>

      <View style={[s.largura, s.opcoes]} accessibilityRole="radiogroup" accessibilityLabel={pergunta.titulo}>
        {pergunta.opcoes.map((opcao) => (
          <BotaoOpcao
            key={opcao.valor}
            texto={opcao.texto}
            detalhe={opcao.detalhe}
            selecionado={selecionada === opcao.valor}
            onPress={() => responder(opcao)}
          />
        ))}
      </View>

      {pergunta.contador && typeof atual === 'number' && atual > 0 ? (
        <Cartao estilo={[s.largura, s.quantas]}>
          <Texto style={s.quantasTexto}>Quantas tomadas?</Texto>
          <Contador
            valor={atual}
            minimo={1}
            rotulo="tomadas para aparelho forte"
            onMudar={(valor) => dispatch({ tipo: 'responder', chave: pergunta.chave, valor })}
          />
        </Cartao>
      ) : null}
    </Tela>
  );
}

const s = StyleSheet.create({
  largura: { width: '100%', maxWidth: LARGURA_PERGUNTA, alignSelf: 'center' },
  faixa: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
    padding: 10,
    borderRadius: 22,
    backgroundColor: cores.cartao,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  casa: { borderRadius: 16, borderWidth: 2, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  casaAtual: { borderColor: cores.primaria, backgroundColor: cores.cartao },
  pergunta: { alignItems: 'center', gap: 12, paddingVertical: 22, paddingHorizontal: 18, flexGrow: 0 },
  contagem: { fontSize: fonte.texto, fontWeight: peso.forte, color: cores.textoSuave },
  titulo: { fontSize: fonte.pergunta, fontWeight: peso.forte, lineHeight: entrelinha.pergunta, color: cores.texto, textAlign: 'center' },
  ajuda: { fontSize: fonte.tituloCartao, lineHeight: entrelinha.texto, color: cores.textoSuave, textAlign: 'center' },
  opcoes: { gap: 10 },
  quantas: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', flexGrow: 0 },
  quantasTexto: { fontSize: fonte.tituloCartao, fontWeight: peso.forte, color: cores.texto },
});
