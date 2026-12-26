# Ajuda Automação — contexto para o Claude

@AGENTS.md

Este arquivo é a memória do projeto. Ele vai junto no repositório para que qualquer computador (casa ou trabalho) continue de onde parou. Leia também [docs/decisoes.md](docs/decisoes.md) e [docs/escopo-mvp.md](docs/escopo-mvp.md).

## O projeto

App (celular + site) que ajuda o eletricista a planejar **automação residencial**:
levantamento por cômodo → recomendação de equipamentos homologados → análise elétrica (disjuntor, neutro, DR) → proposta em PDF pelo WhatsApp → guia de instalação.
A ideia veio do app "Meu Ajudante" (orçamento de elétrica), mas aqui o foco é o **projeto técnico**, não só o orçamento.

## Quem é o dono

- É **eletricista** e programador. Vem de C# ASP.NET MVC e está aprendendo TypeScript/React Native.
- Fale sempre em **português do Brasil**, de forma simples.
- Ao explicar TypeScript/React, compare com C#/ASP.NET quando ajudar.
- Em assuntos elétricos (NBR 5410, disjuntor, neutro, DR) ele tem experiência de campo: peça a validação dele em vez de afirmar regras como definitivas.
- **Público do app:** eletricistas, inclusive os mais velhos, com pouca prática no celular.

## Como trabalhamos

1. Conversar e decidir antes de programar. Registrar cada decisão em `docs/decisoes.md` (com data).
2. O escopo vivo fica em `docs/escopo-mvp.md`.
3. A planilha `catalogo/catalogo-casa.xlsx` é a fonte dos dados. `npm run dados` gera `src/dados/` (não editar `src/dados/` à mão) e `supabase/seed/catalogo.sql`. Depois: aplicar o `catalogo.sql` no Supabase e rodar `npm run comparar-catalogo` (tem que dar "igual"). O app lê o catálogo do banco.
4. Antes de dizer que terminou: `npm run testes`, `npm run tipos`, `npm run lint`, `npm run exportar-web` e testar o fluxo no navegador em tamanho de celular (390 px) e de notebook (1366 px).
5. Commits em português. `git push` na `main` publica o site na **Vercel** (endereço principal para os testadores) e no GitHub Pages (reserva).

## Como programar (o mínimo que resolve)

O melhor código é o que não precisou ser escrito. Antes de escrever, pare na primeira opção que resolver:

1. Isso precisa mesmo existir? Se não, diga e não faça.
2. O projeto já tem algo que faz isso (`src/`, `src/tema.ts`, `src/logica/`)? Reutilize.
3. O TypeScript, o React Native, o Expo ou o Supabase já faz? Use o que vem pronto.
4. Uma biblioteca já instalada faz? Use-a.
5. Só então escreva código novo, o mais curto que continue legível.

- Leia o código envolvido e quem o chama antes de alterar. Corrija a causa do bug, não só o sintoma.
- Altere o menor número de arquivos e linhas possível. Não refatore, renomeie ou reformate o que não foi pedido.
- Não crie camada, configuração ou parâmetro "para o futuro". Não adicione dependência nova sem perguntar.
- Em ajuste pequeno, vá direto, sem brainstorming nem plano formal. Decisão de produto continua sendo conversada antes.
- Nunca corte: validação de entrada, segurança, tratamento de erro que evita perda de dados, regras elétricas, regras de tela, os testes do item 4 de "Como trabalhamos" ou algo pedido explicitamente.
- No final, diga em poucas linhas o que mudou e o que ficou de fora.

## Regras de tela (não quebrar)

- Uma pergunta por tela. Botões grandes (mínimo 60 px), sempre com desenho e texto.
- Cômodos e itens em blocos: desenho em cima, nome embaixo e `[ − ] 2 [ + ]` no pé (2 colunas no celular, 3 no notebook).
- Visual claro: fundo cinza `#F3F4F7`, cartões brancos, uma cor forte (azul `#1565D8`), letra Source Sans 3 em tamanho médio. Cores, medidas, fonte e movimento só em `src/tema.ts`.
- Barra de abas embaixo (Início, Meus orçamentos, Minha conta), escondida dentro dos passos.
- Letra do sistema: acompanha até 1,3×.
- Movimento curto (até 300 ms) e parado com "reduzir movimento" do aparelho.
- Nada de digitar no levantamento; só no passo 6 (nomes, telefones, valores).
- Nos passos: barra fixa embaixo com "Voltar" e "Continuar" e ✕ no alto para voltar ao Início.
- Palavras de eletricista, não de informática ("teclas do interruptor", "fio neutro", "127 V (110)").
- Funciona sem internet; salva sozinho a cada toque.
- Fotos das telas: `npm run fotos` (credenciais de teste em `.env.local`).

## Onde paramos (07/12/2026)

