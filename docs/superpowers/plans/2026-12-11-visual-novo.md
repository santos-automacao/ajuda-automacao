# Visual novo — plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** trocar o visual "vidro" por um visual claro, com letra menor (Source Sans 3), cartões brancos, azul `#1565D8` e barra de abas flutuante (Início · Meus orçamentos · Minha conta), com movimento pequeno e com motivo.

**Architecture:** tudo o que é visual nasce em `src/tema.ts` (cores, fonte, tamanhos, movimento). Um componente `Texto` põe a fonte e o limite de letra do sistema em todo texto. O `Tela` ganha os cabeçalhos novos. Início, Meus orçamentos e Minha conta vão para o grupo `src/app/(abas)/`, com `Tabs` do Expo Router e a barra desenhada por nós (`tabBar`). Os passos continuam na pilha `projeto/`, fora das abas. O movimento vem por último, com Reanimated, num componente `Tocavel` (encolher ao tocar) e em poucos pontos marcados.

**Tech Stack:** Expo SDK 58 (Expo Router 58.0.32, `Tabs` de `expo-router/js-tabs` com a prop `tabBar`), React Native 0.88 + react-native-web, Reanimated 4.7, react-native-svg, `@expo-google-fonts/source-sans-3`, `expo-haptics`, testes `node --test`, fotos das telas com `playwright-core` usando o Edge instalado.

**Spec:** [docs/superpowers/specs/2026-12-11-visual-novo-design.md](../specs/2026-12-11-visual-novo-design.md)

## Global Constraints

