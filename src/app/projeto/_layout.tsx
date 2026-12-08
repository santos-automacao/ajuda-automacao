// Telas do levantamento (passos 1 a 6, proposta e guia). Ficam num grupo só para o
// _layout.tsx da raiz proteger todas de uma vez (login obrigatório).
import { Stack } from 'expo-router';

import { cores } from '@/tema';

export default function LayoutProjeto() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        title: 'Ajuda Automação',
        contentStyle: { backgroundColor: cores.fundo },
      }}
    />
  );
}
