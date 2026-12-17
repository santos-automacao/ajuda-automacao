// Barra de abas flutuante (Início · Meus orçamentos · Minha conta), igual no celular e no site.
// Some dentro dos passos do orçamento, porque eles ficam fora do grupo (abas).
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { ABAS } from '@/logica/conta';
import { ALTURA_ABA, cores, fonte, LARGURA_BARRA_ABAS, movimento, peso, raio, sombraBarra } from '@/tema';

import { Icone } from './Icone';
import { Texto } from './Texto';
import { CURVA_SAIDA, Tocavel } from './Tocavel';

// Medidas da pílula (iguais às do estilo): folga de 6 em volta e 4 entre as abas.
const FOLGA = 6;
const ENTRE = 4;

export function BarraAbas({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const [largura, setLargura] = useState(0);
  const semMovimento = useReducedMotion();
  const quantas = state.routes.length;
  const larguraAba = (largura - 2 * FOLGA - ENTRE * (quantas - 1)) / quantas;
  return (
    <View style={[s.fora, { bottom: 12 + insets.bottom }]} pointerEvents="box-none">
      <View style={s.pilula} accessibilityRole="tablist" onLayout={(e) => setLargura(e.nativeEvent.layout.width)}>
        {largura > 0 ? (
          // Fundo da aba ativa: desliza até a aba tocada.
          <Animated.View
            pointerEvents="none"
            style={[
              s.fundoAtivo,
              {
                width: larguraAba,
                transform: [{ translateX: state.index * (larguraAba + ENTRE) }],
                transitionProperty: 'transform',
                transitionDuration: semMovimento ? 0 : movimento.aba,
                transitionTimingFunction: CURVA_SAIDA,
              },
            ]}
          />
        ) : null}
        {state.routes.map((route, i) => {
          const aba = ABAS.find((a) => a.rota === route.name);
          if (!aba) return null;
          const ativa = i === state.index;
          const cor = ativa ? cores.primaria : cores.textoSuave;
          const tocar = () => {
            const evento = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!ativa && !evento.defaultPrevented) navigateToTab(route.key);
          };
          return (
            <Tocavel
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: ativa }}
              accessibilityLabel={aba.titulo}
              onPress={tocar}
              style={({ pressed }) => [s.aba, ativa && largura === 0 && s.abaAtiva, pressed && !ativa && s.abaPressionada]}>
              <Icone nome={aba.icone} cor={cor} />
              <Texto style={[s.nome, { color: cor }]} numberOfLines={1}>
                {aba.titulo}
              </Texto>
            </Tocavel>
          );
        })}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  fora: { position: 'absolute', left: 16, right: 16, alignItems: 'center' },
  pilula: {
    width: '100%',
    maxWidth: LARGURA_BARRA_ABAS,
    flexDirection: 'row',
    gap: ENTRE,
    padding: FOLGA,
    borderRadius: raio.aba,
    backgroundColor: cores.cartao,
    ...sombraBarra,
  },
  aba: {
    flex: 1,
    minHeight: ALTURA_ABA,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingHorizontal: 4,
    borderRadius: raio.aba,
  },
  abaAtiva: { backgroundColor: cores.primariaClara },
  fundoAtivo: { position: 'absolute', top: FOLGA, bottom: FOLGA, left: FOLGA, borderRadius: raio.aba, backgroundColor: cores.primariaClara },
  abaPressionada: { backgroundColor: cores.trilho },
  nome: { fontSize: fonte.aba, fontWeight: peso.medio },
});
