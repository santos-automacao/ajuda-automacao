// Estado do app: o projeto em andamento e o perfil do eletricista.
// O projeto em andamento fica salvo neste aparelho a cada toque (AsyncStorage; no navegador é o
// localStorage), separado por usuário. Quando chega na proposta, vai para a nuvem
// (ver src/logica/nuvem.ts). O perfil (nome, telefone, valores) vem da nuvem ao entrar.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useReducer, type Dispatch, type ReactNode } from 'react';

import { catalogo, comodoTipo, type ItemId } from '@/dados/catalogo';
import { baixarCatalogo, carregarCatalogoGuardado } from '@/dados/sincronizarCatalogo';
import { enviarFila, perfilDaNuvem, temPendentes, type PerfilNuvem } from '@/logica/nuvem';

/** Sugestões de itens por cômodo (aba Cômodos): decidido deixar para depois (18/11/2026). */
export const USAR_SUGESTOES = false;

export type SimNao = 'sim' | 'nao' | 'nao_sei';

export interface Respostas {
  tensao?: '127' | '220' | 'ambas';
  neutro?: SimNao;
  wifi?: SimNao;
  assistente?: 'alexa' | 'google' | 'nenhum';
  /** Quantas tomadas vão ligar aparelho forte (acima de 10 A). 0 = nenhuma. */
  tomadasFortes?: number;
  arInstalado?: 'sim' | 'nao';
  portaoTemMotor?: 'sim' | 'nao';
  quadroEspaco?: SimNao;
}

export interface Comodo {
  /** Ex.: "quarto-2" */
  uid: string;
  tipo: string;
  numero: number;
  itens: Partial<Record<ItemId, number>>;
}

export interface Projeto {
  /** uuid: o mesmo id no aparelho e no banco. */
  id: string;
  /** Número do orçamento (nº 1, 2, 3...), dado pelo banco. null = ainda não chegou à nuvem. */
  numero?: number | null;
  criadoEm: number;
  imovel: string | null;
  /** Quantos cômodos de cada tipo. Ex.: { quarto: 3 } */
  contagem: Record<string, number>;
  comodos: Comodo[];
  respostas: Respostas;
  /** Produto escolhido pelo eletricista no botão "Trocar", por linha da lista. */
  trocas: Record<string, string>;
  quemCompra: 'cliente' | 'eletricista';
  /** Preço unitário de cada produto, quando o eletricista compra. */
  precos: Record<string, number>;
  cliente: { nome: string; telefone: string };
  /** Para o botão "Continuar o projeto anterior". */
  ultimaTela: string;
}

export interface Perfil {
  nome: string;
  telefone: string;
  /** Valor padrão de cada serviço de mão de obra (lembrado entre projetos). */
  valores: Record<string, number>;
}

interface Estado {
  carregado: boolean;
  projeto: Projeto | null;
  perfil: Perfil;
}

type Acao =
  | { tipo: 'carregar'; dados: Partial<Pick<Estado, 'projeto' | 'perfil'>> }
  | { tipo: 'novoProjeto' }
  | { tipo: 'imovel'; imovel: string }
  | { tipo: 'contagemComodo'; comodo: string; quantidade: number }
  | { tipo: 'itemComodo'; uid: string; item: ItemId; quantidade: number }
  | { tipo: 'copiarItens'; uid: string }
  | { tipo: 'responder'; chave: keyof Respostas; valor: string | number }
  | { tipo: 'trocar'; chave: string; produtoId: string }
  | { tipo: 'quemCompra'; valor: Projeto['quemCompra'] }
  | { tipo: 'preco'; produtoId: string; valor: number | null }
  | { tipo: 'cliente'; campo: 'nome' | 'telefone'; valor: string }
  | { tipo: 'perfil'; campo: 'nome' | 'telefone'; valor: string }
  | { tipo: 'valorServico'; servico: string; valor: number | null }
  | { tipo: 'ultimaTela'; tela: string }
  | { tipo: 'numero'; projetoId: string; numero: number }
  | { tipo: 'perfilNuvem'; perfil: Perfil };

const CHAVE_ARMAZENAMENTO = 'ajuda-automacao:v1';

const PERFIL_VAZIO: Perfil = { nome: '', telefone: '', valores: {} };

/** uuid versão 4. O banco usa uuid como chave do orçamento. */
export function novoId(): string {
  const c = globalThis.crypto as Crypto | undefined;
  if (c?.randomUUID) return c.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (x) => {
    const n = (Math.random() * 16) | 0;
    return (x === 'x' ? n : (n & 0x3) | 0x8).toString(16);
  });
}

const ehUuid = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

function criarProjeto(): Projeto {
  return {
    id: novoId(),
    numero: null,
    criadoEm: Date.now(),
    imovel: null,
    contagem: {},
    comodos: [],
    respostas: {},
    trocas: {},
    quemCompra: 'cliente',
    precos: {},
    cliente: { nome: '', telefone: '' },
    ultimaTela: '/projeto/imovel',
  };
}

