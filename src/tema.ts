// Cores, tamanhos e medidas do app.
// Público: eletricistas, inclusive os mais velhos — letras grandes, alto contraste e botões grandes.
// Visual "vidro" (dez/2026): fundo claro em tons pastel, cartões brancos meio transparentes,
// botão principal escuro e arredondado. Ver docs/decisoes.md (07/12/2026).

export const cores = {
  /** Cor de fundo por baixo das manchas pastel (ver FundoVidro em Tela.tsx). */
  fundo: '#F4EEFB',
  /** Cartão de vidro: branco meio transparente sobre o fundo pastel. */
  cartao: 'rgba(255, 255, 255, 0.72)',
  /** Branco cheio: item escolhido, campos de digitar, folha do PDF. */
  cartaoSolido: '#FFFFFF',
  /** Borda clara dos cartões de vidro. */
  bordaVidro: '#FFFFFF',
  texto: '#1F1B2E',
  textoSuave: '#5E5975',
  /** Borda de campos e cartões que precisam de contorno visível. */
  borda: '#DDD5EA',
  primaria: '#1F1B2E',
  primariaPressionada: '#3A3452',
  /** Fundo do que está escolhido (cartão branco com borda escura). */
  primariaClara: '#FFFFFF',
  destaque: '#F2B700',
  sucesso: '#15803D',
  sucessoClaro: '#DDF5E4',
  whatsapp: '#15803D',
  atencaoTexto: '#6B4A00',
  atencaoFundo: 'rgba(255, 244, 214, 0.95)',
  atencaoBorda: '#F2B700',
  infoFundo: 'rgba(228, 233, 255, 0.85)',
  infoBorda: '#C7D0F5',
  desabilitado: '#B9B2CF',
};

/** Manchas de cor do fundo (rosa, azul e lilás). */
export const manchas = { rosa: '#F6D5F0', azul: '#CFE0FF', lilas: '#DCD3FF' };

export const fonte = {
  tituloGrande: 32,
  titulo: 26,
  subtitulo: 18,
  texto: 18,
  pequeno: 15,
  botao: 20,
};

export const espaco = { p: 8, m: 16, g: 24 };

export const raio = { cartao: 24, item: 22, botao: 30, campo: 16 };

/** Largura máxima do conteúdo no notebook. */
export const LARGURA_MAXIMA = 880;
/** A partir desta largura, as listas usam duas colunas. */
export const LARGURA_DUAS_COLUNAS = 900;
/** Altura mínima de qualquer botão (dedo grande, celular na mão). */
export const TOQUE_MINIMO = 60;

export const sombra = { boxShadow: '0 8px 24px rgba(90, 60, 150, 0.10)' } as const;
