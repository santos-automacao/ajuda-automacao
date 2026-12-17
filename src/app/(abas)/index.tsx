// Início: saudação curta, continuar/começar projeto e "Como funciona" (spec 2026-12-11-visual-novo).
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Aviso, Cartao, TituloSecao } from '@/componentes/Blocos';
import { Botao } from '@/componentes/Botoes';
import { Ilustracao } from '@/componentes/Ilustracao';
import { Carregando, Tela } from '@/componentes/Tela';
import { Texto } from '@/componentes/Texto';
import type { NomeIlustracao } from '@/dados/ilustracoes';
import { totalComodos, useApp } from '@/estado/projeto';
import { irPara } from '@/logica/navegar';
import { cores, entrelinha, fonte, raio } from '@/tema';

const COMO_FUNCIONA: { desenho: NomeIlustracao; texto: string }[] = [
  { desenho: 'comodo_sala', texto: 'Toque nos desenhos e use − e +.' },
  { desenho: 'q_quadro', texto: 'O app avisa quando precisa de disjuntor, neutro ou DR.' },
  { desenho: 'q_tensao', texto: 'No fim, gere o PDF e mande pelo WhatsApp.' },
];

export default function Inicio() {
  const { estado, dispatch } = useApp();
  const [confirmar, setConfirmar] = useState(false);

  if (!estado.carregado) return <Carregando />;

  const anterior = estado.projeto?.imovel ? estado.projeto : null;
  const comecar = () => {
    dispatch({ tipo: 'novoProjeto' });
    setConfirmar(false);
    irPara('/projeto/imovel');
  };
  const resumoAnterior = anterior
    ? [
        anterior.numero ? `Nº ${anterior.numero}` : '',
        `${totalComodos(anterior)} ${totalComodos(anterior) === 1 ? 'cômodo' : 'cômodos'}`,
        anterior.cliente.nome ? `cliente ${anterior.cliente.nome}` : '',
      ]
        .filter(Boolean)
        .join(', ')
    : '';
  // Já chegou na proposta: está guardado na conta e continua em "Meus orçamentos".
  const avisoNovo = anterior?.numero
    ? `O orçamento nº ${anterior.numero} sai deste aparelho, mas continua em “Meus orçamentos”.`
    : 'O projeto anterior será apagado deste aparelho.';

  return (
    <Tela comAbas titulo="Automação da casa do seu cliente" subtitulo="Planeje em 6 passos e envie a proposta em PDF.">
      {!anterior ? <Botao texto="Começar projeto novo" onPress={comecar} /> : null}

      {anterior && !confirmar ? (
        <>
          <Botao
            texto="Continuar projeto anterior"
            detalhe={resumoAnterior}
            aEsquerda
            estilo={s.continuar}
            onPress={() => irPara(anterior.ultimaTela)}
          />
          <Botao variante="secundario" texto="Começar projeto novo" onPress={() => setConfirmar(true)} />
        </>
      ) : null}

      {anterior && confirmar ? (
        <Aviso titulo="Começar um projeto novo?" itens={[avisoNovo]}>
          <View style={s.confirmar}>
            <Botao texto="Sim, começar novo" onPress={comecar} />
            <Botao variante="secundario" texto="Não, voltar" onPress={() => setConfirmar(false)} />
          </View>
        </Aviso>
      ) : null}

      <TituloSecao>Como funciona</TituloSecao>
      <Cartao estilo={s.lista}>
        {COMO_FUNCIONA.map(({ desenho, texto }) => (
          <View key={texto} style={s.linha}>
            <Ilustracao nome={desenho} tamanho={32} />
            <Texto style={s.texto}>{texto}</Texto>
          </View>
        ))}
      </Cartao>

      <Texto style={s.nota}>
        O projeto em andamento fica salvo neste aparelho; quando chega na proposta, vai também para a sua conta.
      </Texto>
    </Tela>
  );
}

const s = StyleSheet.create({
  lista: { gap: 12, flexGrow: 0 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  texto: { flex: 1, lineHeight: entrelinha.texto },
  continuar: { borderRadius: raio.cartao, paddingVertical: 14 },
  confirmar: { gap: 10, marginTop: 8 },
  nota: { fontSize: fonte.detalhe, lineHeight: 19, color: cores.textoSuave, textAlign: 'center' },
});