- Cores, tamanhos, fonte e durações **só** em `src/tema.ts`; telas e componentes importam de lá.
- Botão principal e "Continuar": altura mínima **60 px**. Qualquer área de toque ≥ **44 px** (use `hitSlop` se o desenho for menor). Aba: ≥ **56 px**.
- Texto ≥ **13 px**; só o nome da aba pode ter **12 px**.
- Letra do sistema: `maxFontSizeMultiplier` **1,3** em todo `Texto` e `TextInput`; nada com altura fixa que corte texto (use `minHeight`).
- Movimento: nada passa de **300 ms**; curva de saída `Easing.bezier(0.23, 1, 0.32, 1)`; nunca `Easing.in`; só `transform` e `opacity` (exceto cor de fundo/borda); "reduzir movimento" do aparelho → sem deslocar nem mudar escala, só opacidade/cor.
- Nada de logotipo, mascote ou nomes do GetNinjas; o azul é o nosso `#1565D8`.
- Regras de tela que continuam: uma pergunta por tela; blocos 2 colunas no celular e 3 no notebook; desenho em cima, nome embaixo, `[ − ] 2 [ + ]` no pé; nada de digitar no levantamento; salva a cada toque; funciona sem internet.
- O PDF (`src/logica/proposta.ts`, `pdf*.ts`) **não muda**.
- Antes de usar API do Expo/Reanimated, ler a doc da versão (AGENTS.md): `https://docs.expo.dev/versions/v58.0.0/`. Instalar pacotes com `npx expo install`.
- Ao rodar `npx expo start`, o Expo pode reescrever `tsconfig.json`: desfazer com `git checkout tsconfig.json` antes de cada commit.
- Commits em português, terminando com `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Branch `visual-novo`.
- Textos novos para o eletricista (exatos): abas "Início", "Meus orçamentos", "Minha conta"; linhas "Administração" (detalhe "Cadastrar eletricistas"), "Sair da conta"; rodapé "Versão {version}" (de `expo-constants`).

## Review Focus

1. **Conteúdo escondido atrás da barra de abas**: o último cartão de "Meus orçamentos" com 10+ orçamentos e o último botão do Início precisam aparecer inteiros acima da barra (390 × 844 e 1366 × 768). → Task 4, passo de fotos.
2. **Texto comprido estourando a largura em 390 px**: e-mail longo em Minha conta, nome de cliente longo em Meus orçamentos, nome de cômodo/item com duas palavras grandes. Esperado: corta com "…" ou quebra linha, nunca empurra a tela para o lado (a foto de 10/12 em 390 px saiu cortada à direita: conferir se era o Edge ou a tela). → Tasks 1 e 6, passo de fotos com `scrollWidth`.
3. **"Voltar" do navegador depois do ✕ ou do botão "Início" da Proposta**: não pode reabrir um passo no meio. → Task 3, passo de teste no navegador.
4. **Fonte que não carrega** (sem internet na primeira visita, arquivo bloqueado): o app abre com a fonte do sistema, sem tela branca. → Task 1, foto com `.ttf` bloqueado.
5. **"Reduzir movimento" ligado**: nada desliza nem muda de escala; nada some (opacidade final sempre 1). → Task 8, foto com `reducedMotion: 'reduce'`.

---

### Task 1: Base — tema, fonte, `Texto` e fotos das telas

**Files:**
- Modify: `src/tema.ts` (reescrever)
- Create: `src/componentes/Texto.tsx`
- Modify: `src/app/_layout.tsx` (carregar a fonte)
- Create: `scripts/fotos-telas.mjs`
- Create: `scripts/testes/tema.test.mjs`
- Modify: `package.json` (script `fotos`), `.gitignore` (`fotos/`)

**Interfaces:**
- Produces (`src/tema.ts`):
  - `cores`: `fundo '#F3F4F7'`, `cartao '#FFFFFF'`, `texto '#1B1F29'`, `textoSuave '#5F6675'`, `borda '#E4E7EC'`, `primaria '#1565D8'`, `primariaPressionada '#0F4FB0'`, `primariaClara '#E8F0FC'`, `destaque '#F2B700'`, `desabilitado '#B8BEC9'`, `whatsapp '#15803D'`, e os de aviso/selo atuais (`atencao*`, `sucesso*`, `info*`, `selo*`) sem transparência. Remover `bordaVidro`, `blocoVazio`, `manchas`.
  - `fonte`: `{ tituloTela: 18, pergunta: 22, tituloCartao: 17, texto: 15, detalhe: 13, botao: 16, aba: 12 }`; `peso`: `{ normal: '400', medio: '600', forte: '700' }`; `FAMILIA = 'SourceSans3'`; `entrelinha.texto = 21`; `LIMITE_LETRA_SISTEMA = 1.3`.
  - `espaco = { lateral: 16, entreCartoes: 12, dentroCartao: 16 }`; `raio = { cartao: 16, botao: 30, campo: 12, aba: 999 }`; `sombra = { boxShadow: '0 1px 3px rgba(16, 24, 40, 0.06)' }`; `sombraBarra = { boxShadow: '0 4px 16px rgba(16, 24, 40, 0.10)' }`.
  - `TOQUE_MINIMO = 60`, `TOQUE_PEQUENO = 44`, `ALTURA_ABA = 56`, `LARGURA_MAXIMA = 880`, `LARGURA_BARRA_ABAS = 480`, `LARGURA_DUAS_COLUNAS = 900`.
  - `movimento = { toque: 120, rapido: 150, aviso: 200, aba: 250, progresso: 300, sequencia: 40, escalaToque: 0.97, curvaSaida: [0.23, 1, 0.32, 1] as const }`.
- Produces (`src/componentes/Texto.tsx`): `Texto(props: TextProps)` — `Text` com `fontFamily: FAMILIA`, cor `cores.texto`, `fontSize: fonte.texto` por padrão e `maxFontSizeMultiplier={LIMITE_LETRA_SISTEMA}`; o `style` de quem chama vence. Também `estiloEntrada` (objeto de estilo com `fontFamily` e `fontSize: 16` para `TextInput`; 16 evita o zoom do iPhone).
- Produces (`scripts/fotos-telas.mjs`): `node --env-file-if-exists=.env.local scripts/fotos-telas.mjs <rota...> [--largura 390|1366] [--sem-fonte] [--menos-movimento]` — abre o Edge (`playwright-core`, `channel: 'msedge'`) em `http://localhost:8081`, entra com `TESTE_EMAIL`/`TESTE_SENHA` se estiverem no ambiente, visita cada rota, salva `fotos/<largura>-<rota>.png` (página inteira) e imprime por rota `scrollWidth > innerWidth` (estouro lateral) e os erros do console.

