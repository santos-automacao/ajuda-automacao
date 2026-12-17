# Visual novo: letra menor, fundo claro e barra de abas — projeto

Data: 11/12/2026 · Situação: aprovado pelo dono (11/12/2026)

## Por que

- O dono, usando no celular, **precisa rolar a tela o tempo todo**: a letra e os espaços estão grandes demais (títulos de 26 px, texto de 18 px, quase tudo em negrito 800).
- O visual "vidro" (fundo pastel lilás/rosa, cartões transparentes) parece **genérico**.
- O dono gostou do visual de um app de serviços de elétrica (GetNinjas, vídeo de 10/12/2026): fundo cinza bem claro, cartões brancos, **uma cor forte só (azul)**, letra pequena e leve, **barra de abas flutuante embaixo** para chegar aos orçamentos a qualquer hora.
- Público continua o mesmo: eletricistas que já têm conta, inclusive os mais velhos, com pouca prática no celular.

## Metas

- Caber mais em cada tela do celular (390 px): menos rolagem, sem perder a leitura.
- Visual limpo e "de app profissional", parecido em estilo com o app do vídeo.
- Barra de abas embaixo nas telas principais: **Início · Meus orçamentos · Minha conta**.
- Movimento pequeno e com motivo (resposta ao toque, mostrar o que mudou), seguindo as regras de motion do Emil Kowalski (repositório `emilkowalski/skills`, skills `animate-expo`, `emil-design-eng`, `mobile-native`).
- Funciona igual no celular (Expo Go / app) e no site (Vercel), de 390 px a 1366 px.

## Fora deste trabalho

- Página de apresentação pública (ideia anotada no CLAUDE.md, 10/12/2026).
- Mudar regras elétricas, catálogo, login, nuvem ou o conteúdo das perguntas.
- O **PDF da proposta** (tem estilo próprio em `src/logica/proposta.ts`; não usa `src/tema.ts`).
- Tema escuro.

## O que não pode acontecer

- Parecer produto do GetNinjas: nada de logotipo, mascote, nomes ("Moedas", "ninja") ou a dupla exata azul #004ED3 + amarelo do perfil deles.
- Botão principal menor que 60 px de altura, ou qualquer área de toque menor que 44 px.
- Texto menor que 13 px (exceto o nome embaixo do ícone da aba: 12 px).
- Movimento que faça o eletricista esperar: nada passa de 300 ms, nada anima ao digitar, nada some ou pula de lugar sem motivo.
- Quebrar o que já funciona: salvar a cada toque, sem internet, login obrigatório, administrador.

## Caminhos considerados

1. **Abas de verdade no Expo Router + barra desenhada por nós (escolhido pelo dono).** Início, Meus orçamentos e Minha conta num grupo de abas; os passos do orçamento numa pilha fora das abas (a barra some sozinha). Base nova (tema, fonte, componentes) espalha para todas as telas; depois acabamento tela a tela; movimento por último.
2. Barra "de mentira" dentro do componente `Tela`, sem mexer nas rotas. Descartado: cada toque numa aba recarrega a tela, não dá para animar a troca e o "voltar" do Android/navegador fica confuso.
3. Abas nativas do sistema (NativeTabs). Descartado: visual do iOS/Android, não a pílula flutuante do vídeo; no site fica diferente do celular.

## Decisões do dono (11/12/2026)

- Letra menor e menos espaço para rolar menos. Muda a regra "letras grandes" do CLAUDE.md; os **botões continuam grandes**.
- Seguir o estilo do app do vídeo: fundo cinza claro, cartões brancos, letra leve, barra de abas embaixo. **O visual "vidro" (07/12/2026) sai.**
- A barra de abas **some dentro dos passos do orçamento**; lá fica a barra com Voltar e Continuar (como hoje).
- Caminho 1 (acima).

## Como fica

### Base visual (`src/tema.ts`)

Cores (proposta do Claude; tom próprio, não o do app do vídeo):

