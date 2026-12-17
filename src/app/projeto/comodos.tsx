// Passo 2 — quais cômodos e quantos de cada.
// Referência: docs/prototipo/2-comodos.html
import { Redirect } from 'expo-router';
import { StyleSheet } from 'react-native';

import { Cartao, GradeBlocos } from '@/componentes/Blocos';
import { LinhaContador } from '@/componentes/Contador';
import { Carregando, Tela } from '@/componentes/Tela';
import { Texto } from '@/componentes/Texto';
import { catalogo } from '@/dados/catalogo';
import type { NomeIlustracao } from '@/dados/ilustracoes';
import { totalComodos, useApp, useMarcarTela } from '@/estado/projeto';
import { irPara, voltarOu } from '@/logica/navegar';
import { cores, fonte, peso } from '@/tema';

export default function TelaComodos() {
  const { estado, dispatch } = useApp();
  useMarcarTela('/projeto/comodos');
  const projeto = estado.projeto;

  if (!estado.carregado) return <Carregando />;
  if (!projeto) return <Redirect href="/" />;

  const total = totalComodos(projeto);

  return (
    <Tela
      passo={2}
      titulo="Quais cômodos vão ter automação?"
      subtitulo="Use − e + para dizer quantos de cada."
      voltar={() => voltarOu('/projeto/imovel')}
      continuar={() => irPara('/projeto/itens?c=0')}
      podeContinuar={total > 0}
      motivo="Adicione pelo menos 1 cômodo.">
      <GradeBlocos>
        {catalogo.comodos.map((c) => (
          <LinhaContador
            key={c.id}
            ilustracao={`comodo_${c.id}` as NomeIlustracao}
            nome={c.nome}
            valor={projeto.contagem[c.id] ?? 0}
            onMudar={(quantidade) => dispatch({ tipo: 'contagemComodo', comodo: c.id, quantidade })}
          />
        ))}
      </GradeBlocos>
      <Cartao estilo={s.total}>
        <Texto style={s.totalRotulo}>Total</Texto>
        <Texto style={s.totalValor}>
          {total} {total === 1 ? 'cômodo' : 'cômodos'}
        </Texto>
      </Cartao>
    </Tela>
  );
}

const s = StyleSheet.create({
  total: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexGrow: 0,
  },
  totalRotulo: { fontWeight: peso.medio, color: cores.textoSuave },
  totalValor: { fontSize: fonte.tituloCartao, fontWeight: peso.forte, fontVariant: ['tabular-nums'] },
});
