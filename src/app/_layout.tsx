// Navegação do app. Login obrigatório (decisão do dono, 29/11/2026):
// sem conta, só a tela "entrar" abre; com conta, o resto do app.
// Comparando com C#: o Stack.Protected faz o papel do [Authorize] nos controllers —
// tentou abrir uma tela protegida sem estar logado, vai para a tela que pode abrir.
import { SourceSans3_400Regular } from '@expo-google-fonts/source-sans-3/400Regular';
import { SourceSans3_600SemiBold } from '@expo-google-fonts/source-sans-3/600SemiBold';
import { SourceSans3_700Bold } from '@expo-google-fonts/source-sans-3/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { Carregando } from '@/componentes/Tela';
import { ProvedorProjeto } from '@/estado/projeto';
import { ProvedorSessao, useSessao } from '@/estado/sessao';
import { cores, FAMILIA } from '@/tema';

SplashScreen.preventAutoHideAsync();

export default function Layout() {
  // Fonte do app (Source Sans 3). Se não carregar (sem internet na primeira visita ao site),
  // o app abre assim mesmo, com a fonte do sistema.
  const [carregada, erro] = useFonts([
    {
      fontFamily: FAMILIA,
      fontDefinitions: [
        { path: SourceSans3_400Regular, weight: 400 },
        { path: SourceSans3_600SemiBold, weight: 600 },
        { path: SourceSans3_700Bold, weight: 700 },
      ],
    },
  ]);
  const pronta = carregada || !!erro;
  useEffect(() => {
    if (pronta) SplashScreen.hideAsync();
  }, [pronta]);
  if (!pronta) return null;

  return (
    <ProvedorSessao>
      <StatusBar style="dark" />
      <Navegacao />
    </ProvedorSessao>
  );
}

function Navegacao() {
  const { carregando, sessao, trocandoSenha, papel } = useSessao();
  if (carregando) return <Carregando />;

  const usuario = sessao?.user.id ?? null;
  const logado = !!usuario && !trocandoSenha;
  return (
    // key: trocou de conta, o projeto e o perfil do aparelho recomeçam (cada um vê só o seu).
    <ProvedorProjeto key={usuario ?? 'ninguem'} usuario={usuario}>
      <Stack
        screenOptions={{
          headerShown: false,
          title: 'Ajuda Automação',
          contentStyle: { backgroundColor: cores.fundo },
        }}>
        <Stack.Protected guard={logado}>
          <Stack.Screen name="index" />
          <Stack.Screen name="orcamentos" />
          <Stack.Screen name="projeto" />
        </Stack.Protected>
        {/* Administração: só a conta de administrador (o servidor confere de novo). */}
        <Stack.Protected guard={logado && papel === 'admin'}>
          <Stack.Screen name="admin" />
        </Stack.Protected>
        <Stack.Protected guard={!usuario}>
          <Stack.Screen name="entrar" />
        </Stack.Protected>
        <Stack.Protected guard={!!usuario && trocandoSenha}>
          <Stack.Screen name="nova-senha" />
        </Stack.Protected>
      </Stack>
    </ProvedorProjeto>
  );
}
