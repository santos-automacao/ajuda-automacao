// Minha conta: e-mail da conta, Administração (só o administrador) e sair.
// Antes ficava no pé do Início; veio para cá com a barra de abas (spec 2026-12-11-visual-novo).
import Constants from 'expo-constants';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Aviso, Cartao, LinhaMenu } from '@/componentes/Blocos';
import { Botao } from '@/componentes/Botoes';
import { Tela } from '@/componentes/Tela';
import { Texto } from '@/componentes/Texto';
import { useSessao } from '@/estado/sessao';
import { iniciais } from '@/logica/conta';
import { irPara } from '@/logica/navegar';
import { cores, fonte, peso, raio, sombra } from '@/tema';

export default function MinhaConta() {
  const { sessao, sair, papel } = useSessao();
  const [confirmarSair, setConfirmarSair] = useState(false);
  const email = sessao?.user.email ?? '';

  return (
    <Tela cabecalho="abas" tituloCabecalho="Minha conta" comAbas>
      <Cartao estilo={s.perfil}>
        <View style={s.circulo}>
          <Texto style={s.iniciais}>{iniciais(email)}</Texto>
        </View>
        <View style={s.perfilTextos}>
          <Texto style={s.rotulo}>Conta</Texto>
          <Texto style={s.email} numberOfLines={1}>
            {email}
          </Texto>
        </View>
      </Cartao>

      <View style={s.menu}>
        {papel === 'admin' ? (
          <LinhaMenu icone="admin" texto="Administração" detalhe="Cadastrar eletricistas" onPress={() => irPara('/admin')} />
        ) : null}
        <LinhaMenu icone="sair" texto="Sair da conta" perigo onPress={() => setConfirmarSair(true)} />
      </View>

      {confirmarSair ? (
        <Aviso titulo="Sair da conta neste aparelho?" itens={['Para entrar de novo, você vai precisar do e-mail e da senha.']}>
          <View style={s.confirmar}>
            <Botao texto="Sim, sair" onPress={() => sair()} />
            <Botao variante="secundario" texto="Não, voltar" onPress={() => setConfirmarSair(false)} />
          </View>
        </Aviso>
      ) : null}

      <Texto style={s.versao}>Versão {Constants.expoConfig?.version ?? ''}</Texto>
    </Tela>
  );
}

const s = StyleSheet.create({
  perfil: { flexDirection: 'row', alignItems: 'center', gap: 14, flexGrow: 0 },
  circulo: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: cores.primariaClara,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iniciais: { fontSize: fonte.tituloCartao, fontWeight: peso.forte, color: cores.primaria },
  perfilTextos: { flex: 1, minWidth: 0 },
  rotulo: { fontSize: fonte.detalhe, color: cores.textoSuave },
  email: { fontSize: fonte.tituloCartao, fontWeight: peso.medio },
  menu: { borderRadius: raio.cartao, overflow: 'hidden', backgroundColor: cores.cartao, ...sombra },
  confirmar: { gap: 10, marginTop: 8 },
  versao: { fontSize: fonte.detalhe, color: cores.textoSuave, textAlign: 'center', marginTop: 8 },
});