- [ ] **Step 1: Teste do tema** — `scripts/testes/tema.test.mjs` importa `../../src/tema.ts` e confere: todo valor de `fonte` ≥ 13, exceto `aba` (= 12); `TOQUE_MINIMO === 60`; `TOQUE_PEQUENO >= 44`; `ALTURA_ABA >= 56`; todo valor numérico de `movimento` com nome de duração (`toque`, `rapido`, `aviso`, `aba`, `progresso`) ≤ 300; `cores.primaria === '#1565D8'`; `cores.fundo === '#F3F4F7'`; nenhuma cor de `cores` começa com `rgba(255, 255, 255,` (sem vidro).
- [ ] **Step 2:** `npm run testes` → o teste novo FALHA (o tema ainda é o antigo).
- [ ] **Step 3:** reescrever `src/tema.ts` com os valores acima. Ele **não** pode importar nada (o teste roda no Node).
- [ ] **Step 4:** `npm run testes` → PASSA. `npm run tipos` vai acusar telas usando nomes que saíram (`bordaVidro`, `manchas`…). Para esta task, trocar cada uso por um equivalente novo, só para compilar. O visual certo vem nas Tasks 2 a 7.
- [ ] **Step 5: Fonte.** `npx expo install @expo-google-fonts/source-sans-3 expo-haptics`. No `src/app/_layout.tsx`, carregar com `useFonts` no formato de família do SDK 58 (`[{ fontFamily: FAMILIA, fontDefinitions: [{ path, weight: 400 }, { path, weight: 600 }, { path, weight: 700 }] }]`; conferir na doc de fontes da v58 e nos nomes de arquivo do pacote). `SplashScreen.preventAutoHideAsync()` e esconder quando `carregada || erro`: **com erro, o app abre com a fonte do sistema**.
- [ ] **Step 6:** criar `Texto` e `estiloEntrada`; usar `estiloEntrada` nos `TextInput` de `Blocos.tsx`.
- [ ] **Step 7: Fotos.** `npx expo install playwright-core -- --save-dev`; criar `scripts/fotos-telas.mjs` e o script `"fotos"` no `package.json`. Credenciais só em `.env.local` (já ignorado pelo `.gitignore`); `fotos/` no `.gitignore`.
- [ ] **Step 8:** com `npx expo start --web --port 8081` rodando: `npm run fotos -- /entrar --largura 390` e `--largura 1366` → as fotos abrem; o relatório diz se há estouro lateral. Se houver em 390, anotar (Review Focus 2).
- [ ] **Step 9:** `npm run fotos -- /entrar --sem-fonte` (bloqueia `*.ttf`) → a foto mostra a tela com a fonte do sistema, não em branco.
- [ ] **Step 10:** `npm run testes`, `npm run tipos`, `npm run lint` passam. Commit: "Base do visual novo: tema, fonte Source Sans 3 e fotos das telas".

### Task 2: Ícones e componentes base

**Files:**
- Create: `src/componentes/Icone.tsx`
- Modify: `src/componentes/Botoes.tsx`, `src/componentes/Blocos.tsx`, `src/componentes/Contador.tsx`, `src/componentes/Ilustracao.web.tsx`

**Interfaces:**
- Consumes: `tema` e `Texto` (Task 1).
- Produces: `type NomeIcone = 'inicio' | 'orcamentos' | 'conta' | 'fechar' | 'voltar' | 'seta' | 'endereco' | 'alerta' | 'telefone' | 'sair' | 'pessoa' | 'admin'`; `Icone({ nome, tamanho = 24, cor = cores.textoSuave }: { nome: NomeIcone; tamanho?: number; cor?: string })`. Traço 1,75, sem preenchimento, `viewBox 0 0 24 24`, escondido da leitura de tela.
- `Botao`, `BotaoPequeno`, `BotaoOpcao`, `Cartao`, `TituloSecao`, `Aviso`, `Selo`, `CampoTexto`, `CampoValor`, `Contador`, `LinhaContador`, `Grade`, `GradeBlocos`: **mesmas props de hoje** (as telas não mudam por causa desta task), visual novo. Novo: `LinhaMenu({ icone, texto, detalhe?, onPress, perigo? }: { icone: NomeIcone; texto: string; detalhe?: string; onPress: () => void; perigo?: boolean })` — linha branca com ícone, texto, detalhe e seta `›`, `minHeight` 56 (usada em Minha conta).