/** Recria a lista de cômodos a partir da contagem, mantendo o que já foi preenchido. */
function sincronizarComodos(atuais: Comodo[], contagem: Record<string, number>): Comodo[] {
  const resultado: Comodo[] = [];
  for (const tipo of catalogo.comodos) {
    const quantidade = contagem[tipo.id] ?? 0;
    for (let numero = 1; numero <= quantidade; numero++) {
      const uid = `${tipo.id}-${numero}`;
      const existente = atuais.find((c) => c.uid === uid);
      resultado.push(
        existente ?? { uid, tipo: tipo.id, numero, itens: USAR_SUGESTOES ? { ...tipo.sugestao } : {} },
      );
    }
  }
  return resultado;
}

function semChave<T>(registro: Record<string, T>, chave: string): Record<string, T> {
  const copia = { ...registro };
  delete copia[chave];
  return copia;
}

function noProjeto(estado: Estado, mudar: (p: Projeto) => Projeto): Estado {
  return estado.projeto ? { ...estado, projeto: mudar(estado.projeto) } : estado;
}

function redutor(estado: Estado, acao: Acao): Estado {
  switch (acao.tipo) {
    case 'carregar': {
      const projeto = acao.dados.projeto ?? null;
      return {
        carregado: true,
        // Projetos de antes do login tinham id de data ("1763...") — o banco precisa de uuid.
        projeto: projeto && !ehUuid(projeto.id) ? { ...projeto, id: novoId() } : projeto,
        perfil: { ...PERFIL_VAZIO, ...acao.dados.perfil, valores: { ...acao.dados.perfil?.valores } },
      };
    }
    case 'novoProjeto':
      return { ...estado, projeto: criarProjeto() };
    case 'imovel':
      return noProjeto(estado, (p) => ({ ...p, imovel: acao.imovel }));
    case 'contagemComodo':
      return noProjeto(estado, (p) => {
        const contagem = { ...p.contagem, [acao.comodo]: Math.max(0, acao.quantidade) };
        return { ...p, contagem, comodos: sincronizarComodos(p.comodos, contagem) };
      });
    case 'itemComodo':
      return noProjeto(estado, (p) => ({
        ...p,
        comodos: p.comodos.map((c) =>
          c.uid === acao.uid ? { ...c, itens: { ...c.itens, [acao.item]: Math.max(0, acao.quantidade) } } : c,
        ),
      }));
    case 'copiarItens':
      return noProjeto(estado, (p) => {
        const origem = p.comodos.find((c) => c.uid === acao.uid);
        if (!origem) return p;
        return {
          ...p,
          comodos: p.comodos.map((c) =>
            c.tipo === origem.tipo && c.uid !== origem.uid ? { ...c, itens: { ...origem.itens } } : c,
          ),
        };
      });
    case 'responder':
      return noProjeto(estado, (p) => ({ ...p, respostas: { ...p.respostas, [acao.chave]: acao.valor } }));
    case 'trocar':
      return noProjeto(estado, (p) => ({ ...p, trocas: { ...p.trocas, [acao.chave]: acao.produtoId } }));
    case 'quemCompra':
      return noProjeto(estado, (p) => ({ ...p, quemCompra: acao.valor }));
    case 'preco':
      return noProjeto(estado, (p) => ({
        ...p,
        precos: acao.valor === null ? semChave(p.precos, acao.produtoId) : { ...p.precos, [acao.produtoId]: acao.valor },
      }));
    case 'cliente':
      return noProjeto(estado, (p) => ({ ...p, cliente: { ...p.cliente, [acao.campo]: acao.valor } }));
    case 'perfil':
      return { ...estado, perfil: { ...estado.perfil, [acao.campo]: acao.valor } };
    case 'valorServico':
      return {
        ...estado,
        perfil: {
          ...estado.perfil,
          valores:
            acao.valor === null
              ? semChave(estado.perfil.valores, acao.servico)
              : { ...estado.perfil.valores, [acao.servico]: acao.valor },
        },
      };
    case 'ultimaTela':
      if (!estado.projeto || estado.projeto.ultimaTela === acao.tela) return estado;
      return noProjeto(estado, (p) => ({ ...p, ultimaTela: acao.tela }));
    case 'numero':
      if (estado.projeto?.id !== acao.projetoId || estado.projeto.numero === acao.numero) return estado;
      return noProjeto(estado, (p) => ({ ...p, numero: acao.numero }));
    case 'perfilNuvem': {
      // Vale o que está na nuvem, mas campo vazio lá não apaga o que já está no aparelho
      // (ex.: conta criada sem telefone e o telefone digitado no passo 6).
      const nuvem = acao.perfil;
      const local = estado.perfil;
      return {
        ...estado,
        perfil: {
          nome: nuvem.nome || local.nome,
          telefone: nuvem.telefone || local.telefone,
          valores: Object.keys(nuvem.valores).length ? nuvem.valores : local.valores,
        },
      };
    }
  }
}

