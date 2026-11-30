// Chamadas da tela Administração para a Edge Function "admin-eletricistas"
// (supabase/functions/admin-eletricistas). Quem confere se é administrador é a função, no servidor.
import { supabase } from '@/dados/supabase';

export interface Eletricista {
  id: string;
  nome: string;
  telefone: string;
  email: string;
  papel: 'eletricista' | 'admin';
  /** Ainda está com a senha provisória. */
  trocarSenha: boolean;
  criadoEm: string;
  ultimoAcesso: string | null;
  orcamentos: number;
}

type Resposta<T> = ({ ok: true } & T) | { ok: false; erro: string };

async function chamar<T>(corpo: Record<string, unknown>): Promise<Resposta<T>> {
  if (!supabase) return { ok: false, erro: 'O app está sem ligação com o banco (.env).' };
  try {
    const { data, error } = await supabase.functions.invoke('admin-eletricistas', { body: corpo });
    if (error || !data) return { ok: false, erro: 'Sem internet ou servidor fora do ar. Tente de novo.' };
    return data as Resposta<T>;
  } catch {
    return { ok: false, erro: 'Sem internet. Tente de novo.' };
  }
}

export const listarEletricistas = () => chamar<{ eletricistas: Eletricista[] }>({ acao: 'listar' });

export const criarEletricista = (dados: { nome: string; telefone: string; email: string; senha: string }) =>
  chamar<{ id: string }>({ acao: 'criar', ...dados });

export const senhaProvisoria = (id: string, senha: string) => chamar<object>({ acao: 'senhaProvisoria', id, senha });

/** Senha provisória fácil de ditar e digitar no celular: palavra + 4 números (ex.: "tomada4827"). */
export function gerarSenhaProvisoria(): string {
  const palavras = ['tomada', 'disjuntor', 'fiacao', 'quadro', 'lampada', 'neutro', 'circuito', 'interruptor'];
  const palavra = palavras[Math.floor(Math.random() * palavras.length)];
  return `${palavra}${Math.floor(1000 + Math.random() * 9000)}`;
}

/** Endereço do site para mandar ao eletricista junto com o acesso. */
export function enderecoDoSite(): string {
  if (typeof window !== 'undefined' && window.location?.origin) return window.location.origin;
  return '';
}

/** Mensagem de WhatsApp com o acesso do eletricista. */
export function textoAcesso(nome: string, email: string, senha: string): string {
  const site = enderecoDoSite();
  return [
    `Olá${nome ? `, ${nome.split(' ')[0]}` : ''}! Seu acesso ao Ajuda Automação:`,
    '',
    site ? `Site: ${site}` : '',
    `E-mail: ${email}`,
    `Senha provisória: ${senha}`,
    '',
    'Na primeira vez que entrar, o app vai pedir para você criar a sua senha.',
  ]
    .filter((linha, i, todas) => linha !== '' || todas[i - 1] !== '')
    .join('\n');
}