- [ ] **Step 1:** `Icone.tsx` com os 12 desenhos. Nos SVG, trocar `importantForAccessibility` por `aria-hidden` no site (corrige o aviso "React does not recognize…" de 10/12), também em `Ilustracao.web.tsx`.
- [ ] **Step 2:** restilizar os componentes com o tema:
  - Botão primário: azul, texto 16/700 branco, `minHeight` 60, pílula. Secundário: branco com borda `cores.borda`. Link: azul, sem sublinhado, peso 600.
  - Cartão: branco, raio 16, `sombra`, sem borda.
  - Aviso: fundo sólido, borda de 1 px.
  - Campo: altura mínima 52, borda `cores.borda`, raio 12; botão "Mostrar" da senha com ícone em vez de emoji.
  - Bloco de contagem: desenho 48, nome 15/600; escolhido = borda 2 px `primaria` + fundo `primariaClara`.
  - Contador: botões redondos de 44; "+" azul; número 20/700 `tabular-nums`.
  - Todo `Text` → `Texto`.
- [ ] **Step 3:** `npm run tipos` e `npm run lint` passam; `npm run fotos -- / /projeto/comodos --largura 390` mostra os componentes novos sem estouro lateral.
- [ ] **Step 4:** Commit: "Componentes no visual novo e ícones de traço fino".

### Task 3: `Tela` com os cabeçalhos novos

**Files:**
- Modify: `src/componentes/Tela.tsx`, `src/logica/navegar.ts`
- Modify (só as props passadas ao `Tela`): `src/app/projeto/*.tsx`, `src/app/admin.tsx`

**Interfaces:**
- Produces (`TelaProps`), além das props atuais (`passo`, `titulo`, `subtitulo`, `topo`, `voltar`, `continuar`, `textoContinuar`, `podeContinuar`, `motivo`, `chaveRolagem`):
  - `cabecalho?: 'marca' | 'abas' | 'passo' | 'fechar' | 'voltar'` — padrão `'passo'` se `passo` vier, senão `'marca'`.
  - `tituloCabecalho?: string` — título centralizado 18/700 (`'abas'`, `'fechar'`, `'voltar'`).
  - `aoVoltarTopo?: () => void` — seta ‹ do `'voltar'` (Administração).
  - `comAbas?: boolean` — reserva embaixo `ALTURA_ABA + 12 + margem segura + 16` para a barra.
- Produces (`navegar.ts`): `sairDoProjeto(): void` — fecha a pilha `projeto` e mostra `/`; o ✕ (`'passo'` e `'fechar'`) chama ela.
- Cabeçalho: faixa branca. `'marca'` = raio + "Ajuda Automação" (Entrar, Nova senha). `'passo'` = ✕ à esquerda, "Passo 2 de 6" (13/600), barra de progresso fina azul embaixo. `'fechar'` = ✕ e `tituloCabecalho`. `'voltar'` = ‹ e `tituloCabecalho`. `'abas'` = `tituloCabecalho` centralizado (Início usa `'marca'` com `comAbas`). Botão ✕/‹: 44 × 44.
- Conteúdo: `titulo` 22/700 com espaçamento -0,2; `subtitulo` 15 `textoSuave`. Fundo `cores.fundo` liso (sai o `FundoVidro`). Barra de baixo (Voltar/Continuar): fundo branco com sombra para cima, Continuar azul com 60 de altura, Voltar secundário.

- [ ] **Step 1:** implementar `sairDoProjeto` com `router.dismissTo('/')` e os cabeçalhos no `Tela`.
- [ ] **Step 2:** passar `cabecalho` nas telas: passos 1 a 6 → padrão `'passo'`; `proposta.tsx` → `'fechar'` + `tituloCabecalho="Proposta"`; `instalacao.tsx` → `'fechar'` + `"Guia de instalação"`; `admin.tsx` → `'voltar'` + `"Administração"` + `aoVoltarTopo={() => voltarOu('/conta')}`.
- [ ] **Step 3: Teste no navegador (Review Focus 3).** Em 390 px: Início → começar projeto → Cômodos → Itens → ✕ → está no Início → "voltar" do navegador → **não** pode mostrar Itens nem Cômodos. Repetir pelo botão "Início" da Proposta (`router.replace('/')` hoje: trocar por `sairDoProjeto()` se o "voltar" reabrir a Proposta). Se `dismissTo` não resolver no site, usar `router.dismissAll()` + `router.replace('/')` e repetir o teste.
- [ ] **Step 4:** `npm run tipos`, `npm run lint` e as fotos de `/projeto/comodos`, `/projeto/proposta` e `/admin` (390) mostram os cabeçalhos certos. Commit: "Cabeçalhos novos e ✕ para sair do orçamento".

### Task 4: Abas — rotas, barra flutuante e Minha conta

