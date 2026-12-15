// Minha conta e barra de abas. Sem React Native: o teste roda no Node.

/** Abas da barra de baixo, na ordem (rota = arquivo em src/app/(abas)/). */
export const ABAS = [
  { rota: 'index', titulo: 'Início', icone: 'inicio' },
  { rota: 'orcamentos', titulo: 'Meus orçamentos', icone: 'orcamentos' },
  { rota: 'conta', titulo: 'Minha conta', icone: 'conta' },
] as const;

/** Até duas letras do nome antes do @ ("gabriel.santos@..." → "GS", "joao@..." → "JO"). */
export function iniciais(email: string): string {
  const partes = email.split('@')[0].split(/[._\-\d]+/).filter(Boolean);
  if (!partes.length) return '?';
  const letras = partes.length > 1 ? partes[0][0] + partes[1][0] : partes[0].slice(0, 2);
  return letras.toUpperCase();
}
