// Administração (só a conta de administrador vê): cadastrar eletricista com senha provisória,
// mandar o acesso pelo WhatsApp e ver a lista. Decisões do dono, 29/11/2026.
import { useEffect, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { Aviso, CampoTexto, Cartao, Selo, TituloSecao } from '@/componentes/Blocos';
import { Botao } from '@/componentes/Botoes';
import { Tela } from '@/componentes/Tela';
import { Texto } from '@/componentes/Texto';
import {
  criarEletricista,
  gerarSenhaProvisoria,
  listarEletricistas,
  senhaProvisoria,
  textoAcesso,
  type Eletricista,
} from '@/logica/admin';
import { voltarOu } from '@/logica/navegar';
import { linkWhatsapp } from '@/logica/proposta';
import { cores, fonte, peso, raio } from '@/tema';

function dataCurta(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

/** Acesso pronto para mandar (depois de criar a conta ou dar senha nova). */
interface Acesso {
  nome: string;
  telefone: string;
  email: string;
  senha: string;
}

function EnviarAcesso({ acesso, titulo, onFechar }: { acesso: Acesso; titulo: string; onFechar: () => void }) {
  const texto = textoAcesso(acesso.nome, acesso.email, acesso.senha);
  return (
    <Aviso nivel="sucesso" titulo={titulo}>
      <Texto style={s.mensagem}>{texto}</Texto>
      <Botao
        variante="whatsapp"
        texto="Enviar o acesso no WhatsApp"
        detalhe={acesso.telefone ? `Para ${acesso.telefone}` : 'Você escolhe o contato'}
        onPress={() => Linking.openURL(linkWhatsapp(acesso.telefone, texto))}
      />
      <Botao variante="secundario" texto="Pronto" onPress={onFechar} />
    </Aviso>
  );
}

export default function Administracao() {
  const [lista, setLista] = useState<Eletricista[] | null>(null);
  const [erroLista, setErroLista] = useState<string | null>(null);
  const [recarregar, setRecarregar] = useState(0);

  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState(gerarSenhaProvisoria);
  const [erro, setErro] = useState<string | null>(null);
  const [aguarde, setAguarde] = useState(false);
  const [criado, setCriado] = useState<Acesso | null>(null);

  const [trocandoDe, setTrocandoDe] = useState<string | null>(null);
  const [senhaNova, setSenhaNova] = useState('');
  const [acessoNovo, setAcessoNovo] = useState<Acesso | null>(null);
  const [erroTroca, setErroTroca] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    listarEletricistas().then((r) => {
      if (!ativo) return;
      if (r.ok) {
        setLista(r.eletricistas);
        setErroLista(null);
      } else setErroLista(r.erro);
    });
    return () => {
      ativo = false;
    };
  }, [recarregar]);

  async function cadastrar() {
    if (aguarde) return;
    if (!nome.trim()) return setErro('Digite o nome do eletricista.');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setErro('O e-mail não parece certo. Confira se tem @.');
    if (senha.length < 6) return setErro('A senha provisória precisa ter pelo menos 6 letras ou números.');
    setErro(null);
    setAguarde(true);
    const r = await criarEletricista({ nome, telefone, email, senha });
    setAguarde(false);
    if (!r.ok) return setErro(r.erro);
    setCriado({ nome: nome.trim(), telefone: telefone.trim(), email: email.trim().toLowerCase(), senha });
    setNome('');
    setTelefone('');
    setEmail('');
    setSenha(gerarSenhaProvisoria());
    setRecarregar((n) => n + 1);
  }

  async function confirmarSenhaNova(e: Eletricista) {
    setErroTroca(null);
    const r = await senhaProvisoria(e.id, senhaNova);
    if (!r.ok) return setErroTroca(r.erro);
    setAcessoNovo({ nome: e.nome, telefone: e.telefone, email: e.email, senha: senhaNova });
    setTrocandoDe(null);
    setRecarregar((n) => n + 1);
  }

  return (
    <Tela
      cabecalho="voltar"
      tituloCabecalho="Administração"
      aoVoltarTopo={() => voltarOu('/conta')}
      subtitulo="Cadastre os eletricistas que vão usar o app.">
      <TituloSecao>Cadastrar eletricista</TituloSecao>
      {criado ? (
        <EnviarAcesso acesso={criado} titulo={`Conta criada para ${criado.nome}!`} onFechar={() => setCriado(null)} />
      ) : (
        <Cartao>
          <CampoTexto rotulo="Nome do eletricista" valor={nome} onMudar={setNome} />
          <CampoTexto rotulo="WhatsApp" tipo="telefone" valor={telefone} onMudar={setTelefone} placeholder="(11) 99999-0000" />
          <CampoTexto rotulo="E-mail (é o login dele)" tipo="email" valor={email} onMudar={setEmail} placeholder="nome@gmail.com" />
          <CampoTexto rotulo="Senha provisória" tipo="nome" valor={senha} onMudar={setSenha} />
          <Botao variante="link" texto="Gerar outra senha" onPress={() => setSenha(gerarSenhaProvisoria())} />
          <Texto style={s.dica}>Ele troca essa senha na primeira vez que entrar.</Texto>
          {erro ? <Aviso itens={[erro]} /> : null}
          <Botao texto={aguarde ? 'Aguarde...' : 'Cadastrar'} onPress={cadastrar} desabilitado={aguarde} />
        </Cartao>
      )}

      <TituloSecao>Eletricistas cadastrados{lista ? ` (${lista.length})` : ''}</TituloSecao>
      {erroLista ? (
        <Aviso itens={[erroLista]}>
          <Botao variante="secundario" texto="Tentar de novo" onPress={() => setRecarregar((n) => n + 1)} />
        </Aviso>
      ) : null}
      {!lista && !erroLista ? <Texto style={s.dica}>Carregando...</Texto> : null}
      {acessoNovo ? (
        <EnviarAcesso acesso={acessoNovo} titulo={`Senha provisória nova de ${acessoNovo.nome || acessoNovo.email}`} onFechar={() => setAcessoNovo(null)} />
      ) : null}

      {lista?.map((e) => (
        <Cartao key={e.id}>
          <View style={s.cabeca}>
            <Texto style={s.nome}>{e.nome || 'Sem nome'}</Texto>
            {e.papel === 'admin' ? <Selo texto="Administrador" cor="info" /> : null}
            {e.trocarSenha ? <Selo texto="Ainda com senha provisória" /> : null}
          </View>
          <Texto style={s.linha}>{e.email}</Texto>
          {e.telefone ? <Texto style={s.linha}>{e.telefone}</Texto> : null}
          <Texto style={s.linha}>
            {e.orcamentos} orçamento(s) · {e.ultimoAcesso ? `último acesso ${dataCurta(e.ultimoAcesso)}` : 'ainda não entrou'}
          </Texto>
          {e.papel !== 'admin' && trocandoDe !== e.id ? (
            <Botao
              variante="secundario"
              texto="Dar senha provisória nova"
              detalhe="Para quem esqueceu a senha"
              onPress={() => {
                setTrocandoDe(e.id);
                setSenhaNova(gerarSenhaProvisoria());
                setErroTroca(null);
              }}
            />
          ) : null}
          {trocandoDe === e.id ? (
            <View style={s.troca}>
              <CampoTexto rotulo="Senha provisória nova" valor={senhaNova} onMudar={setSenhaNova} />
              {erroTroca ? <Aviso itens={[erroTroca]} /> : null}
              <Botao texto="Confirmar senha nova" onPress={() => confirmarSenhaNova(e)} />
              <Botao variante="link" texto="Cancelar" onPress={() => setTrocandoDe(null)} />
            </View>
          ) : null}
        </Cartao>
      ))}
    </Tela>
  );
}

const s = StyleSheet.create({
  dica: { fontSize: fonte.detalhe, color: cores.textoSuave },
  mensagem: {
    fontSize: fonte.detalhe,
    color: cores.texto,
    backgroundColor: cores.cartao,
    borderRadius: raio.campo,
    borderWidth: 1,
    borderColor: cores.borda,
    padding: 12,
    lineHeight: 21,
  },
  cabeca: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  nome: { fontSize: fonte.tituloCartao, fontWeight: peso.medio },
  linha: { color: cores.textoSuave },
  troca: { gap: 10 },
});
