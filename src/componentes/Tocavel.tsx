// Pressable que encolhe um pouco (0,97) enquanto o dedo está em cima e volta ao soltar.
// Com "reduzir movimento" ligado no aparelho, não encolhe.
import { useState } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { cubicBezier, useReducedMotion } from 'react-native-reanimated';

import { movimento } from '@/tema';

const PressableAnimado = Animated.createAnimatedComponent(Pressable);
export const CURVA_SAIDA = cubicBezier(...movimento.curvaSaida);

/**
 * Entrada com fade e um pequeno deslocamento vertical (px), como animação de CSS.
 * (A entrada "entering" do Reanimated deixava o elemento preso com position absolute no site.)
 * Quem usa deve pular quando useReducedMotion() for verdadeiro.
 */
export function entradaSuave(deslocamento: number, duracao: number, atraso = 0) {
  return {
    animationName: {
      from: { opacity: 0, transform: [{ translateY: deslocamento }] },
      to: { opacity: 1, transform: [{ translateY: 0 }] },
    },
    animationDuration: duracao,
    animationDelay: atraso,
    animationFillMode: 'backwards' as const,
    animationTimingFunction: CURVA_SAIDA,
  };
}

type Estilo =StyleProp<ViewStyle> | ((estado: { pressed: boolean }) => StyleProp<ViewStyle>);

export function Tocavel({ style, onPressIn, onPressOut, ...resto }: Omit<PressableProps, 'style'> & { style?: Estilo }) {
  const [apertado, setApertado] = useState(false);
  const semMovimento = useReducedMotion();
  const base = typeof style === 'function' ? style({ pressed: apertado }) : style;
  return (
    <PressableAnimado
      {...resto}
      onPressIn={(e) => {
        setApertado(true);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        setApertado(false);
        onPressOut?.(e);
      }}
      style={[
        base,
        {
          transform: [{ scale: apertado && !semMovimento ? movimento.escalaToque : 1 }],
          transitionProperty: 'transform',
          transitionDuration: movimento.toque,
          transitionTimingFunction: CURVA_SAIDA,
        },
      ]}
    />
  );
}
