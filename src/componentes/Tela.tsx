// Estrutura comum de todas as telas: cabeçalho branco fixo, conteúdo que rola (fundo cinza claro)
// e, nos passos do orçamento, a barra de baixo com "Voltar" e "Continuar" sempre no mesmo lugar.
// Cabeçalhos (spec 2026-12-11-visual-novo):
//   marca  = raio + "Ajuda Automação" (Início, Entrar, Nova senha)
//   abas   = título centralizado (Meus orçamentos, Minha conta)
//   passo  = ✕ + "Passo 2 de 6" + barra de progresso (passos 1 a 6)
//   fechar = ✕ + título (Proposta, Guia de instalação)
//   voltar = ‹ + título (Administração)
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, useWindowDimensions, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { sairDoProjeto } from '@/logica/navegar';
import { vibrar } from '@/logica/vibrar';
import {
  ALTURA_ABA,
  cores,
  entrelinha,
  espaco,
  fonte,
  LARGURA_MAXIMA,
  movimento,
  peso,
  sombraRodape,
  TOQUE_MINIMO,
  TOQUE_PEQUENO,
} from '@/tema';

import { Icone } from './Icone';
import { Texto } from './Texto';
import { CURVA_SAIDA, Tocavel } from './Tocavel';

export const PASSOS = ['Imóvel', 'Cômodos', 'Itens', 'Instalação', 'Lista', 'Valores'];

/** Espaço que a barra de abas ocupa embaixo (aba + folga da pílula + distância da borda). */
export const ESPACO_BARRA_ABAS = ALTURA_ABA + 12 + 12;

type Cabecalho = 'marca' | 'abas' | 'passo' | 'fechar' | 'voltar';

interface TelaProps {
  passo?: number;
  /** Padrão: 'passo' quando há passo, senão 'marca'. */
  cabecalho?: Cabecalho;
  /** Título centralizado no cabeçalho (abas, fechar, voltar). */
  tituloCabecalho?: string;
  /** Seta ‹ do cabeçalho 'voltar'. */
  aoVoltarTopo?: () => void;
  /** Tela com a barra de abas embaixo: reserva o espaço dela. */
  comAbas?: boolean;
  /** Pergunta ou título grande no alto do conteúdo. */
  titulo?: string;
  subtitulo?: string;
  /** Aparece acima do título (ex.: os cômodos no passo 3). */
  topo?: ReactNode;
  children: ReactNode;
  voltar?: () => void;
  continuar?: () => void;
  textoContinuar?: string;
  podeContinuar?: boolean;
  /** Explica por que "Continuar" está desligado. */
  motivo?: string;
  /** Quando muda (ex.: próximo cômodo), a tela volta para o topo. */
  chaveRolagem?: string | number;
}