**Files:**
- Move: `src/app/index.tsx` → `src/app/(abas)/index.tsx`; `src/app/orcamentos.tsx` → `src/app/(abas)/orcamentos.tsx` (com `git mv`)
- Create: `src/app/(abas)/_layout.tsx`, `src/app/(abas)/conta.tsx`, `src/componentes/BarraAbas.tsx`, `src/logica/conta.ts`, `scripts/testes/conta.test.mjs`
- Modify: `src/app/_layout.tsx`

**Interfaces:**
- Produces (`src/logica/conta.ts`, sem importar React Native):
  - `iniciais(email: string): string` — até 2 letras maiúsculas da parte antes do `@`, separando por `.`, `_`, `-` ou número.
  - `ABAS: readonly { rota: 'index' | 'orcamentos' | 'conta'; titulo: string; icone: 'inicio' | 'orcamentos' | 'conta' }[]` — nesta ordem: Início, Meus orçamentos, Minha conta.
- Produces (`BarraAbas`): `BarraAbas(props: BottomTabBarProps)` (tipo de `expo-router/js-tabs`). Pílula branca, `sombraBarra`, 12 px acima da margem segura de baixo; no notebook, centralizada, com largura máxima `LARGURA_BARRA_ABAS`. Cada aba tem `minHeight` `ALTURA_ABA`, ícone 24 e nome 12/600. Aba ativa: `primaria` com fundo `primariaClara` arredondado. `accessibilityRole="tab"` e `accessibilityState={{ selected }}`.
- `(abas)/_layout.tsx`: `<Tabs tabBar={(p) => <BarraAbas {...p} />} screenOptions={{ headerShown: false }}>` com as 3 rotas de `ABAS`.
- `_layout.tsx` raiz: no `Stack.Protected guard={logado}`, trocar `index`/`orcamentos` por `(abas)`; o resto fica igual.

- [ ] **Step 1: Teste** `conta.test.mjs`: `iniciais('gabriel.santos@x.com') === 'GS'`; `iniciais('joao@x.com') === 'JO'`; `iniciais('ze_carlos99@x.com') === 'ZC'`; `iniciais('') === '?'`; `ABAS.map(a => a.titulo)` igual a `['Início', 'Meus orçamentos', 'Minha conta']`.
- [ ] **Step 2:** `npm run testes` → FALHA. **Step 3:** implementar `conta.ts`. **Step 4:** `npm run testes` → PASSA.
- [ ] **Step 5:** mover as telas, criar o `_layout` das abas e a `BarraAbas`, ajustar o `_layout` raiz. Conferir que `/`, `/orcamentos` e `/conta` abrem pelos mesmos endereços.
- [ ] **Step 6: Minha conta** (`conta.tsx`, `cabecalho="abas"`, `tituloCabecalho="Minha conta"`, `comAbas`): cartão com círculo de iniciais (fundo `primariaClara`, letras `primaria`) e e-mail (`numberOfLines={1}`); `LinhaMenu` "Administração" (só se `papel === 'admin'`, vai para `/admin`); `LinhaMenu` "Sair da conta" (`perigo`), que abre o mesmo `Aviso` de confirmação que hoje está no Início; "Versão {version}" no pé.
- [ ] **Step 7:** no Início, apagar "Meus orçamentos", "Administração", "Conta: e-mail" e "Sair da conta" (foram para as abas). `Tela` do Início com `comAbas`. Meus orçamentos com `cabecalho="abas"`, `tituloCabecalho="Meus orçamentos"` e `comAbas`; tirar o "Voltar".
- [ ] **Step 8: Fotos (Review Focus 1 e 2).** Rodar `npm run fotos -- / /orcamentos /conta /projeto/comodos`, primeiro em 390 e depois em 1366. Conferir:
  - A barra aparece nas 3 primeiras rotas e **não** aparece em `/projeto/comodos`.
  - O último elemento de cada tela fica inteiro acima da barra.
  - Não há estouro lateral.
  - O e-mail longo corta com "…".
- [ ] **Step 9:** `npm run tipos`, `npm run lint`. Commit: "Barra de abas: Início, Meus orçamentos e Minha conta".

### Task 5: Início e Cômodos no visual novo — **parada para o dono**

**Files:**
- Modify: `src/app/(abas)/index.tsx`, `src/app/projeto/comodos.tsx`

