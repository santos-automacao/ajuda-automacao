// Orçamentos e perfil na nuvem (Supabase), com fila para quando não há internet.
//
// Como funciona:
//  1. Ao chegar na proposta, o app monta um "envio" (orçamento + PDF + perfil) e põe na FILA,
//     que fica guardada no aparelho.
//  2. Em seguida tenta mandar a fila para o banco. Deu certo: sai da fila e o banco devolve o
//     número do orçamento. Sem internet: fica na fila e vai na próxima vez (ao abrir o app,
//     ao abrir "Meus orçamentos" ou no próximo orçamento).
// Comparando com C#: é o padrão "outbox" — grava local primeiro, sincroniza depois.
import AsyncStorage from '@react-native-async-storage/async-storage';

import { supabase } from '@/dados/supabase';

export interface ItemEnvio {
  codigo: string;
  /** id do registro do produto no banco (só existe quando o catálogo veio do banco). */
  registro?: number;
  /** uid do cômodo (ex.: quarto-2) ou '' para a casa toda. */
  comodo: string;
  quantidade: number;
  trocado: boolean;
}

export interface PerfilNuvem {
  nome: string;
  telefone: string;
  /** Valor de cada serviço pelo código (S01, S02...). */
  valores: Record<string, number>;
}

export interface Envio {
  id: string;
  clienteNome: string;
  clienteTelefone: string;
  total: number;
  /** O eletricista já tocou em "Salvar PDF" ou "Enviar no WhatsApp". */
  enviado: boolean;
  dados: unknown;
  pdfHtml: string;
  itens: ItemEnvio[];
  perfil: PerfilNuvem;
  /** Quando entrou na fila (milissegundos). */
  guardadoEm: number;
}

export interface ResumoOrcamento {
  id: string;
  /** null = ainda não chegou ao banco ("nº a definir"). */
  numero: number | null;
  clienteNome: string;
  total: number;
  /** Data da proposta (ISO). */
  data: string;
  pendente: boolean;
}

const chaveFila = (usuario: string) => `ajuda-automacao:fila:${usuario}`;
const chaveLista = (usuario: string) => `ajuda-automacao:orcamentos:${usuario}`;

async function lerJson<T>(chave: string, padrao: T): Promise<T> {
  try {
    const texto = await AsyncStorage.getItem(chave);
    return texto ? (JSON.parse(texto) as T) : padrao;
  } catch {
    return padrao;
  }
}

async function gravarJson(chave: string, valor: unknown) {
  try {
    await AsyncStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    // Aparelho sem espaço: o envio segue só na memória até a próxima tentativa.
  }
}

const lerFila = (usuario: string) => lerJson<Record<string, Envio>>(chaveFila(usuario), {});

// Uma ida ao banco por vez (dois toques seguidos não mandam o mesmo orçamento duas vezes).
let corrente: Promise<unknown> = Promise.resolve();
function emOrdem<T>(tarefa: () => Promise<T>): Promise<T> {
  const proxima = corrente.then(tarefa, tarefa);
  corrente = proxima.catch(() => {});
  return proxima;
}

/** Manda o que está na fila. Devolve o número de cada orçamento que chegou ao banco. */
export function enviarFila(usuario: string): Promise<Record<string, number>> {
  return emOrdem(async () => {
    const numeros: Record<string, number> = {};
    if (!supabase) return numeros;
    const fila = await lerFila(usuario);
    const envios = Object.values(fila).sort((a, b) => a.guardadoEm - b.guardadoEm);
    if (!envios.length) return numeros;

    // O perfil do envio mais novo é o que vale.
    const perfil = envios[envios.length - 1].perfil;
    const { error: erroPerfil } = await supabase.rpc('salvar_perfil', {
      p_nome: perfil.nome,
      p_telefone: perfil.telefone,
      p_valores: perfil.valores,
    });
    if (erroPerfil) {
      if (__DEV__) console.warn('Nuvem: perfil não foi salvo.', erroPerfil);
      return numeros;
    }

    for (const envio of envios) {
      const { data, error } = await supabase.rpc('salvar_orcamento', {
        p_id: envio.id,
        p_cliente_nome: envio.clienteNome,
        p_cliente_telefone: envio.clienteTelefone,
        p_total: envio.total,
        p_enviado: envio.enviado,
        p_dados: envio.dados,
        p_pdf_html: envio.pdfHtml,
        p_itens: envio.itens,
      });
      if (error) {
        if (__DEV__) console.warn('Nuvem: orçamento não foi salvo.', error);
        break; // sem internet ou erro do banco: tenta de novo depois, na mesma ordem
      }
      numeros[envio.id] = data as number;
      // Relê a fila: pode ter entrado uma versão mais nova deste orçamento enquanto enviava.
      const atual = await lerFila(usuario);
      if (atual[envio.id]?.guardadoEm === envio.guardadoEm) {
        delete atual[envio.id];
        await gravarJson(chaveFila(usuario), atual);
      }
    }
    return numeros;
  });
}

