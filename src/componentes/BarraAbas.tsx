// Barra de abas flutuante (Início · Meus orçamentos · Minha conta), igual no celular e no site.
// Some dentro dos passos do orçamento, porque eles ficam fora do grupo (abas).
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, View } from 'react-native';

import { ABAS } from '@/logica/conta';
import { ALTURA_ABA, cores, fonte, LARGURA_BARRA_ABAS, peso, raio, sombraBarra } from '@/tema';

import { Icone } from './Icone';
import { Texto } from './Texto';

export function BarraAbas({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  return (
    <View style={[s.fora, { bottom: 12 + insets.bottom }]} pointerEvents="box-none">
      <View style={s.pilula} accessibilityRole="tablist">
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
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: ativa }}
              accessibilityLabel={aba.titulo}
              onPress={tocar}
              style={({ pressed }) => [s.aba, ativa && s.abaAtiva, pressed && !ativa && s.abaPressionada]}>
              <Icone nome={aba.icone} cor={cor} />
              <Texto style={[s.nome, { color: cor }]} numberOfLines={1}>
                {aba.titulo}
              </Texto>
            </Pressable>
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
    gap: 4,
    padding: 6,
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
  abaPressionada: { backgroundColor: cores.trilho },
  nome: { fontSize: fonte.aba, fontWeight: peso.medio },
});
