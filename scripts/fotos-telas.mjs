// Fotos das telas no Edge do computador, em tamanho de celular (390 × 844) e de notebook (1366 × 768).
// Uso (com `npm run web` rodando):
//   npm run fotos -- / /orcamentos /conta [--largura 390] [--novo-projeto] [--sem-fonte] [--menos-movimento]
// Entra com TESTE_EMAIL e TESTE_SENHA do arquivo .env.local (nunca vai para o GitHub).
// Salva em fotos/<largura>-<tela>.png (topo) e fotos/<largura>-<tela>-fim.png (rolada até o fim)
// e avisa se alguma coisa passa da largura da tela (estouro lateral) ou se o console deu erro.
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';

const BASE = process.env.FOTOS_URL ?? 'http://localhost:8081';
const ALTURA = { 390: 844, 1366: 768 };

const args = process.argv.slice(2);
const flag = (nome) => args.includes(nome);
const iLargura = args.indexOf('--largura');
const larguras = iLargura >= 0 ? [Number(args[iLargura + 1])] : [390, 1366];
const rotas = args.filter((a, i) => a.startsWith('/') && (iLargura < 0 || i !== iLargura + 1));
if (!rotas.length) {
  console.log('Diga as telas. Ex.: npm run fotos -- / /orcamentos');
  process.exit(1);
}

mkdirSync('fotos', { recursive: true });
const nomeArquivo = (rota) => (rota === '/' ? 'inicio' : rota.slice(1).replace(/[/?=&]/g, '_'));
const esperar = (page, ms = 1200) => page.waitForTimeout(ms);

async function entrar(page) {
  if (!process.env.TESTE_EMAIL || !process.env.TESTE_SENHA) {
    console.log('Sem TESTE_EMAIL/TESTE_SENHA no .env.local: só a tela de entrar vai aparecer.');
    return;
  }
  await page.goto(`${BASE}/entrar`);
  await page.getByLabel('E-mail').fill(process.env.TESTE_EMAIL);
  await page.getByLabel('Senha', { exact: true }).fill(process.env.TESTE_SENHA);
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await page.getByText('Entrar na sua conta').waitFor({ state: 'detached', timeout: 20000 });
  await esperar(page);
}

/** Começa um projeto novo (Casa) e conta 1 sala, para as telas do orçamento abrirem. */
async function novoProjeto(page) {
  await page.goto(`${BASE}/`);
  await esperar(page);
  const continuar = page.getByRole('button', { name: /^Começar projeto novo/ }).first();
  await continuar.click();
  const sim = page.getByRole('button', { name: 'Sim, começar novo' });
  if (await sim.isVisible().catch(() => false)) await sim.click();
  await esperar(page);
  await page.getByText('Casa', { exact: true }).first().click();
  await esperar(page);
  if (!page.url().includes('comodos')) await page.goto(`${BASE}/projeto/comodos`);
  await esperar(page);
  await page.getByRole('button', { name: /^Aumentar / }).first().click();
  await esperar(page, 500);
}

/** Elementos visíveis que passam da largura da janela (texto que empurra a tela para o lado). */
function estouros(page) {
  return page.evaluate(() => {
    const largura = window.innerWidth;
    const fora = [];
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (r.width && r.height && r.right > largura + 1 && getComputedStyle(el).visibility !== 'hidden') {
        fora.push(`${el.tagName.toLowerCase()} "${(el.textContent ?? '').trim().slice(0, 40)}" (até ${Math.round(r.right)} px)`);
      }
    }
    return fora.slice(0, 5);
  });
}

/**
 * Rola até o fim com a roda do mouse, como uma pessoa (o scrollTo direto na div do
 * ScrollView não move a tela no react-native-web). Devolve se havia o que rolar.
 */
async function rolarAteOFim(page) {
  const temRolagem = await page.evaluate(() =>
    [...document.querySelectorAll('div')].some(
      (el) => el.scrollHeight > el.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(el).overflowY),
    ),
  );
  if (temRolagem) {
    const { width, height } = page.viewportSize();
    await page.mouse.move(width / 2, height / 2);
    await page.mouse.wheel(0, 20000);
  }
  return temRolagem;
}

const navegador = await chromium.launch({ channel: 'msedge' });
let problemas = 0;
for (const largura of larguras) {
  const contexto = await navegador.newContext({
    viewport: { width: largura, height: ALTURA[largura] ?? 844 },
    reducedMotion: flag('--menos-movimento') ? 'reduce' : 'no-preference',
  });
  if (flag('--sem-fonte')) await contexto.route(/\.ttf(\?|$)/, (r) => r.abort());
  const page = await contexto.newPage();
  const erros = [];
  page.on('console', (m) => m.type() === 'error' && erros.push(m.text().slice(0, 160)));
  page.on('pageerror', (e) => erros.push(String(e).slice(0, 160)));

  // A tela de entrar só aparece sem conta: tira a foto dela antes de entrar.
  const antes = rotas.filter((r) => r === '/entrar');
  for (const rota of antes) await fotografar(page, largura, rota);
  if (rotas.some((r) => r !== '/entrar')) {
    await entrar(page);
    if (flag('--novo-projeto')) await novoProjeto(page);
  }
  for (const rota of rotas.filter((r) => r !== '/entrar')) await fotografar(page, largura, rota);

  if (erros.length) {
    problemas++;
    console.log(`  ⚠ console (${largura}):`, [...new Set(erros)].slice(0, 5));
  }
  await contexto.close();
}
await navegador.close();
process.exit(problemas ? 1 : 0);

async function fotografar(page, largura, rota) {
  await page.goto(`${BASE}${rota}`);
  await esperar(page, 1800);
  const nome = `fotos/${largura}-${nomeArquivo(rota)}`;
  await page.screenshot({ path: `${nome}.png` });
  const fora = await estouros(page);
  if (await rolarAteOFim(page)) {
    await esperar(page, 400);
    await page.screenshot({ path: `${nome}-fim.png` });
  }
  console.log(`${nome}.png  (${new URL(page.url()).pathname})${fora.length ? '  ⚠ estouro lateral: ' + fora.join(' | ') : ''}`);
  if (fora.length) problemas++;
}