- **Tudo na `main` e publicado:** login por e-mail e senha, "Meus orçamentos" na nuvem (nº por eletricista, PDF guardado), fila sem internet, tela "Administração" (só o admin cria contas), visual vidro, "Voltar" no Imóvel, telefone formatado ao digitar (PRs #3, #4 e #5).
- **Endereços:** Vercel (principal) https://ajuda-automacao.vercel.app · GitHub Pages (reserva) https://santos-automacao.github.io/ajuda-automacao/. O site pede login: só entra quem o administrador cadastrar.
- No banco já está tudo aplicado: migrações `20261129000000_orcamentos_na_nuvem.sql` e `20261129010000_administrador.sql`, Edge Function `admin-eletricistas` publicada, conta de administrador do dono criada.
- **Supabase pausa no plano grátis** depois de uns 7 dias sem uso (aconteceu em 07/12/2026; retomar no painel, botão "Retomar projeto", que a tradução do painel chama de "Projeto de currículo"). **Despertador** no GitHub Actions (`.github/workflows/despertador-supabase.yml`): segunda, quarta e sexta às 9h consulta o `ajuda-automacao-sp` (tabela `produtos`; segredos `PROJETO1_*` no GitHub). Testado em 07/12/2026. Se falhar, o GitHub manda e-mail. O outro projeto da organização (`volts-eletrica`) terá o despertador no repositório dele (decisão do dono, 07/12/2026), não aqui.
- O repositório continua **público** (decisão do dono, 07/12/2026): nada secreto no código, e a Vercel grátis e o GitHub Pages precisam disso. Passar para privado junto com o plano pago da Vercel, quando gerar receita. Repositório público tem tarefa agendada desligada após 60 dias sem commit (o GitHub avisa por e-mail; religar em Actions → "Enable workflow").
- **Falta (próxima sessão):**
  1. Painel do Supabase → Authentication → URL Configuration: `https://ajuda-automacao.vercel.app` em Site URL e Redirect URLs.
  2. Conferir no painel: "Allow new users to sign up" desligado e "Confirm email" desligado.
  3. O dono testar a tela Administração (cadastrar eletricista de teste → entrar como ele). Depois o Claude confere no banco e apaga o eletricista de teste.
- **11 a 17/12/2026: visual novo** (PR #7, já juntado na `main`) (letra menor Source Sans 3, fundo cinza, barra de abas, Minha conta, movimento e vibração). Decisões em `docs/decisoes.md`. Falta o dono testar no celular com Expo Go (fonte, vibração, barra acima da faixa de gestos, letra do sistema no máximo). A conta de teste ficou com alguns orçamentos "Teste Visual".
- Para continuar em outro computador: `git fetch origin` → `git checkout main` → `git pull` → `npm install`.

## Estado atual (18/11/2026)

- **Protótipo navegável pronto**, sem banco e sem login.
  - Vercel (principal, para mandar aos eletricistas): projeto `ajuda-automacao`, publica sozinho a cada push na `main`. Endereço: https://ajuda-automacao.vercel.app
  - GitHub Pages (reserva): https://santos-automacao.github.io/ajuda-automacao/ (o repositório agora é da organização `santos-automacao`).
- Fluxo: Início → Imóvel (só Casa) → Cômodos → Itens por cômodo → Perguntas da instalação → Lista recomendada → Valores → Proposta (PDF + WhatsApp) → Guia de instalação.
- Regras elétricas R01–R17 implementadas em `src/logica/recomendar.ts` (o dono aprovou as regras em 18/11/2026).
- **Sugestões de itens por cômodo: adiadas** (`USAR_SUGESTOES = false` em `src/estado/projeto.tsx`). Os itens começam em zero.
- Valores de mão de obra: o eletricista digita no passo 6 e o app lembra no aparelho.
- Testado no navegador (Edge) em celular e notebook. **Não testado ainda no celular com Expo Go** (desenhos via react-native-svg e PDF via expo-print).

## Próximos passos

1. Testar o protótipo com 3 a 5 eletricistas (de preferência os mais velhos) e anotar onde travam.
2. Verificar os produtos da planilha (número Anatel + manual) e cadastrar o que falta: tomada inteligente de embutir, motor de cortina, sensores de gás/vazamento/abertura/fumaça, central Zigbee.
3. Ajustar as telas conforme o teste.
4. Supabase: catálogo do banco (26/11/2026). Login por e-mail e senha + "Meus orçamentos" (29/11/2026, branch `login-e-orcamentos`). Falta: aplicar a migração `20261129000000_orcamentos_na_nuvem.sql`, configurar Site URL / Redirect URLs no painel do Supabase e testar com conta real. Depois: entrar com código por e-mail.
   - Itens 1, 2 e 3 esperam a avaliação das planilhas pelo professor de automação residencial.
   - **Só o administrador cria contas (decisão do dono, 29/11/2026):** tela "Administração" no app + Edge Function `admin-eletricistas`. No painel: Authentication → Sign In / Providers → "Allow new users to sign up" desligado. Conta criada pelo administrador já nasce confirmada; senha provisória trocada no primeiro acesso.
   - **Confirmação de e-mail: desligada por enquanto (decisão do dono, 29/11/2026).** No painel do Supabase: Authentication → Sign In / Providers → Email → "Confirm email" desligado.
   - **Tarefa futura: ligar a confirmação de e-mail.** Antes de ligar: (a) Site URL e Redirect URLs com o endereço da Vercel (Authentication → URL Configuration); (b) configurar um SMTP próprio (ex.: Resend), porque o e-mail do plano grátis tem limite baixo por hora; (c) testar criar conta → e-mail → link → entrar. O app já trata os dois casos (com e sem confirmação), não precisa mudar código.
5. Mostrar no app a "opção nacional" de cada tipo de aparelho e os "mais escolhidos pelos eletricistas".
6. Depois: link para o cliente aprovar, 3 pacotes, Apartamento e Comércio.
7. **Ideia (10/12/2026): página de apresentação pública** para o eletricista que ainda não conhece o app (hoje quem abre o site cai direto no "Entrar" e não vê nada sem conta). Mostraria o que o app faz e como pedir uma conta ao administrador. Ainda não decidido; conversar antes de fazer.

## Tecnologia

- **Expo SDK 58** (React Native 0.88, React 19.3, Expo Router, TypeScript). Telas em `src/app/`.
- Web: `web.output = "single"`.
  - Vercel: configurada em `vercel.json` (site na raiz, todo endereço abre o `index.html`). Plano Hobby é só para uso não comercial — trocar de plano quando o app gerar receita.
  - GitHub Pages: o endereço-base vem da variável `BASE_URL` (ver `app.config.ts` e `.github/workflows/pages.yml`).
- Armazenamento local: `@react-native-async-storage/async-storage` (projeto em andamento, sessão do login, fila de orçamentos sem internet).
- Login: Supabase Auth (`src/estado/sessao.tsx`); telas `entrar`, `nova-senha`, `admin`; proteção com `Stack.Protected` em `src/app/_layout.tsx`. Papel do usuário em `perfis.papel` (eletricista/admin). Edge Function `supabase/functions/admin-eletricistas` (cria conta e senha provisória; usa a chave secreta, que nunca vai no app). Orçamentos na nuvem: `src/logica/nuvem.ts` (fila + funções `salvar_orcamento`/`salvar_perfil` do banco); lista em `src/app/orcamentos.tsx`.
- Visual (11/12/2026): letra Source Sans 3 carregada em `src/app/_layout.tsx`; abas em `src/app/(abas)/` com `src/componentes/BarraAbas.tsx`; toque que encolhe em `Tocavel.tsx` (Reanimated); vibração em `src/logica/vibrar.ts` (expo-haptics).
- PDF: no navegador abre a janela de impressão (`src/logica/pdf.web.ts`); no celular usa expo-print + expo-sharing (`src/logica/pdf.ts`).
- Desenhos (07/12/2026): mistura de Fluent Emoji 3D (MIT), Noto Emoji (Apache 2.0) e desenhos próprios no mesmo estilo; licenças em `design/ilustracoes/LICENCAS.md`. SVG em `design/ilustracoes/svg/`, convertidos em `src/dados/ilustracoes.ts`. No navegador viram imagem (`Ilustracao.web.tsx`); no celular, react-native-svg (`Ilustracao.tsx`).
- Planilha lida com `read-excel-file` (o exceljs falha com planilhas que têm imagens). Para gravar na planilha, editar o XML da aba: openpyxl/exceljs apagam os desenhos.
- Banco: **Supabase** (PostgreSQL + Auth), projeto `ajuda-automacao-sp` (ref `wobnvnsmzwwcwmdrntkp`, região São Paulo). Estrutura em `supabase/migrations/`; carga do catálogo em `supabase/seed/catalogo.sql` (gerada por `npm run dados`).
- Catálogo: skill `atualizar-catalogo` (`.claude/skills/`), revisão mensal por tarefa agendada, relatórios em `relatorios/`.

## Decisões de produto (resumo — detalhes em docs/decisoes.md)

- O app **planeja e recomenda**; o controle da casa fica na **Alexa ou Google Home** (cada marca tem app próprio).
- Qualidade: homologação Anatel obrigatória, INMETRO quando aplicável, marca com garantia no Brasil. "Fabricado no Brasil" não é obrigatório, mas sempre avisar quando houver opção nacional; o selo só quando confirmado.
- Monetização: grátis para o eletricista → links de afiliado → plano Pro depois. A comissão **nunca** muda a ordem da recomendação.
- Fases: 1) Casa com luz, tomada, cortina, ar/TV (infravermelho), portão, fechadura, câmera, sensor · 2) apartamento, comércio, pacotes, aprovação online · 3) solar, pós-venda, parcerias.