/** Guarda o orçamento na fila e tenta mandar. Devolve o número (ou null se ficou na fila). */
export async function salvarOrcamento(usuario: string, envio: Omit<Envio, 'guardadoEm'>): Promise<number | null> {
  await emOrdem(async () => {
    const fila = await lerFila(usuario);
    const anterior = fila[envio.id];
    fila[envio.id] = { ...envio, enviado: envio.enviado || !!anterior?.enviado, guardadoEm: Date.now() };
    await gravarJson(chaveFila(usuario), fila);
  });
  const numeros = await enviarFila(usuario);
  return numeros[envio.id] ?? null;
}

export async function temPendentes(usuario: string): Promise<boolean> {
  return Object.keys(await lerFila(usuario)).length > 0;
}

/**
 * Lista para "Meus orçamentos": manda a fila, busca no banco e junta com o que ainda está na fila.
 * Sem internet, mostra a última lista guardada no aparelho.
 */
export async function listarOrcamentos(usuario: string): Promise<{ lista: ResumoOrcamento[]; semInternet: boolean }> {
  await enviarFila(usuario);
  const fila = await lerFila(usuario);
  let doBanco: ResumoOrcamento[] | null = null;

  if (supabase) {
    const { data, error } = await supabase
      .from('projetos')
      .select('id, numero, cliente_nome, total, atualizado_em')
      .neq('status', 'cancelado')
      .order('numero', { ascending: false });
    if (!error && data) {
      doBanco = data.map((l) => ({
        id: l.id as string,
        numero: l.numero as number | null,
        clienteNome: (l.cliente_nome as string | null) ?? '',
        total: Number(l.total ?? 0),
        data: l.atualizado_em as string,
        pendente: false,
      }));
      await gravarJson(chaveLista(usuario), doBanco);
    }
  }

  const base = doBanco ?? (await lerJson<ResumoOrcamento[]>(chaveLista(usuario), []));
  const pendentes = Object.values(fila)
    .sort((a, b) => b.guardadoEm - a.guardadoEm)
    .map((e) => ({
      id: e.id,
      numero: base.find((b) => b.id === e.id)?.numero ?? null,
      clienteNome: e.clienteNome,
      total: e.total,
      data: new Date(e.guardadoEm).toISOString(),
      pendente: true,
    }));
  const lista = [...pendentes, ...base.filter((b) => !fila[b.id])];
  return { lista, semInternet: doBanco === null };
}

/** HTML da proposta guardada (da fila, se ainda não subiu; senão, do banco). */
export async function pdfDoOrcamento(usuario: string, id: string): Promise<string | null> {
  const fila = await lerFila(usuario);
  if (fila[id]) return fila[id].pdfHtml;
  if (!supabase) return null;
  const { data, error } = await supabase.from('projetos').select('pdf_html').eq('id', id).maybeSingle();
  if (error || !data) return null;
  return (data.pdf_html as string | null) ?? null;
}

/** Perfil guardado na nuvem (nome, telefone e valores), ou null sem internet / sem nada salvo. */
export async function perfilDaNuvem(usuario: string): Promise<PerfilNuvem | null> {
  if (!supabase) return null;
  const [perfil, valores] = await Promise.all([
    supabase.from('perfis').select('nome, telefone').eq('id', usuario).maybeSingle(),
    supabase.from('valores_mao_de_obra').select('servico_codigo, valor'),
  ]);
  if (perfil.error || valores.error) return null;
  const lista = valores.data ?? [];
  if (!perfil.data?.nome && !perfil.data?.telefone && !lista.length) return null;
  return {
    nome: (perfil.data?.nome as string | null) ?? '',
    telefone: (perfil.data?.telefone as string | null) ?? '',
    valores: Object.fromEntries(lista.map((v) => [v.servico_codigo as string, Number(v.valor)])),
  };
}
