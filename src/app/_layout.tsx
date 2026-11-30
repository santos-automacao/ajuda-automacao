// Navegação do app. Login obrigatório (decisão do dono, 29/11/2026):
// sem conta, só a tela "entrar" abre; com conta, o resto do app.
// Comparando com C#: o Stack.Protected faz o papel do [Authorize] nos controllers —
// tentou abrir uma tela protegida sem estar logado, vai para a tela que pode abrir.
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { Carregando } from '@/componentes/Tela';
import { ProvedorProjeto } from '@/estado/projeto';
import { ProvedorSessao, useSessao } from '@/estado/sessao';
import { cores } from '@/tema';

export default function Layout() {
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