| Nome | Valor | Uso |
|---|---|---|
| fundo | `#F3F4F7` | fundo de todas as telas (cinza bem claro, igual ao vídeo) |
| cartao | `#FFFFFF` | cartões, barra de abas, cabeçalho |
| texto | `#1B1F29` | texto principal |
| textoSuave | `#5F6675` | detalhes, rótulos, ícones de linha |
| borda | `#E4E7EC` | contorno de campos, divisórias |
| primaria | `#1565D8` | botão principal, aba ativa, sublinhado, itens escolhidos (já é a cor da tela de abertura em `app.json`) |
| primariaPressionada | `#0F4FB0` | botão principal apertado |
| primariaClara | `#E8F0FC` | fundo de selo/aba ativa/bloco escolhido |
| destaque | `#F2B700` | raio da marca e destaques pequenos (como o amarelo das moedas no vídeo) |
| atenção / sucesso / info | mantêm os tons atuais, sem transparência | avisos |

Sombra dos cartões: bem leve (`0 1px 3px rgba(16, 24, 40, 0.06)`), cantos de 16 px. Sem gradiente, sem transparência.

Fonte: **Source Sans 3** (Google Fonts, licença OFL), carregada com `useFonts` no formato de família com pesos (SDK 58: `fontDefinitions` com 400, 600 e 700), para `fontWeight` escolher o arquivo certo no celular e no site. Pacote `@expo-google-fonts/source-sans-3` via `npx expo install`. Enquanto carrega, a tela de abertura continua aparecendo (`expo-splash-screen`). Se o dono não gostar ao ver, a troca é só neste ponto.

Tamanhos (proposta do Claude, baseada no vídeo):

| Uso | Tamanho / peso |
|---|---|
| Título da tela (cabeçalho) | 18 / 700, centralizado (como "Meus Pedidos") |
| Pergunta do passo (título grande do conteúdo) | 22 / 700, espaçamento -0,2 |
| Título de cartão | 17 / 600 |
| Texto | 15 / 400, entrelinha 21 |
| Detalhe, rótulo de campo | 13 / 400–600 |
| Botão | 16 / 700 |
| Nome na aba | 12 / 600 |
| Números que mudam (contador, valores) | `fontVariant: ['tabular-nums']` |

Espaços: 16 nas laterais, 12 entre cartões, 16 de folga dentro do cartão.

### Navegação (rotas)

```
src/app/_layout.tsx          Stack raiz (proteções de login como hoje)
src/app/(abas)/_layout.tsx   abas com a barra desenhada por nós
src/app/(abas)/index.tsx     Início            → endereço "/"
src/app/(abas)/orcamentos.tsx Meus orçamentos  → "/orcamentos"
src/app/(abas)/conta.tsx     Minha conta (nova) → "/conta"
src/app/projeto/...          passos, proposta e guia (fora das abas, sem barra)
src/app/admin.tsx, entrar.tsx, nova-senha.tsx   fora das abas
```

Os endereços de hoje (`/`, `/orcamentos`, `/projeto/...`) não mudam, porque o nome de grupo entre parênteses não entra no endereço. O builder verifica na documentação do SDK 58 qual API desenha a barra própria: `expo-router/ui` (`Tabs`, `TabList`, `TabTrigger`, `TabSlot`, marcada como experimental) ou o `Tabs` de JavaScript com barra substituída. Escolher a que funcionar no site e no celular com menos código; registrar a escolha no plano.

### Barra de abas

- Pílula branca flutuante, 12 px acima do fim da tela (mais a margem segura do celular), sombra leve, 3 abas iguais.
- Cada aba: ícone de traço fino (24 px) em cima, nome embaixo (12 px). Aba ativa: ícone e nome na cor primária, com um fundo `primariaClara` arredondado atrás (como no vídeo).
- Área de toque de cada aba: no mínimo 56 px de altura.
- No notebook (≥ 900 px): a mesma pílula, centralizada e com largura máxima de 480 px.
- O conteúdo das telas com abas ganha espaço embaixo para não ficar escondido atrás da barra.

