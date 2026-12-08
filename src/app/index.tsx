// Início — referência: docs/prototipo/0-inicio.html
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Aviso, Cartao } from '@/componentes/Blocos';
import { Botao } from '@/componentes/Botoes';
import { Ilustracao } from '@/componentes/Ilustracao';
import { Carregando, Tela } from '@/componentes/Tela';
import type { NomeIlustracao } from '@/dados/ilustracoes';
import { totalComodos, useApp } from '@/estado/projeto';
import { useSessao } from '@/estado/sessao';
import { irPara } from '@/logica/navegar';
import { cores } from '@/tema';

const COMO_FUNCIONA: { desenho: NomeIlustracao; texto: string }[] = [
  { desenho: 'comodo_sala', texto: 'Toque nos desenhos e use − e +.' },
  { desenho: 'q_quadro', texto: 'O app avisa quando precisa de disjuntor, neutro ou DR.' },
  { desenho: 'q_tensao', texto: 'No fim, gere o PDF e mande pelo WhatsApp.' },
];

export default function Inicio() {
  const { estado, dispatch } = useApp();
  const { sessao, sair, papel } = useSessao();
  const [confirmar, setConfirmar] = useState(false);
  const [confirmarSair, setConfirmarSair] = useState(false);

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
    <Tela>
      <Cartao estilo={s.destaque}>
        <Ilustracao nome="imovel_casa" tamanho={120} />
        <Text style={s.titulo} accessibilityRole="header">
          Automação da casa do seu cliente
        </Text>
        <Text style={s.subtitulo}>Planeje em 6 passos e envie a proposta em PDF.</Text>
      </Cartao>

      <Cartao estilo={s.lista}>
        {COMO_FUNCIONA.map(({ desenho, texto }) => (
          <View key={texto} style={s.linha}>
            <Ilustracao nome={desenho} tamanho={40} />
            <Text style={s.texto}>{texto}</Text>
          </View>
        ))}
      </Cartao>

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

      <Botao variante="secundario" texto="📋 Meus orçamentos" detalhe="Abrir o PDF dos orçamentos feitos" onPress={() => irPara('/orcamentos')} />
      {papel === 'admin' ? (
        <Botao variante="secundario" texto="⚙️ Administração" detalhe="Cadastrar eletricistas" onPress={() => irPara('/admin')} />
      ) : null}

      <Text style={s.nota}>
        O projeto em andamento fica salvo neste aparelho; quando chega na proposta, vai também para a sua conta.
      </Text>

      <View style={s.conta}>
        <Text style={s.nota}>Conta: {sessao?.user.email}</Text>
        {confirmarSair ? (
          <Aviso
            titulo="Sair da conta neste aparelho?"
            itens={['Para entrar de novo, você vai precisar do e-mail e da senha.']}>
            <View style={s.confirmar}>
              <Botao texto="Sim, sair" onPress={() => sair()} />
              <Botao variante="secundario" texto="Não, voltar" onPress={() => setConfirmarSair(false)} />
            </View>
          </Aviso>
        ) : (
          <Botao variante="link" texto="Sair da conta" onPress={() => setConfirmarSair(true)} />
        )}
      </View>
    </Tela>
  );
}

const s = StyleSheet.create({
  destaque: { alignItems: 'center', gap: 10, paddingVertical: 22, paddingHorizontal: 18 },
  titulo: { fontSize: 26, fontWeight: '800', lineHeight: 31, color: cores.texto, textAlign: 'center' },
  subtitulo: { fontSize: 16, lineHeight: 23, color: cores.textoSuave, textAlign: 'center' },
  lista: { gap: 14, padding: 18 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  texto: { flex: 1, fontSize: 16, lineHeight: 22, fontWeight: '600', color: cores.texto },
  continuar: { minHeight: 70, borderRadius: 26, justifyContent: 'center' },
  confirmar: { gap: 10, marginTop: 8 },
  conta: { gap: 8, marginTop: 8 },
  nota: { fontSize: 13, lineHeight: 20, color: cores.textoSuave, textAlign: 'center' },
});
