// Navegador (notebook ou celular): abre a proposta numa janela nova e chama a impressão.
// Na janela de impressão, o eletricista escolhe "Salvar como PDF".
export async function salvarPdf(html: string): Promise<'ok' | 'bloqueado'> {
  const janela = window.open('', '_blank');
  if (!janela) return 'bloqueado';
  janela.document.open();
  janela.document.write(html);
  janela.document.close();
  janela.focus();
  setTimeout(() => janela.print(), 400);
  return 'ok';
}

/**
 * Abre um PDF cujo HTML ainda vai chegar (ex.: buscado no banco).
 * A janela abre JÁ no toque — se abrisse depois de esperar a internet, o navegador
 * bloquearia como pop-up — e recebe o conteúdo quando ele chegar.
 */
export async function abrirPdf(obterHtml: () => Promise<string | null>): Promise<'ok' | 'bloqueado' | 'sem-dados'> {
  const janela = window.open('', '_blank');
  if (!janela) return 'bloqueado';
  janela.document.write('<p style="font-family:Arial;font-size:20px;padding:24px">Abrindo a proposta...</p>');
  const html = await obterHtml().catch(() => null);
  if (!html) {
    janela.close();
    return 'sem-dados';
  }
  janela.document.open();
  janela.document.write(html);
  janela.document.close();
  janela.focus();
  setTimeout(() => janela.print(), 400);
  return 'ok';
}
