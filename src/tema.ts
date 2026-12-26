// Cores, letras, medidas e movimento do app. Telas e componentes só usam o que está aqui.
// Visual claro (dez/2026): fundo cinza bem claro, cartões brancos, uma cor forte (azul),
// letra Source Sans 3 em tamanho médio. Ver docs/superpowers/specs/2026-12-11-visual-novo-design.md.
// Público: eletricistas, inclusive os mais velhos — letra legível, contraste alto e botões grandes.
// Este arquivo não importa nada: o teste (scripts/testes/tema.test.mjs) roda no Node.

export const cores = {
  fundo: '#F3F4F7',
  /** Cartões, barra de abas, cabeçalho, campos. */
  cartao: '#FFFFFF',
  texto: '#1B1F29',
  /** Detalhes, rótulos e ícones de linha. */
  textoSuave: '#5F6675',
  /** Contorno de campos e divisórias. */
  borda: '#E4E7EC',
  /** Contorno de botões pequenos e do − / +. */
  bordaControle: '#D5D9E0',
  divisoria: '#EEF0F3',
  /** Fundo de algo apertado e trilho do seletor de duas opções. */
  trilho: '#EEF0F3',
  campo: '#FFFFFF',
  primaria: '#1565D8',
  primariaPressionada: '#0F4FB0',
  /** Fundo do que está escolhido: bloco, aba ativa, selo. */
  primariaClara: '#E8F0FC',
  /** Raio da marca e destaques pequenos. */
  destaque: '#F2B700',
  /** Botão desligado: fundo claro e letra escura (contraste 5,7:1; dá para ler no sol). */
  desabilitadoFundo: '#E4E9EF',
  desabilitadoTexto: '#4F5B6B',
  /** Exemplo dentro do campo ("Ex.: Maria Silva"): contraste 4,7:1 no branco. */
  exemploCampo: '#687485',
  /** Ação que tira algo ("Sair da conta"). */
  perigo: '#B42318',
  /** Texto claro sobre o azul (detalhe do botão principal, total). */
  textoSobreEscuro: '#DCE7FA',
  sucesso: '#15803D',
  sucessoClaro: '#E7F7EC',
  sucessoTexto: '#166534',
  sucessoTextoForte: '#14532D',
  sucessoBorda: '#86D19B',
  sucessoFundoPasso: '#E7F7EC',
  whatsapp: '#15803D',
  atencaoTexto: '#6B4A00',
  atencaoFundo: '#FFF6DB',
  atencaoBorda: '#F2C94C',
  atencaoCorpo: '#5C4300',
  infoFundo: '#EEF3FD',
  infoBorda: '#C9D8F5',
  seloAtencaoFundo: '#FFF1CC',
  seloAtencaoTexto: '#7A5200',
  seloInfoFundo: '#E8F0FC',
  seloInfoTexto: '#0F4FB0',
};

/** Nome da família carregada em src/app/_layout.tsx (pesos 400, 600 e 700). */
export const FAMILIA = 'SourceSans3';

export const fonte = {
  /** Título centralizado no cabeçalho ("Meus orçamentos"). */
  tituloTela: 18,
  /** Pergunta do passo, título grande do conteúdo. */
  pergunta: 22,
  tituloCartao: 17,
  texto: 15,
  /** Detalhes e rótulos de campo. */
  detalhe: 13,
  botao: 16,
  /** Total grande do orçamento (Valores). */
  total: 28,
  /** Nome embaixo do ícone da aba (a única letra de 12). */
  aba: 12,
};

export const peso = { normal: '400', medio: '600', forte: '700' } as const;

export const entrelinha = { texto: 21, pergunta: 27 };

/** A letra acompanha o ajuste do celular até 1,3 vez (spec: letra do sistema maior). */
export const LIMITE_LETRA_SISTEMA = 1.3;

export const espaco = { lateral: 16, entreCartoes: 12, dentroCartao: 16 };

export const raio = { cartao: 16, botao: 30, campo: 12, aba: 999 };

export const sombra = { boxShadow: '0 1px 3px rgba(16, 24, 40, 0.06)' } as const;
/** Barra de abas flutuante e barra do Voltar/Continuar. */
export const sombraBarra = { boxShadow: '0 4px 16px rgba(16, 24, 40, 0.10)' } as const;
/** Barra fixa do Voltar/Continuar (sombra para cima). */
export const sombraRodape = { boxShadow: '0 -2px 12px rgba(16, 24, 40, 0.06)' } as const;

/** Altura mínima do botão principal (dedo grande, celular na mão). */
export const TOQUE_MINIMO = 60;
/** Menor área de toque de qualquer coisa (✕, −, +, "Mostrar"). */
export const TOQUE_PEQUENO = 44;
/** Altura mínima de cada aba da barra de baixo. */
export const ALTURA_ABA = 56;
/** Largura máxima do conteúdo no notebook. */
export const LARGURA_MAXIMA = 880;
/** Largura máxima da barra de abas no notebook. */
export const LARGURA_BARRA_ABAS = 480;
/** A partir desta largura, as listas usam duas colunas. */
export const LARGURA_DUAS_COLUNAS = 900;

/**
 * Movimento (regras do Emil Kowalski): curto, com motivo, nunca mais de 300 ms.
 * Durações em ms; curvaSaida = Easing.bezier(...curvaSaida).
 */
export const movimento = {
  toque: 120,
  rapido: 150,
  aviso: 200,
  aba: 250,
  progresso: 300,
  sequencia: 40,
  escalaToque: 0.97,
  curvaSaida: [0.23, 1, 0.32, 1] as const,
};
