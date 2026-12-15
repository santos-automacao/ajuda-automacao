// Telas com a barra de abas embaixo: Início, Meus orçamentos e Minha conta.
// Os passos do orçamento (src/app/projeto/) ficam fora deste grupo, por isso a barra some lá.
// O nome do grupo entre parênteses não entra no endereço: continua "/", "/orcamentos", "/conta".
import { Tabs } from 'expo-router/js-tabs';

import { BarraAbas } from '@/componentes/BarraAbas';
import { ABAS } from '@/logica/conta';
import { cores } from '@/tema';

export default function LayoutAbas() {
  return (
    <Tabs tabBar={(props) => <BarraAbas {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: cores.fundo } }}>
      {ABAS.map((aba) => (
        <Tabs.Screen key={aba.rota} name={aba.rota} options={{ title: aba.titulo }} />
      ))}
    </Tabs>
  );
}