- [ ] **Step 1: Início.**
  - O cartão de destaque vira uma saudação de duas linhas, sem o desenho de 120 px: "Automação da casa do seu cliente" (22/700) e "Planeje em 6 passos e envie a proposta em PDF." (15, `textoSuave`).
  - Cartão principal "Continuar projeto anterior" (com o resumo) ou o botão "Começar projeto novo".
  - "Como funciona" em lista compacta: ícones de 32 px e texto 15.
  - A confirmação de projeto novo continua igual.
- [ ] **Step 2: Cômodos:** só confere que a tela ficou certa com os componentes novos (grade de 2 colunas, blocos, barra Voltar/Continuar) e ajusta espaços.
- [ ] **Step 3:** fotos de `/` e `/projeto/comodos` em 390 e 1366, e `npm run testes`, `npm run tipos`, `npm run lint`. Commit: "Início e Cômodos no visual novo".
- [ ] **Step 4: PARAR.** Mostrar ao dono as 4 fotos e o endereço `http://localhost:8081`. Só seguir para a Task 6 depois que ele aprovar cores, fonte e tamanhos. Se ele pedir ajuste, mudar só no `src/tema.ts`, refazer as fotos e mostrar de novo.

### Task 6: Telas de conta e lista — Entrar, Nova senha, Meus orçamentos, Administração

**Files:**
- Modify: `src/app/entrar.tsx`, `src/app/nova-senha.tsx`, `src/app/(abas)/orcamentos.tsx`, `src/app/admin.tsx`

- [ ] **Step 1: Entrar.** Sai o cartão da casinha. `cabecalho="marca"`, título, campos, botão "Entrar", link "Esqueci a senha" e a nota. Em 390 × 844, **tudo cabe sem rolar** com a letra normal. Nova senha no mesmo padrão.
- [ ] **Step 2: Meus orçamentos.** Cada orçamento é um cartão tocável:
  - Linha 1: cliente (17/600, `numberOfLines={1}`); à direita, data (13, `textoSuave`).
  - Linha 2: "Nº 12" e valor (15/600, `tabular-nums`).
  - Selos atuais (ex.: na fila) com o `Selo` novo.
  - Avisos de "sem internet" e de PDF continuam.
- [ ] **Step 3: Administração** com os componentes novos (sem mudar o que faz).
- [ ] **Step 4:** fotos de `/entrar`, `/nova-senha` (se der para chegar), `/orcamentos` e `/admin` em 390 e 1366: sem estouro lateral, o cliente de nome longo corta com "…" e a Entrar cabe em 844 de altura. Rodar também `npm run tipos` e `npm run lint`. Commit: "Entrar, Meus orçamentos e Administração no visual novo".

### Task 7: Passos do orçamento, Proposta e Guia

**Files:**
- Modify: `src/app/projeto/imovel.tsx`, `itens.tsx`, `perguntas.tsx`, `lista.tsx`, `valores.tsx`, `proposta.tsx`, `instalacao.tsx`

- [ ] **Step 1:** trocar `Text` por `Texto` e os estilos locais pelos tamanhos do tema (pergunta 22, cartão 17/600, texto 15, detalhe 13, valores `tabular-nums`). Não mudar textos, ordem nem lógica. Desenhos 3D dos blocos em 48 px; nas linhas de informação, ícones de traço (`Icone`).
- [ ] **Step 2:** fazer o fluxo completo no navegador em 390 px: Imóvel → Cômodos → Itens → Perguntas → Lista → Valores → Proposta → Guia → ✕. Fotos de cada tela em 390 e 1366. Conferir:
  - Sem estouro lateral.
  - O Continuar é sempre visível.
  - Os campos de Valores não ficam atrás da barra quando o teclado abre (no site, rolar até o último campo e conferir).
- [ ] **Step 3:** `npm run testes`, `npm run tipos`, `npm run lint`. Commit: "Passos, Proposta e Guia no visual novo".

### Task 8: Movimento e vibração

**Files:**
- Create: `src/componentes/Tocavel.tsx`, `src/logica/vibrar.ts`, `src/logica/vibrar.web.ts`
- Modify: `Botoes.tsx`, `Contador.tsx`, `BarraAbas.tsx`, `Blocos.tsx` (`Aviso`), `Tela.tsx` (progresso), `(abas)/orcamentos.tsx`