### Cabeçalho

- Telas com abas: faixa branca com o título centralizado (Início mostra o raio + "Ajuda Automação" à esquerda).
- Passos do orçamento: botão **✕** à esquerda (volta para o Início; o projeto já está salvo, então não pergunta nada), "Passo 2 de 6" e a barra de progresso fina embaixo, na cor primária.
- Proposta e Guia de instalação (decisão do Claude): o mesmo **✕** à esquerda, com o nome da tela no lugar de "Passo X de 6" e sem barra de progresso.
- Administração (decisão do Claude): seta **‹** à esquerda, que volta para Minha conta.
- Entrar e Nova senha: só a marca (raio + nome), sem botão.
- O que o **✕** faz: fecha toda a pilha do orçamento e mostra o Início (aba). No site, o "voltar" do navegador depois disso não deve reabrir um passo no meio. O builder escolhe a função do Expo Router que garante isso (ex.: `dismissTo`) e testa no navegador.

### Letra do sistema maior (decisão do Claude)

Muitos eletricistas mais velhos aumentam a letra no celular. O app **segue o ajuste do sistema até 1,3 vez** (`maxFontSizeMultiplier` de 1,3 no texto padrão) e nada tem altura fixa que corte texto: barra de abas, blocos e botões crescem com a letra. Testar com a letra do sistema no máximo. A meta "Entrar cabe sem rolar" vale para a letra normal.

### Telas

- **Entrar:** tira o cartão da casinha que repete o nome. Marca pequena no alto (raio + nome), título, campos e botão. Tudo cabe sem rolar em 390 × 844.
- **Início:** o cartão grande do alto ("Automação da casa do seu cliente", desenho de 120 px) vira uma saudação compacta de duas linhas, sem o desenho grande (decisão do Claude: é o que mais faz rolar nessa tela). Depois, cartão "Continuar projeto anterior" (com o resumo) ou "Começar projeto novo" em destaque; "Como funciona" vira uma lista compacta com ícones. Saem daqui "Meus orçamentos", "Administração", e-mail e "Sair" (foram para as abas).
- **Meus orçamentos:** lista de cartões no estilo do vídeo: nome do cliente (17/600), "Nº 12" e data à direita (13), valor, linha com ícone. Tocou, abre o PDF (como hoje).
- **Minha conta (nova):** círculo com as iniciais + e-mail; linhas com ícone e seta: "Administração" (só admin), "Sair da conta" (com a confirmação que existe hoje); versão do app no pé.
- **Passos 1 a 6, Proposta, Guia:** mesma estrutura e mesmas regras de hoje (uma pergunta por tela, blocos de 2 colunas no celular e 3 no notebook, desenho em cima, nome embaixo, `[ − ] 2 [ + ]` no pé). Só mudam tamanhos, cores e cartões. Desenhos 3D dos cômodos/itens ficam (decisão do Claude: ajudam o eletricista mais velho), com tamanho de 48 px. Bloco escolhido: borda primária de 2 px e fundo `primariaClara`.
- **Administração:** só herda a base nova.

### Ícones

Ícones de traço fino desenhados em SVG (`react-native-svg`, que já está no projeto), num componente `Icone` em `src/componentes/`: início (casa), orçamentos (prancheta), conta (pessoa), fechar (✕), seta (›), endereço (pino), alerta (triângulo), telefone, sair. Traço de 1,75 px, cor `textoSuave` ou primária. Nada de biblioteca de ícones nova.

### Movimento

Base: Reanimated 4.7 (já instalado). Curva padrão de saída `Easing.bezier(0.23, 1, 0.32, 1)`; nunca `Easing.in`. Tudo respeita "reduzir movimento" do aparelho (`useReducedMotion` / `ReduceMotion.System`): sem deslocar nem mudar tamanho, só opacidade e cor. Durações e curvas ficam em `src/tema.ts` (`movimento`).

