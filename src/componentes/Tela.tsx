// Estrutura comum de todas as telas (igual ao protótipo em docs/prototipo/):
// cabeçalho fixo com a marca e o progresso, conteúdo que rola e barra embaixo
// com "Voltar" e "Continuar" sempre no mesmo lugar.
import { useEffect, useRef, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { cores, LARGURA_MAXIMA, manchas, TOQUE_MINIMO } from '@/tema';

export const PASSOS = ['Imóvel', 'Cômodos', 'Itens', 'Instalação', 'Lista', 'Valores'];

interface TelaProps {
  passo?: number;
  /** Sem título, a própria tela desenha o seu (Início, Perguntas, Proposta). */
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

  useEffect(() => {
    rolagem.current?.scrollTo({ y: 0, animated: false });
  }, [chaveRolagem]);

  return (
    <SafeAreaView style={s.raiz} edges={['top', 'left', 'right']}>
      <FundoVidro />
      <View style={s.cabecalho}>
        <View style={[s.miolo, s.cabecalhoMiolo]}>
          <View style={s.marcaLinha}>
            <View style={s.marca}>
              <Raio />
              <Text style={s.marcaTexto}>Ajuda Automação</Text>
            </View>
            {passo ? (
              <Text style={s.passoTexto} accessibilityLabel={`Passo ${passo} de ${PASSOS.length}: ${PASSOS[passo - 1]}`}>
                Passo {passo} de {PASSOS.length}
              </Text>
            ) : null}
          </View>
          {passo ? <Progresso passo={passo} /> : null}
        </View>
      </View>

      <ScrollView
        ref={rolagem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[s.rolagem, !temBarra && { paddingBottom: 20 + margens.bottom }]}
        keyboardShouldPersistTaps="handled">
        <View style={[s.miolo, s.conteudo]}>
          {topo}
          {titulo ? (
            <View style={s.titulos}>
              <Text style={s.titulo} accessibilityRole="header">
                {titulo}
              </Text>
              {subtitulo ? <Text style={s.subtitulo}>{subtitulo}</Text> : null}
            </View>
          ) : null}
          {children}
        </View>
      </ScrollView>

      {temBarra ? (
        <View style={[s.barra, { paddingBottom: Math.max(24, margens.bottom + 8) }]}>
          <View style={[s.miolo, s.barraMiolo]}>
            {desligado && motivo ? <Text style={s.motivo}>{motivo}</Text> : null}
            <View style={s.botoes}>
              {voltar ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={voltar}
                  style={({ pressed }) => [s.voltar, pressed && s.voltarPressionado]}>
                  <Text style={s.voltarTexto}>Voltar</Text>
                </Pressable>
              ) : (
                <View />
              )}
              {continuar ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ disabled: desligado }}
                  disabled={desligado}
                  onPress={continuar}
                  style={({ pressed }) => [s.continuar, pressed && s.continuarPressionado, desligado && s.continuarDesligado]}>
                  <Text style={s.continuarTexto}>{textoContinuar ?? 'Continuar'}</Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

/** Raio amarelo da marca. */
function Raio() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no">
      <Path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" fill={cores.destaque} />
    </Svg>
  );
}

function Progresso({ passo }: { passo: number }) {
  const { width } = useWindowDimensions();
  const mostrarNomes = width >= 700;
  return (
    <View style={s.segmentos} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {PASSOS.map((nome, i) => (
        <View key={nome} style={s.segmento}>
          <View style={[s.barrinha, i < passo && s.barrinhaFeita]} />
          {mostrarNomes ? <Text style={[s.nomePasso, i === passo - 1 && s.nomePassoAtual]}>{nome}</Text> : null}
        </View>
      ))}
    </View>
  );
}

/** Fundo claro com três manchas de cor (rosa, azul e lilás), atrás de todo o conteúdo. */
export function FundoVidro() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        <Defs>
          <RadialGradient id="mancha1" cx="15" cy="8" r="55" gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={manchas.rosa} stopOpacity="1" />
            <Stop offset="1" stopColor={manchas.rosa} stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="mancha2" cx="92" cy="32" r="60" gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={manchas.azul} stopOpacity="1" />
            <Stop offset="1" stopColor={manchas.azul} stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="mancha3" cx="30" cy="98" r="65" gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={manchas.lilas} stopOpacity="1" />
            <Stop offset="1" stopColor={manchas.lilas} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100" height="100" fill={cores.fundo} />
        <Rect x="0" y="0" width="100" height="100" fill="url(#mancha1)" />
        <Rect x="0" y="0" width="100" height="100" fill="url(#mancha2)" />
        <Rect x="0" y="0" width="100" height="100" fill="url(#mancha3)" />
      </Svg>
    </View>
  );
}

