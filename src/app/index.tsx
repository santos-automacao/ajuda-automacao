import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Aviso, Cartao } from '@/componentes/Blocos';
import { Botao } from '@/componentes/Botoes';
import { Ilustracao } from '@/componentes/Ilustracao';
import { Carregando, Tela } from '@/componentes/Tela';
import { totalComodos, useApp } from '@/estado/projeto';
import { useSessao } from '@/estado/sessao';
import { irPara } from '@/logica/navegar';
import { cores, fonte } from '@/tema';

const COMO_FUNCIONA = [
  'Toque nos desenhos e use os botões − e +.',
  'O app avisa quando precisa de disjuntor, neutro ou DR.',
  'No fim, gere o PDF e mande pelo WhatsApp.',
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
    ? [anterior.numero ? `Nº ${anterior.numero}` : '', `${totalComodos(anterior)} cômodo(s)`, anterior.cliente.nome]
        .filter(Boolean)
        .join(' · ')
    : '';
  // Já chegou na proposta: está guardado na conta e continua em "Meus orçamentos".
  const avisoNovo = anterior?.numero
    ? `O orçamento nº ${anterior.numero} sai deste aparelho, mas continua em “Meus orçamentos”.`
    : 'O projeto anterior será apagado deste aparelho.';

  return (
    <Tela
      titulo="Ajuda Automação"
      subtitulo="Planeje a automação da casa do seu cliente em 6 passos e envie a proposta em PDF.">
      <Cartao estilo={s.destaque}>
        <Ilustracao nome="imovel_casa" tamanho={150} />
        <View style={s.lista}>
          {COMO_FUNCIONA.map((texto, i) => (
            <View key={texto} style={s.linha}>
              <View style={s.numero}>
                <Text style={s.numeroTexto}>{i + 1}</Text>
              </View>
              <Text style={s.texto}>{texto}</Text>
            </View>
          ))}
        </View>
      </Cartao>

      {!anterior ? <Botao texto="Começar novo projeto" onPress={comecar} /> : null}

      {anterior && !confirmar ? (
        <>
          <Botao
            texto="Continuar o projeto anterior"
            detalhe={resumoAnterior}
            onPress={() => irPara(anterior.ultimaTela)}
          />
          <Botao variante="secundario" texto="Começar um projeto novo" onPress={() => setConfirmar(true)} />
        </>
      ) : null}

      {anterior && confirmar ? (
        <Aviso titulo="Começar um projeto novo?" itens={[avisoNovo]}>
          <Botao texto="Sim, começar novo" onPress={comecar} />
          <Botao variante="secundario" texto="Não, voltar" onPress={() => setConfirmar(false)} />
        </Aviso>
      ) : null}

      <Botao variante="secundario" texto="📋 Meus orçamentos" detalhe="Abrir o PDF dos orçamentos feitos" onPress={() => irPara('/orcamentos')} />
      {papel === 'admin' ? (
        <Botao variante="secundario" texto="⚙️ Administração" detalhe="Cadastrar eletricistas" onPress={() => irPara('/admin')} />
      ) : null}

      <Text style={s.nota}>
        Protótipo para teste. Os produtos ainda estão em verificação. O projeto em andamento fica salvo neste aparelho;
        quando chega na proposta, vai também para a sua conta.
      </Text>

      <View style={s.conta}>
        <Text style={s.nota}>Conta: {sessao?.user.email}</Text>
        {confirmarSair ? (
          <Aviso
            titulo="Sair da conta neste aparelho?"
            itens={['Para entrar de novo, você vai precisar do e-mail e da senha.']}>
            <Botao texto="Sim, sair" onPress={() => sair()} />
            <Botao variante="secundario" texto="Não, voltar" onPress={() => setConfirmarSair(false)} />
          </Aviso>
        ) : (
          <Botao variante="link" texto="Sair da conta" onPress={() => setConfirmarSair(true)} />
        )}
      </View>
    </Tela>
  );
}

const s = StyleSheet.create({
  destaque: { alignItems: 'center', paddingVertical: 24 },
  lista: { alignSelf: 'stretch', gap: 12, marginTop: 8 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  numero: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: cores.primaria,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numeroTexto: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  texto: { flex: 1, fontSize: fonte.texto, color: cores.texto, lineHeight: 25 },
  conta: { gap: 8, marginTop: 8 },
  nota: { fontSize: fonte.pequeno, color: cores.textoSuave, textAlign: 'center', lineHeight: 21 },
});
