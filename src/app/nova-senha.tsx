// Senha nova: (1) primeiro acesso com a senha provisória dada pelo administrador, ou
// (2) o eletricista tocou no link "trocar senha" do e-mail (o link abre o site).
import { useState } from 'react';

import { Aviso, CampoTexto } from '@/componentes/Blocos';
import { Botao } from '@/componentes/Botoes';
import { Tela } from '@/componentes/Tela';
import { useSessao } from '@/estado/sessao';

export default function NovaSenha() {
  const { novaSenha, sair, primeiroAcesso } = useSessao();
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [aguarde, setAguarde] = useState(false);

  async function salvar() {
    if (aguarde) return;
    if (senha.length < 6) {
      setErro('A senha precisa ter pelo menos 6 letras ou números.');
      return;
    }
    setAguarde(true);
    setErro(null);
    const r = await novaSenha(senha);
    setAguarde(false);
    if (!r.ok) setErro(r.erro);
    // Deu certo: a sessão continua aberta e o app vai sozinho para o início.
  }

  return (
    <Tela
      titulo={primeiroAcesso ? 'Crie a sua senha' : 'Crie a senha nova'}
      subtitulo={
        primeiroAcesso
          ? 'A senha que você recebeu é provisória. Escolha uma senha só sua; é com ela que você vai entrar daqui para frente.'
          : 'Depois de salvar, você já entra no app com ela.'
      }>
      <CampoTexto rotulo="Senha nova (pelo menos 6 letras ou números)" tipo="senha-nova" valor={senha} onMudar={setSenha} onConfirmar={salvar} />
      {erro ? <Aviso itens={[erro]} /> : null}
      <Botao texto={aguarde ? 'Aguarde...' : 'Salvar a senha nova'} onPress={salvar} desabilitado={aguarde} />
      <Botao variante="link" texto="Cancelar" onPress={() => sair()} />
    </Tela>
  );
}
