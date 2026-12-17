// Passo 3 — o que automatizar em cada cômodo (uma tela por cômodo).
// Referência: docs/prototipo/3-itens.html
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { Aviso, GradeBlocos } from '@/componentes/Blocos';
import { Botao } from '@/componentes/Botoes';
import { LinhaContador } from '@/componentes/Contador';
import { Ilustracao } from '@/componentes/Ilustracao';
import { Carregando, Tela } from '@/componentes/Tela';
import { Texto } from '@/componentes/Texto';
import { catalogo } from '@/dados/catalogo';
import type { NomeIlustracao } from '@/dados/ilustracoes';
import { nomeComodo, useApp, useMarcarTela } from '@/estado/projeto';
import { irPara, voltarOu } from '@/logica/navegar';
import { cores, fonte, peso } from '@/tema';

export default function TelaItens() {
  const { estado, dispatch } = useApp();
  const { c } = useLocalSearchParams<{ c?: string }>();
  const [copiadoEm, setCopiadoEm] = useState<number | null>(null);
  const projeto = estado.projeto;
  const total = projeto?.comodos.length ?? 0;
  const indice = Math.min(Math.max(Number(c) || 0, 0), Math.max(total - 1, 0));
  useMarcarTela(`/projeto/itens?c=${indice}`);

  if (!estado.carregado) return <Carregando />;
  if (!projeto) return <Redirect href="/" />;
  if (total === 0) return <Redirect href="/projeto/comodos" />;

  const comodo = projeto.comodos[indice];
  const nome = nomeComodo(projeto, comodo);
  const irmaos = projeto.comodos.filter((x) => x.tipo === comodo.tipo && x.uid !== comodo.uid);
  const nomesIrmaos = irmaos.map((x) => nomeComodo(projeto, x)).join(', ');
  const ultimo = indice === total - 1;
  const ir = (i: number) => router.setParams({ c: String(i) });

  const comodos = (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.faixa} contentContainerStyle={s.chips}>
      {projeto.comodos.map((x, i) => {
        const atual = i === indice;
        return (
          <Pressable
            key={x.uid}
            onPress={() => ir(i)}
            accessibilityRole="button"
            accessibilityLabel={`Ir para ${nomeComodo(projeto, x)}`}
            accessibilityState={{ selected: atual }}
            style={[s.chip, atual && s.chipAtual]}>
            <Ilustracao nome={`comodo_${x.tipo}` as NomeIlustracao} tamanho={30} />
            <Texto style={[s.chipTexto, atual && s.chipTextoAtual]}>{nomeComodo(projeto, x)}</Texto>
          </Pressable>
        );
      })}
    </ScrollView>
  );

  return (
    <Tela
      passo={3}
      topo={comodos}
      titulo={`${nome}: o que automatizar?`}
      subtitulo={`Cômodo ${indice + 1} de ${total}. Luz: conte as teclas do interruptor, não as lâmpadas.`}
      chaveRolagem={indice}
      voltar={() => (indice > 0 ? ir(indice - 1) : voltarOu('/projeto/comodos'))}
      continuar={() => (ultimo ? irPara('/projeto/perguntas?q=0') : ir(indice + 1))}>
      <GradeBlocos>
        {catalogo.itens.map((item) => (
          <LinhaContador
            key={item.id}
            ilustracao={`item_${item.id}` as NomeIlustracao}
            nome={item.botao}
            valor={comodo.itens[item.id] ?? 0}
            onMudar={(quantidade) => dispatch({ tipo: 'itemComodo', uid: comodo.uid, item: item.id, quantidade })}
          />
        ))}
      </GradeBlocos>

      {irmaos.length > 0 ? (
        copiadoEm === indice ? (
          <Aviso nivel="sucesso" titulo={`Copiado para ${nomesIrmaos} ✓`} />
        ) : (
          <Botao
            variante="secundario"
            texto={`Copiar estes itens para ${nomesIrmaos}`}
            onPress={() => {
              dispatch({ tipo: 'copiarItens', uid: comodo.uid });
              setCopiadoEm(indice);
            }}
          />
        )
      ) : null}
    </Tela>
  );
}

const s = StyleSheet.create({
  faixa: { marginHorizontal: -16, flexGrow: 0 },
  chips: { gap: 8, paddingHorizontal: 16 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 48,
    paddingVertical: 6,
    paddingLeft: 8,
    paddingRight: 14,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.cartao,
  },
  chipAtual: { borderColor: cores.primaria, backgroundColor: cores.primaria },
  chipTexto: { fontSize: fonte.texto, fontWeight: peso.forte, color: cores.texto },
  chipTextoAtual: { color: '#FFFFFF' },
});