| O quê | Como | Por quê |
|---|---|---|
| Tocar em botão, opção, bloco, aba, − / + | encolhe para 0,97 ao encostar o dedo, 120 ms; volta ao soltar | resposta imediata ao toque |
| Trocar de aba | o fundo da aba ativa desliza até a aba nova, 250 ms | mostra para onde foi |
| − / + do contador | o número sobe/desce 6 px com fade, 150 ms; o bloco muda de cor em 150 ms quando sai do zero | mostra que contou |
| Avançar de passo | a barra de progresso enche (escala no eixo X), 300 ms | mostra o avanço |
| Aviso, mensagem de erro, confirmação ("Sair?") | entra com fade + 4 px de subida, 200 ms; sai em 150 ms | não aparecer "do nada" |
| Lista de "Meus orçamentos" ao abrir | cartões entram em sequência, 40 ms entre eles, só os 6 primeiros, só na primeira carga | mostra que a lista chegou |
| Vibração (só celular, `expo-haptics`) | leve no − / +, no Continuar e no "PDF pronto"; nunca ao rolar | confirma no dedo |
| Troca de tela | padrão da plataforma (sem animação própria) | o sistema já faz bem |

Descartados (com motivo): animação de entrada no Início (aberto a cada orçamento: cansa), número do total "rolando" nos valores (é dinheiro: tem que ser lido na hora), fundo animado ou parallax (enfeite), efeito de vidro/desfoque na barra (some com o visual novo).

## Regras do CLAUDE.md que mudam

- "Visual vidro…" → "Visual claro: fundo cinza `#F3F4F7`, cartões brancos, uma cor forte (azul `#1565D8`), letra Source Sans 3 em tamanho médio. Cores, medidas, fonte e movimento só em `src/tema.ts`."
- "Botões grandes (mínimo 60 px)" fica; letra dos botões passa a 16.
- Nova: "Barra de abas embaixo (Início, Meus orçamentos, Minha conta), escondida dentro dos passos."
- `docs/prototipo/` passa a ser referência antiga (visual vidro); avisar no `LEIAME.md`.
- Registrar a decisão em `docs/decisoes.md` (11/12/2026).

## Ordem e parada para o dono ver

1. Base: `tema.ts`, fonte, `Tela` (cabeçalhos), barra de abas, `Botao`, `Cartao`, `Contador`; aplicar no **Início** e em **Cômodos**.
2. **Parada:** o dono olha no navegador (390 e 1366 px) e aprova cores, fonte e tamanhos antes de espalhar. Se pedir ajuste, muda só no `tema.ts`.
3. Restante das telas (Entrar, Meus orçamentos, Minha conta, passos, Proposta, Guia, Administração).
4. Movimento e vibração.
5. Regras do CLAUDE.md, `docs/decisoes.md`, aviso no `docs/prototipo/LEIAME.md`, testes completos.

## Fica para o builder

- Qual API de abas usar (ver "Navegação").
- Nomes internos de componentes e a ordem exata dos arquivos.
- Ajustes finos de espaço tela a tela, dentro dos tamanhos da tabela.
- Corrigir o aviso de desenvolvimento `importantForAccessibility` nos SVG do site (`Tela.tsx`, `Ilustracao.web.tsx`).

## Como testar

- `npm run testes`, `npm run tipos`, `npm run lint`, `npm run exportar-web`.
- No navegador, em 390 × 844 e 1366 × 768: Entrar → Início → começar projeto → passos 1 a 6 → Proposta → Início → Meus orçamentos (abrir um PDF) → Minha conta → Sair. Conferir: a barra some nos passos e volta no Início; nada fica atrás da barra; Entrar cabe sem rolar.
- Com "reduzir movimento" ligado no sistema: nada desliza nem muda de tamanho.
- No celular com Expo Go: fonte carregada, vibração, barra acima da faixa de gestos do sistema.
- Trabalho numa branch nova (`visual-novo`), PR para a `main`; o dono testa e aprova antes de juntar.