**Interfaces:**
- Produces: `Tocavel(props: PressableProps & { style?: StyleProp<ViewStyle> })` — `Pressable` que encolhe para `movimento.escalaToque` ao encostar o dedo e volta ao soltar, em `movimento.toque` ms com `curvaSaida`. Com `useReducedMotion()`, não muda a escala. Mantém `pressRetentionOffset` padrão.
- Produces: `vibrar(tipo: 'toque' | 'avanco' | 'sucesso'): void` — no celular, `selectionAsync` / `impactAsync(Light)` / `notificationAsync(Success)`; no site (`vibrar.web.ts`), não faz nada. Nunca lança erro.

- [ ] **Step 1:** `Tocavel` em `Botao`, `BotaoOpcao`, `BotaoPequeno`, nos botões do `Contador`, nas abas e nos cartões de Meus orçamentos.
- [ ] **Step 2:** `vibrar`:
  - `'toque'` no − e no +.
  - `'avanco'` no Continuar.
  - `'sucesso'` quando o PDF fica pronto (Proposta).
  - Nunca vibrar ao rolar.
- [ ] **Step 3:** Barra de abas: o fundo da aba ativa desliza até a aba nova (`translateX`, `movimento.aba`, `withTiming` + `curvaSaida`); a cor do ícone muda em `movimento.rapido`.
- [ ] **Step 4:** Contador:
  - O número que muda entra 6 px acima ou abaixo (conforme o sentido) com fade, em `movimento.rapido`.
  - O bloco que sai do zero troca borda e fundo em `movimento.rapido` (transição de cor do Reanimated 4: `transitionProperty`).
- [ ] **Step 5:** Barra de progresso dos passos enche com `scaleX` (origem à esquerda) em `movimento.progresso`.
- [ ] **Step 6:** `Aviso` entra com `FadeInUp` (4 px) em `movimento.aviso` e sai com `FadeOut` em `movimento.rapido`. Os cartões de Meus orçamentos entram em sequência: atraso de `movimento.sequencia` × índice, só os 6 primeiros e só na primeira carga da tela.
- [ ] **Step 7: Reduzir movimento (Review Focus 5).**
  - Em todo `entering`/`withTiming` novo, usar `ReduceMotion.System`.
  - Rodar `npm run fotos -- / /orcamentos /projeto/comodos --menos-movimento` (Playwright `reducedMotion: 'reduce'`).
  - Conferir: tudo aparece com opacidade 1 e no lugar certo.
- [ ] **Step 8:** conferir no navegador que nada passa de 300 ms e que nada anima no Início ao abrir (fora a barra). `npm run testes`, `npm run tipos`, `npm run lint`. Commit: "Movimento: toque, abas, contador, progresso e avisos".

### Task 9: Documentação e verificação final

**Files:**
- Modify: `CLAUDE.md`, `docs/decisoes.md`, `docs/prototipo/LEIAME.md`

- [ ] **Step 1: `CLAUDE.md`, seção "Regras de tela".**
  - Trocar a linha do "vidro" por: "Visual claro: fundo cinza `#F3F4F7`, cartões brancos, uma cor forte (azul `#1565D8`), letra Source Sans 3 em tamanho médio. Cores, medidas, fonte e movimento só em `src/tema.ts`."
  - Acrescentar: "Barra de abas embaixo (Início, Meus orçamentos, Minha conta), escondida dentro dos passos."
  - Acrescentar: "Letra do sistema: acompanha até 1,3×."
  - Acrescentar: "Fotos das telas: `npm run fotos` (credenciais de teste em `.env.local`)."
  - Atualizar "Onde paramos".
- [ ] **Step 2: Outros documentos.**
  - `docs/decisoes.md`: registrar as decisões do dono de 11/12/2026 (lista da spec, seção "Decisões do dono").
  - `docs/prototipo/LEIAME.md`: avisar que é o visual antigo ("vidro"), substituído em 11/12/2026.
- [ ] **Step 3: Verificação final.**
  - Rodar `npm run testes`, `npm run tipos`, `npm run lint` e `npm run exportar-web`, todos sem erro.
  - Com `npm run fotos`, refazer o fluxo da spec ("Como testar") em 390 e 1366.
  - Conferir de novo os 5 itens do Review Focus.
- [ ] **Step 4:** Commit "Documentação do visual novo". Push da branch e PR `visual-novo` → `main`, com as fotos descritas e o pedido para o dono testar no celular com Expo Go:
  - fonte carregada;
  - vibração;
  - barra acima da faixa de gestos;
  - letra do sistema no máximo.
