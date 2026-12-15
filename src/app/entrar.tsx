// Entrar na conta (e-mail e senha) e "esqueci a senha".
// Login obrigatório e só o administrador cria contas (decisões do dono, 29/11/2026).
// Depois: entrar com código enviado por e-mail.
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Aviso, CampoTexto, Cartao } from '@/componentes/Blocos';
import { Botao } from '@/componentes/Botoes';
import { Ilustracao } from '@/componentes/Ilustracao';
import { Tela } from '@/componentes/Tela';
import { useSessao, type Resultado } from '@/estado/sessao';
import { cores, fonte } from '@/tema';

type Modo = 'entrar' | 'esqueci';

const TEXTOS: Record<Modo, { titulo: string; subtitulo: string; botao: string }> = {
  entrar: {
    titulo: 'Entrar na sua conta',
    subtitulo: 'Seus orçamentos ficam guardados na conta e aparecem no celular e no computador.',
    botao: 'Entrar',
  },
  esqueci: {
    titulo: 'Esqueci a senha',
    subtitulo: 'Digite seu e-mail. Vamos mandar um link para você criar uma senha nova.',
    botao: 'Enviar o e-mail',
  },
};

export default function Entrar() {
  const { entrar, esqueciSenha } = useSessao();
  const [modo, setModo] = useState<Modo>('entrar');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [aguarde, setAguarde] = useState(false);
  const [resultado, setResultado] = useState<Resultado | null>(null);

  const textos = TEXTOS[modo];
  const trocar = (novo: Modo) => {
    setModo(novo);
    setResultado(null);
    setSenha('');
  };

  /** Confere antes de ir ao banco: mensagem na hora, sem esperar a internet. */
  function conferir(): string | null {
    if (!email.trim()) return 'Digite seu e-mail.';
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return 'Este e-mail não parece certo. Confira se digitou tudo (tem que ter @).';
    if (modo === 'esqueci') return null;
    if (!senha) return 'Digite a senha.';
    return null;
  }

  async function confirmar() {
    if (aguarde) return;
    const problema = conferir();
    if (problema) {
      setResultado({ ok: false, erro: problema });
      return;
    }
    setAguarde(true);
    setResultado(null);
    try {
      const r = modo === 'entrar' ? await entrar(email, senha) : await esqueciSenha(email);
      setResultado(r);
    } finally {
      setAguarde(false);
    }
  }

  return (
    <Tela titulo={textos.titulo} subtitulo={textos.subtitulo}>
      {modo === 'entrar' ? (
        <Cartao estilo={s.topo}>
          <Ilustracao nome="imovel_casa" tamanho={96} />
          <Text style={s.marca}>Ajuda Automação</Text>
        </Cartao>
      ) : null}

      <CampoTexto rotulo="E-mail" tipo="email" valor={email} onMudar={setEmail} placeholder="seunome@gmail.com" onConfirmar={confirmar} />
      {modo !== 'esqueci' ? (
        <CampoTexto rotulo="Senha" tipo="senha" valor={senha} onMudar={setSenha} onConfirmar={confirmar} />
      ) : null}

      {resultado && !resultado.ok ? <Aviso itens={[resultado.erro]} /> : null}
      {resultado?.ok && resultado.aviso ? <Aviso nivel="sucesso" itens={[resultado.aviso]} /> : null}

      <Botao texto={aguarde ? 'Aguarde...' : textos.botao} onPress={confirmar} desabilitado={aguarde} />

      {modo === 'entrar' ? (
        <>
          <Botao variante="link" texto="Esqueci a senha" onPress={() => trocar('esqueci')} />
          <Text style={s.nota}>Ainda não tem conta? Peça ao administrador do app para criar a sua.</Text>
        </>
      ) : (
        <Botao variante="secundario" texto="← Voltar para entrar" onPress={() => trocar('entrar')} />
      )}
    </Tela>
  );
}

const s = StyleSheet.create({
  topo: { alignItems: 'center', paddingVertical: 20 },
  marca: { fontSize: fonte.tituloCartao + 2, fontWeight: '800', color: cores.primaria },
  nota: { fontSize: fonte.detalhe, color: cores.textoSuave, textAlign: 'center', lineHeight: 21 },
});
