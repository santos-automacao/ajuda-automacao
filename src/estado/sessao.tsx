// Login do eletricista (e-mail e senha). Decisões do dono, 29/11/2026: login obrigatório;
// só o administrador cria contas (tela Administração); senha provisória é trocada no
// primeiro acesso. Depois: entrar com código enviado por e-mail.
// Comparando com C#: é o papel do ASP.NET Identity (SignInManager / UserManager), só que quem
// guarda usuários e senhas é o Supabase Auth.
import type { AuthError, Session } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';

import { supabase } from '@/dados/supabase';

export type Resultado = { ok: true; aviso?: string } | { ok: false; erro: string };

export type Papel = 'eletricista' | 'admin';

interface Sessao {
  carregando: boolean;
  sessao: Session | null;
  /** Precisa criar senha nova: abriu o link "trocar senha" do e-mail OU é o primeiro acesso
   *  com a senha provisória dada pelo administrador. */
  trocandoSenha: boolean;
  /** Primeiro acesso (senha provisória), para a tela de senha nova falar a coisa certa. */
  primeiroAcesso: boolean;
  papel: Papel;
  entrar(email: string, senha: string): Promise<Resultado>;
  esqueciSenha(email: string): Promise<Resultado>;
  novaSenha(senha: string): Promise<Resultado>;
  sair(): Promise<void>;
}

const SEM_BANCO: Resultado = { ok: false, erro: 'O app está sem ligação com o banco (.env). Avise o suporte.' };

/** Mensagens do Supabase (em inglês) em palavras simples. */
function traduzir(erro: AuthError | Error): string {
  const codigo = 'code' in erro ? erro.code : undefined;
  const texto = erro.message.toLowerCase();
  if (codigo === 'invalid_credentials' || texto.includes('invalid login')) return 'E-mail ou senha errados. Confira e tente de novo.';
  if (codigo === 'email_not_confirmed' || texto.includes('not confirmed'))
    return 'Falta confirmar o e-mail. Abra a mensagem que enviamos e toque no link.';
  if (codigo === 'weak_password' || texto.includes('password should'))
    return 'A senha precisa ter pelo menos 6 letras ou números.';
  if (codigo === 'same_password') return 'A senha nova precisa ser diferente da antiga.';
  if (codigo === 'email_address_invalid' || texto.includes('invalid format') || texto.includes('email address'))
    return 'Este e-mail não parece certo. Confira se digitou tudo.';
  if (codigo?.startsWith('over_') || texto.includes('rate limit'))
    return 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.';
  if (texto.includes('fetch') || texto.includes('network'))
    return 'Sem internet. Para entrar na conta, o aparelho precisa estar conectado.';
  return 'Não deu certo. Tente de novo daqui a pouco.';
}

/** Para onde o link do e-mail volta. No navegador, o próprio site; no celular, o endereço
 *  configurado no Supabase (Site URL), que abre o site — lá o eletricista confirma ou troca a senha. */
function enderecoDeVolta(): string | undefined {
  return Platform.OS === 'web' ? Linking.createURL('/') : undefined;
}

const limpar = (email: string) => email.trim().toLowerCase();

const Contexto = createContext<Sessao | null>(null);

interface PerfilSessao {
  usuario: string;
  papel: Papel;
  trocarSenha: boolean;
}

/** Papel e "trocar senha" do perfil. Sem internet: eletricista, sem troca (o banco protege o resto). */
async function lerPerfil(usuario: string): Promise<PerfilSessao> {
  const padrao: PerfilSessao = { usuario, papel: 'eletricista', trocarSenha: false };
  if (!supabase) return padrao;
  try {
    const { data } = await supabase.from('perfis').select('papel, trocar_senha').eq('id', usuario).maybeSingle();
    return data ? { usuario, papel: data.papel === 'admin' ? 'admin' : 'eletricista', trocarSenha: !!data.trocar_senha } : padrao;
  } catch {
    return padrao;
  }
}

export function ProvedorSessao({ children }: { children: ReactNode }) {
  const [carregandoSessao, setCarregandoSessao] = useState(!!supabase);
  const [sessao, setSessao] = useState<Session | null>(null);
  const [linkTrocarSenha, setLinkTrocarSenha] = useState(false);
  const [perfil, setPerfil] = useState<PerfilSessao | null>(null);
  const usuario = sessao?.user.id ?? null;

  useEffect(() => {
    if (!supabase) return;
    supabase.auth
      .getSession()
      .then(({ data }) => setSessao(data.session))
      .finally(() => setCarregandoSessao(false));
    const { data } = supabase.auth.onAuthStateChange((evento, nova) => {
      setSessao(nova);
      if (evento === 'PASSWORD_RECOVERY') setLinkTrocarSenha(true);
      if (evento === 'SIGNED_OUT') setLinkTrocarSenha(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // Ao entrar (ou trocar de conta), lê o papel e se precisa trocar a senha.
  useEffect(() => {
    if (!usuario) return;
    let ativo = true;
    lerPerfil(usuario).then((p) => ativo && setPerfil(p));
    return () => {
      ativo = false;
    };
  }, [usuario]);

  const perfilAtual = perfil?.usuario === usuario ? perfil : null;
  const carregando = carregandoSessao || (!!usuario && !perfilAtual);
  const primeiroAcesso = !!perfilAtual?.trocarSenha;

  const valor: Sessao = {
    carregando,
    sessao,
    trocandoSenha: linkTrocarSenha || primeiroAcesso,
    primeiroAcesso,
    papel: perfilAtual?.papel ?? 'eletricista',
    async entrar(email, senha) {
      if (!supabase) return SEM_BANCO;
      const { error } = await supabase.auth.signInWithPassword({ email: limpar(email), password: senha });
      return error ? { ok: false, erro: traduzir(error) } : { ok: true };
    },
    async esqueciSenha(email) {
      if (!supabase) return SEM_BANCO;
      const { error } = await supabase.auth.resetPasswordForEmail(limpar(email), { redirectTo: enderecoDeVolta() });
      if (error) return { ok: false, erro: traduzir(error) };
      return { ok: true, aviso: 'Enviamos um e-mail. Toque no link da mensagem para criar a senha nova.' };
    },
    async novaSenha(senha) {
      if (!supabase) return SEM_BANCO;
      const { error } = await supabase.auth.updateUser({ password: senha });
      if (error) return { ok: false, erro: traduzir(error) };
      if (usuario && perfilAtual?.trocarSenha) {
        // O banco só deixa o próprio eletricista DESMARCAR a troca (nunca marcar).
        const { error: erroPerfil } = await supabase.from('perfis').update({ trocar_senha: false }).eq('id', usuario);
        if (erroPerfil) return { ok: false, erro: 'A senha foi trocada, mas faltou avisar o sistema. Toque de novo.' };
        setPerfil({ ...perfilAtual, trocarSenha: false });
      }
      setLinkTrocarSenha(false);
      return { ok: true };
    },
    async sair() {
      if (!supabase) return;
      // "local": sai só deste aparelho (o celular continua logado se ele sair no notebook).
      await supabase.auth.signOut({ scope: 'local' });
    },
  };

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useSessao() {
  const valor = useContext(Contexto);
  if (!valor) throw new Error('useSessao precisa estar dentro do ProvedorSessao');
  return valor;
}