// ---------------------------------------------------------------- Perfil ↔ nuvem
// No app, os valores de mão de obra ficam pelo NOME do serviço; no banco, pelo CÓDIGO (S01...).

export function perfilParaNuvem(perfil: Perfil): PerfilNuvem {
  const valores: Record<string, number> = {};
  for (const [nome, valor] of Object.entries(perfil.valores)) {
    const codigo = catalogo.servicos.find((s) => s.servico === nome)?.id;
    if (codigo) valores[codigo] = valor;
  }
  return { nome: perfil.nome, telefone: perfil.telefone, valores };
}

function perfilDaNuvemParaApp(nuvem: PerfilNuvem): Perfil {
  const valores: Record<string, number> = {};
  for (const [codigo, valor] of Object.entries(nuvem.valores)) {
    const nome = catalogo.servicos.find((s) => s.id === codigo)?.servico;
    if (nome) valores[nome] = valor;
  }
  return { nome: nuvem.nome, telefone: nuvem.telefone, valores };
}

const Contexto = createContext<{ estado: Estado; dispatch: Dispatch<Acao> } | null>(null);

interface Guardado {
  /** id do usuário dono destes dados (outro eletricista no mesmo aparelho começa do zero). */
  dono?: string;
  projeto?: Projeto | null;
  perfil?: Perfil;
}

/**
 * `usuario` = id do eletricista logado. Use com key={usuario} para recomeçar ao trocar de conta.
 * Sem usuário (tela de entrar), não lê nem grava nada.
 */
export function ProvedorProjeto({ usuario, children }: { usuario: string | null; children: ReactNode }) {
  const [estado, dispatch] = useReducer(redutor, { carregado: false, projeto: null, perfil: PERFIL_VAZIO });

  useEffect(() => {
    if (!usuario) {
      dispatch({ tipo: 'carregar', dados: {} });
      return;
    }
    // Primeiro o catálogo guardado (só leitura no aparelho, sem esperar internet);
    // depois de abrir, baixa o do banco em segundo plano para a próxima vez.
    carregarCatalogoGuardado()
      .then(() => AsyncStorage.getItem(CHAVE_ARMAZENAMENTO))
      .then((texto) => {
        let dados: Guardado = {};
        try {
          dados = texto ? JSON.parse(texto) : {};
        } catch {
          dados = {};
        }
        // Dados de antes do login (sem dono) ficam com o primeiro que entrar neste aparelho.
        dispatch({ tipo: 'carregar', dados: !dados.dono || dados.dono === usuario ? dados : {} });
      })
      .catch(() => dispatch({ tipo: 'carregar', dados: {} }))
      .finally(async () => {
        baixarCatalogo();
        // Perfil da nuvem (vale o que foi salvo por último, em qualquer aparelho), a não ser
        // que este aparelho tenha mudanças que ainda não subiram.
        if (!(await temPendentes(usuario))) {
          const nuvem = await perfilDaNuvem(usuario).catch(() => null);
          if (nuvem) dispatch({ tipo: 'perfilNuvem', perfil: perfilDaNuvemParaApp(nuvem) });
        }
        enviarFila(usuario).catch(() => {});
      });
  }, [usuario]);

  useEffect(() => {
    if (!estado.carregado || !usuario) return;
    const { projeto, perfil } = estado;
    const guardado: Guardado = { dono: usuario, projeto, perfil };
    AsyncStorage.setItem(CHAVE_ARMAZENAMENTO, JSON.stringify(guardado)).catch(() => {});
  }, [estado, usuario]);

  return <Contexto.Provider value={{ estado, dispatch }}>{children}</Contexto.Provider>;
}

export function useApp() {
  const valor = useContext(Contexto);
  if (!valor) throw new Error('useApp precisa estar dentro do ProvedorProjeto');
  return valor;
}

// ---------------------------------------------------------------- Ajudantes

export function nomeComodo(p: Projeto, c: Comodo): string {
  const base = comodoTipo(c.tipo)?.nome ?? c.tipo;
  return (p.contagem[c.tipo] ?? 0) > 1 ? `${base} ${c.numero}` : base;
}

export function totalItem(p: Projeto, item: ItemId): number {
  return p.comodos.reduce((soma, c) => soma + (c.itens[item] ?? 0), 0);
}

export function totalItensComodo(c: Comodo): number {
  return Object.values(c.itens).reduce<number>((soma, n) => soma + (n ?? 0), 0);
}

export function totalComodos(p: Projeto): number {
  return Object.values(p.contagem).reduce((soma, n) => soma + n, 0);
}

/** Guarda a tela atual para o botão "Continuar o projeto anterior". */
export function useMarcarTela(tela: string) {
  const { estado, dispatch } = useApp();
  const temProjeto = estado.projeto !== null;
  useEffect(() => {
    if (temProjeto) dispatch({ tipo: 'ultimaTela', tela });
  }, [tela, temProjeto, dispatch]);
}