export function Tela({
  passo,
  cabecalho,
  tituloCabecalho,
  aoVoltarTopo,
  comAbas,
  titulo,
  subtitulo,
  topo,
  children,
  voltar,
  continuar,
  textoContinuar,
  podeContinuar,
  motivo,
  chaveRolagem,
}: TelaProps) {
  const rolagem = useRef<ScrollViewInstance>(null);
  const margens = useSafeAreaInsets();
  const temBarra = !!(voltar || continuar);
  const desligado = podeContinuar === false;
  const tipo: Cabecalho = cabecalho ?? (passo ? 'passo' : 'marca');

  useEffect(() => {
    rolagem.current?.scrollTo({ y: 0, animated: false });
  }, [chaveRolagem]);

  const folgaEmbaixo = comAbas ? ESPACO_BARRA_ABAS + margens.bottom + 16 : temBarra ? 20 : 20 + margens.bottom;

  return (
    <SafeAreaView style={s.raiz} edges={['top', 'left', 'right']}>
      <View style={s.cabecalho}>
        <View style={[s.miolo, s.cabecalhoMiolo]}>
          <LinhaCabecalho tipo={tipo} passo={passo} titulo={tituloCabecalho} aoVoltarTopo={aoVoltarTopo} />
          {tipo === 'passo' && passo ? <Progresso passo={passo} /> : null}
        </View>
      </View>

      <ScrollView
        ref={rolagem}
        style={s.rolavel}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[s.rolagem, { paddingBottom: folgaEmbaixo }]}
        keyboardShouldPersistTaps="handled">
        <View style={[s.miolo, s.conteudo]}>
          {topo}
          {titulo || subtitulo ? (
            <View style={s.titulos}>
              {titulo ? (
                <Texto style={s.titulo} accessibilityRole="header">
                  {titulo}
                </Texto>
              ) : null}
              {subtitulo ? <Texto style={[s.subtitulo, !titulo && s.subtituloSozinho]}>{subtitulo}</Texto> : null}
            </View>
          ) : null}
          {children}
        </View>
      </ScrollView>

      {temBarra ? (
        <View style={[s.barra, { paddingBottom: Math.max(16, margens.bottom + 8) }]}>
          <View style={[s.miolo, s.barraMiolo]}>
            {desligado && motivo ? <Texto style={s.motivo}>{motivo}</Texto> : null}
            <View style={s.botoes}>
              {voltar ? (
                <Tocavel
                  accessibilityRole="button"
                  onPress={voltar}
                  style={({ pressed }) => [s.voltar, pressed && s.voltarPressionado]}>
                  <Texto style={s.voltarTexto}>Voltar</Texto>
                </Tocavel>
              ) : (
                <View />
              )}
              {continuar ? (
                <Tocavel
                  accessibilityRole="button"
                  accessibilityState={{ disabled: desligado }}
                  disabled={desligado}
                  onPress={() => {
                    vibrar('avanco');
                    continuar();
                  }}
                  style={({ pressed }) => [s.continuar, pressed && s.continuarPressionado, desligado && s.continuarDesligado]}>
                  <Texto style={[s.continuarTexto, desligado && s.continuarTextoDesligado]}>{textoContinuar ?? 'Continuar'}</Texto>
                </Tocavel>
              ) : null}
            </View>
          </View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

function LinhaCabecalho({ tipo, passo, titulo, aoVoltarTopo }: { tipo: Cabecalho; passo?: number; titulo?: string; aoVoltarTopo?: () => void }) {
  if (tipo === 'marca') {
    return (
      <View style={s.linha}>
        <View style={s.marca}>
          <Raio />
          <Texto style={s.marcaTexto}>Ajuda Automação</Texto>
        </View>
      </View>
    );
  }
  const centro =
    tipo === 'passo' && passo ? (
      <Texto style={s.passoTexto} accessibilityLabel={`Passo ${passo} de ${PASSOS.length}: ${PASSOS[passo - 1]}`}>
        Passo {passo} de {PASSOS.length}
      </Texto>
    ) : (
      <Texto style={s.tituloCabecalho} accessibilityRole="header" numberOfLines={1}>
        {titulo}
      </Texto>
    );
  const esquerda =
    tipo === 'passo' || tipo === 'fechar' ? (
      <BotaoTopo icone="fechar" rotulo="Fechar o orçamento e ir para o início" onPress={sairDoProjeto} />
    ) : tipo === 'voltar' && aoVoltarTopo ? (
      <BotaoTopo icone="voltar" rotulo="Voltar" onPress={aoVoltarTopo} />
    ) : (
      <View style={s.lado} />
    );
  return (
    <View style={s.linha}>
      {esquerda}
      <View style={s.centro}>{centro}</View>
      <View style={s.lado} />
    </View>
  );
}

function BotaoTopo({ icone, rotulo, onPress }: { icone: 'fechar' | 'voltar'; rotulo: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      onPress={onPress}
      style={({ pressed }) => [s.lado, s.botaoTopo, pressed && s.botaoTopoPressionado]}>
      <Icone nome={icone} cor={cores.texto} />
    </Pressable>
  );
}

/** Raio amarelo da marca. */
function Raio() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" aria-hidden>
      <Path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" fill={cores.destaque} />
    </Svg>
  );
}

// Último passo mostrado: a barrinha só enche quando o eletricista avança (não ao voltar).
let ultimoPasso = 0;

function Progresso({ passo }: { passo: number }) {
  const { width } = useWindowDimensions();
  const mostrarNomes = width >= 700;
  const [vindoDe] = useState(() => ultimoPasso);
  const semMovimento = useReducedMotion();
  // No foco (e não só ao montar): ao voltar para uma tela já aberta, o último passo também muda.
  useFocusEffect(
    useCallback(() => {
      ultimoPasso = passo;
    }, [passo]),
  );
  const encher = passo > vindoDe && !semMovimento;
  return (
    <View style={s.segmentos} aria-hidden>
      {PASSOS.map((nome, i) => (
        <View key={nome} style={s.segmento}>
          {encher && i === passo - 1 ? (
            <View style={s.barrinha}>
              <Animated.View style={[s.enchendo, { animationName: ENCHER, animationDuration: movimento.progresso, animationTimingFunction: CURVA_SAIDA }]} />
            </View>
          ) : (
            <View style={[s.barrinha, i < passo && s.barrinhaFeita]} />
          )}
          {mostrarNomes ? <Texto style={[s.nomePasso, i === passo - 1 && s.nomePassoAtual]}>{nome}</Texto> : null}
        </View>
      ))}
    </View>
  );
}

const ENCHER = { from: { transform: [{ scaleX: 0 }] }, to: { transform: [{ scaleX: 1 }] } };

export function Carregando() {
  return (
    <View style={[s.raiz, s.centroTela]}>
      <ActivityIndicator size="large" color={cores.primaria} />
    </View>
  );
}

const s = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: cores.cartao },
  centroTela: { alignItems: 'center', justifyContent: 'center', backgroundColor: cores.fundo },
  miolo: { width: '100%', maxWidth: LARGURA_MAXIMA, alignSelf: 'center' },
  cabecalho: {
    backgroundColor: cores.cartao,
    paddingHorizontal: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: cores.divisoria,
  },
  cabecalhoMiolo: { gap: 6 },
  linha: { flexDirection: 'row', alignItems: 'center', minHeight: TOQUE_PEQUENO + 4 },
  marca: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8 },
  marcaTexto: { fontSize: fonte.tituloCartao, fontWeight: peso.forte },
  lado: { width: TOQUE_PEQUENO, minHeight: TOQUE_PEQUENO },
  botaoTopo: { alignItems: 'center', justifyContent: 'center', borderRadius: TOQUE_PEQUENO / 2 },
  botaoTopoPressionado: { backgroundColor: cores.trilho },
  centro: { flex: 1, alignItems: 'center' },
  tituloCabecalho: { fontSize: fonte.tituloTela, fontWeight: peso.forte },
  passoTexto: { fontSize: fonte.texto, fontWeight: peso.medio, color: cores.textoSuave },
  segmentos: { flexDirection: 'row', gap: 4, paddingHorizontal: 8 },
  segmento: { flex: 1, gap: 4 },
  barrinha: { height: 4, borderRadius: 2, backgroundColor: cores.trilho },
  barrinhaFeita: { backgroundColor: cores.primaria },
  enchendo: { flex: 1, borderRadius: 2, backgroundColor: cores.primaria, transformOrigin: 'left' },
  nomePasso: { fontSize: fonte.detalhe, color: cores.textoSuave, textAlign: 'center' },
  nomePassoAtual: { color: cores.primaria, fontWeight: peso.medio },
  rolavel: { backgroundColor: cores.fundo },
  rolagem: { paddingTop: 16, paddingHorizontal: espaco.lateral, flexGrow: 1 },
  conteudo: { gap: espaco.entreCartoes },
  titulos: { paddingHorizontal: 2, marginBottom: 4 },
  titulo: { fontSize: fonte.pergunta, lineHeight: entrelinha.pergunta, fontWeight: peso.forte, letterSpacing: -0.2 },
  subtitulo: { color: cores.textoSuave, lineHeight: entrelinha.texto, marginTop: 4 },
  subtituloSozinho: { marginTop: 0 },
  barra: { paddingTop: 10, paddingHorizontal: espaco.lateral, backgroundColor: cores.cartao, ...sombraRodape },
  barraMiolo: { gap: 8 },
  motivo: { color: cores.atencaoTexto, textAlign: 'center', fontWeight: peso.medio },
  botoes: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  voltar: {
    minHeight: TOQUE_MINIMO,
    justifyContent: 'center',
    paddingHorizontal: 24,
    borderRadius: TOQUE_MINIMO / 2,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.cartao,
  },
  voltarPressionado: { backgroundColor: cores.trilho },
  voltarTexto: { fontSize: fonte.botao, fontWeight: peso.medio },
  continuar: {
    minHeight: TOQUE_MINIMO,
    justifyContent: 'center',
    paddingHorizontal: 36,
    borderRadius: TOQUE_MINIMO / 2,
    backgroundColor: cores.primaria,
  },
  continuarPressionado: { backgroundColor: cores.primariaPressionada },
  continuarDesligado: { backgroundColor: cores.desabilitadoFundo },
  continuarTexto: { fontSize: fonte.botao, fontWeight: peso.forte, color: '#FFFFFF' },
  continuarTextoDesligado: { color: cores.desabilitadoTexto },
});