export function Carregando() {
  return (
    <View style={[s.raiz, s.centro]}>
      <FundoVidro />
      <ActivityIndicator size="large" color={cores.primaria} />
    </View>
  );
}

const s = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: cores.fundo },
  centro: { alignItems: 'center', justifyContent: 'center' },
  miolo: { width: '100%', maxWidth: LARGURA_MAXIMA, alignSelf: 'center' },
  // Cabeçalho: 22 / 20 / 8 no protótipo.
  cabecalho: { paddingTop: 22, paddingHorizontal: 20, paddingBottom: 8 },
  cabecalhoMiolo: { gap: 12 },
  marcaLinha: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  marca: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  marcaTexto: { fontSize: 17, fontWeight: '800', color: cores.texto },
  passoTexto: { fontSize: 14, fontWeight: '700', color: cores.textoSuave },
  segmentos: { flexDirection: 'row', gap: 5 },
  segmento: { flex: 1, gap: 4 },
  barrinha: { height: 6, borderRadius: 3, backgroundColor: 'rgba(31, 27, 46, 0.12)' },
  barrinhaFeita: { backgroundColor: cores.primaria },
  nomePasso: { fontSize: 13, color: cores.textoSuave, textAlign: 'center' },
  nomePassoAtual: { color: cores.primaria, fontWeight: '700' },
  // Conteúdo: 14 / 16 / 20, itens separados por 14.
  rolagem: { paddingTop: 14, paddingHorizontal: 16, paddingBottom: 20, flexGrow: 1 },
  conteudo: { gap: 14 },
  titulos: { paddingHorizontal: 4 },
  titulo: { fontSize: 26, fontWeight: '800', lineHeight: 31, color: cores.texto },
  subtitulo: { fontSize: 16, lineHeight: 23, color: cores.textoSuave, marginTop: 6 },
  // Barra de baixo: 10 / 16 / 24, sem fundo.
  barra: { paddingTop: 10, paddingHorizontal: 16 },
  barraMiolo: { gap: 8 },
  motivo: { fontSize: 15, color: cores.atencaoTexto, textAlign: 'center', fontWeight: '600' },
  botoes: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  voltar: {
    minHeight: 58,
    justifyContent: 'center',
    paddingHorizontal: 22,
    borderRadius: 29,
    borderWidth: 1,
    borderColor: cores.bordaVidro,
    backgroundColor: cores.cartao,
  },
  voltarPressionado: { backgroundColor: cores.cartaoSolido },
  voltarTexto: { fontSize: 17, fontWeight: '700', color: cores.texto },
  continuar: {
    minHeight: TOQUE_MINIMO,
    justifyContent: 'center',
    paddingHorizontal: 34,
    borderRadius: 30,
    backgroundColor: cores.primaria,
  },
  continuarPressionado: { backgroundColor: cores.primariaPressionada },
  continuarDesligado: { backgroundColor: cores.desabilitado },
  continuarTexto: { fontSize: 18, fontWeight: '800', color: '#FFFFFF' },
});
