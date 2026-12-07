# Histórico de decisões

Registro das conversas de planejamento, para continuar o projeto em qualquer computador.

## 17/11/2026 — Ideia e primeiras decisões

- **Ideia:** um "Ajuda Eletricista" para automação residencial. O app pergunta os cômodos e o que o cliente quer automatizar, recomenda equipamentos nacionais e licenciados que funcionem num único app e ajuda na instalação. Começa com casa e comércio.
- **Inspiração:** app "Meu Ajudante" (orçamento para eletricista). O nosso deve ser maior que orçamento: projeto técnico + instalação.
- **Usuários:** o eletricista usa o app; o cliente vê a proposta (e, no futuro, o guia de uso).
- **Controle dos aparelhos (caminho A):** o app planeja e recomenda; o controle fica num app que já existe. Não vamos controlar aparelhos diretamente.
- **"Nacional":** o objetivo é garantir qualidade ao cliente. Isso vem da certificação (Anatel/INMETRO) e da garantia no Brasil. "Fabricado no Brasil" vira selo quando confirmado.
- **Itens:** iluminação, tomadas, cortinas, ar-condicionado e TV por infravermelho, portão, fechadura, câmeras (com IA para detectar pessoas), sensores, placas solares (fase 3).
- **Monetização:** grátis para o eletricista + links de afiliado + plano Pro depois.
  - Pesquisa: Meu Ajudante R$ 34,90/mês; Fechou R$ 39,90/mês; GetNinjas (venda de contatos) teve muitas reclamações; Portal.io começou grátis, ganhando nas compras, e depois cobrou de quem não comprava.
  - Conversão de grátis para pago em apps de pequenos negócios: 3% a 10%.
- **Concorrência:** não achamos app brasileiro que planeje automação por cômodo com várias marcas. O mais parecido é o planejador da Loxone (só uma marca).
- **Descoberta:** cada marca tem o próprio app (Intelbras = Izy Smart, Positivo = Positivo Casa Inteligente, motores de portão = apps próprios). O "app único" do cliente é a **Alexa ou o Google Home**.
- **Tecnologia:** o dono liberou qualquer linguagem. Escolhido **Expo (React Native) + Supabase, em TypeScript**. Motivo principal: o **EAS Update** atualiza o app instalado sem passar pela loja.
- **Fluxo até o PDF (6 passos):** imóvel → cômodos → itens por cômodo → perguntas da instalação → lista recomendada → valores e PDF. Guia de instalação depois.
  - Luz conta **teclas de interruptor**, não lâmpadas.
  - Perguntas só aparecem quando importam (ex.: "o ar já está instalado?" só se houver ar).
  - Disjuntor separado: ar novo, motor de portão novo, aparelho acima de 10 A; DR em área molhada/externa.
- **Catálogo:** planilha `catalogo/catalogo-casa.xlsx` com 22 produtos reais, todos "A verificar". Ilustrações em estilo "desenho" para imóveis, cômodos, itens e perguntas.

## 18/11/2026 — Protótipo

- **Sugestões de itens por cômodo:** deixar para depois. No protótipo, os itens começam em zero.
- **Regras elétricas (aba da planilha):** aprovadas pelo dono.
- **Mão de obra:** valores digitados no passo 6, lembrados no aparelho.
- **Protótipo:** sem banco de dados e sem login (assunto para depois, junto com o login). Foco em usabilidade no notebook e no celular.
- **Repositório:** público no GitHub (GRS2001/ajuda-automacao), com publicação automática no GitHub Pages para testar no celular pelo navegador.
- **Contexto para outro computador:** `CLAUDE.md` + este arquivo + `docs/escopo-mvp.md`. A memória local do Claude e a conversa não vão junto para outro notebook.
- **Hospedagem para os testes:** Vercel (conta do dono, já ligada ao GitHub) passa a ser o endereço principal: link mais curto, links diretos sem erro 404, endereço de teste por branch e Analytics. O GitHub Pages fica como reserva. Atenção: o plano grátis da Vercel é só para uso não comercial.
- **GitHub:** o dono quer trocar o usuário `GRS2001` por um nome mais profissional. Ao trocar, atualizar o `git remote` nos computadores e os links `grs2001.github.io` nos documentos.

## 23/11/2026 — Catálogo sempre atualizado, produto nacional e banco de dados

- **Skill `atualizar-catalogo`** (`.claude/skills/atualizar-catalogo/`): revisa o catálogo (Anatel, INMETRO, tensão, Alexa/Google, garantia, preço, fora de linha, novidades) e gera um relatório em `relatorios/`. Roda **todo mês** por tarefa agendada e abre um pull request; nada vai para a `main` sem o dono revisar.
- **Anatel:** desde 08/09/2026 a homologação é na Plataforma Certifica (o SCH antigo só consulta). As duas consultas públicas pediram login em nov/2026, então o nº Anatel vem do datasheet/manual oficial do fabricante. Ideia para depois: uma GitHub Action que baixa os dados abertos da Anatel todo mês.
- **Produto nacional:** "Fabricado no Brasil" **não é obrigatório**. Produto da China pode entrar, mas o app/relatório **sempre avisa quando existir opção nacional** para o mesmo tipo.
- **Critério de "Verificado":** nº Anatel em fonte oficial (ou módulo homologado incorporado) + à venda + INMETRO quando for tomada/plugue.
- **Decisões do relatório de teste:** fechadura Positivo → cadastrar os modelos atuais (Wi-Fi de embutir e Wi-Fi de sobrepor); Rossi → uma linha por tensão (127 V e 220 V); Intelbras → manter as duas linhas (EWS antiga e EIW nova) enquanto estiverem à venda.
- **Catálogo atualizado (37 produtos, 7 verificados):** IAC 110, iM5 S 4MP, EIW 1002, ECW 1001, ECW 1002, ELW 1001 e IGD 110. Entraram: Rossi 220 V, fechadura Positivo de sobrepor, EIW 1001–1004, tomadas ETW 1001 e ETW 1001+ (falta INMETRO), minicontroladores ECW, lâmpada ELW 1001, acionador de portão IGD 110, centrais Zigbee (Intelbras MCA 1002, NovaDigital HNZ-CB) e cortina motorizada Ekaza.
- **App da Intelbras:** a linha nova usa o **Mibo Smart** (antes Izy Smart).
- **Fotos dos produtos:** colunas novas na planilha (foto e fonte). Só foto oficial (fabricante ou API do programa de afiliados).
- **Banco de dados: Supabase** (PostgreSQL + login), conta criada pelo dono com o GitHub. Estrutura em `supabase/migrations/`: catálogo (leitura pública), perfis, valores de mão de obra, orçamentos (`projetos`, com o projeto inteiro em JSON para funcionar sem internet) e itens de cada orçamento. Cada eletricista só vê os próprios dados (RLS).
- **"Mais escolhidos pelos eletricistas":** sai da tabela `itens_projeto` pela visão `produtos_mais_escolhidos` (só contagens, sem dados de quem orçou). Começa a funcionar quando o app gravar os orçamentos no banco.

## 23/11/2026 (noite) — Banco de dados criado

- **Projeto Supabase `ajuda-automacao-sp`**, região **São Paulo (sa-east-1)**, plano grátis. O primeiro projeto (`ajuda-automacao`, nos EUA) ficou vazio e pode ser apagado no painel.
- **Catálogo com colunas de verdade:** uma tabela por aba da planilha (`imoveis`, `tipos_aparelho`, `itens`, `comodos`, `servicos`, `regras_eletricas`, `produtos`) + `verificacoes` (histórico da skill).
- **Mão de obra ganhou código:** coluna ID na aba (S01 a S19). As regras elétricas apontam para o serviço pelo código (`servico_id`).
- **Item "sensor":** o tipo padrão fica vazio no banco; o tipo vem do cômodo (`comodos.sensor_sugerido`).
- **Carga do catálogo:** `npm run dados` agora também gera `supabase/seed/catalogo.sql` (insere ou atualiza; pode rodar quantas vezes quiser). Catálogo carregado: 37 produtos, 7 verificados.
- **Avisos do Supabase aceitos de propósito:** `verificacoes` sem policy (só o administrador lê) e a função `produtos_mais_escolhidos()` com permissão de administrador (soma todos os orçamentos, mas só devolve números).

## 26/11/2026 — Catálogo vindo do banco

- **Por que:** preparar o plano Pro (no banco dá para liberar conteúdo só para assinantes; o que vai dentro do app qualquer um copia) e corrigir o catálogo sem publicar versão nova. O banco **não** deixa o catálogo mais seguro (ele é público de qualquer jeito) nem mais rápido; a segurança que importa é a de senhas e orçamentos, que já estão no banco com RLS.
- **Onde se edita (opção A, escolhida pelo dono):** a planilha continua sendo a fonte. Caminho: planilha → `npm run dados` → aplicar `supabase/seed/catalogo.sql` no banco → `npm run comparar-catalogo` (tem que dar "igual"). Trocar a fonte para o banco fica para quando houver tela de administrador.
- **No app:** abre na hora com a cópia guardada no aparelho (ou com o `catalogo.json` que vem dentro dele, o que for mais novo). Em segundo plano baixa do banco; a cópia nova só vale **na próxima abertura**, para a lista não mudar no meio do orçamento. Download incompleto é descartado.
- **Banco:** `imoveis` e `tipos_aparelho` ganharam `ordem`; `produtos.teclas` virou texto (aceita "Verificar" e "—"); tabela nova `catalogo_info` com a data do catálogo.
- **Chave do Supabase:** a chave **pública** (publishable) fica no arquivo `.env`, que vai para o GitHub; assim Vercel e GitHub Pages recebem sem configurar nada. A chave secreta nunca entra no projeto.
- **Backup (correção):** a planilha tem backup no GitHub a cada commit. O plano grátis do Supabase **não** tem backup automático restaurável: assinar o plano Pro do Supabase quando o app tiver assinantes.
- **Testes:** `npm run testes` (conversão banco → catálogo) e `npm run comparar-catalogo` (banco = planilha).
- **Produto nunca é apagado do banco (decisão do dono):** se sair da planilha, o registro fica inativo (`stareg = 'I'`, ver abaixo). Vale para as 7 tabelas.
- **Número do orçamento (dono deixou a escolha com o Claude):** sequência por eletricista (nº 1, 2, 3...), dada **pelo banco** quando o orçamento chega à nuvem. Assim celular e notebook nunca dão o mesmo número. Como o WhatsApp já precisa de internet, na hora de mandar a proposta o número quase sempre já existe; sem internet, o orçamento aparece como "nº a definir" e recebe o número na primeira conexão. Entra na etapa 3 (orçamentos na nuvem).
- **Histórico do catálogo (decisão do dono, 26/11/2026):** sem tabela de versões (guardaria cópia do que não mudou). Cada uma das 7 tabelas ganha `id` (um por registro) + código (P001...) + `stareg` (A = ativo, I = inativo). Mudou alguma coisa: o registro antigo vira I e entra um registro novo com id novo e o mesmo código. O orçamento guarda id + código. Detalhes aprovados:
  - A coluna se chama `codigo` nas 7 tabelas, com o código da planilha (P001, S01, R01, INT_TOUCH, sala...). O `id` é um número (1, 2, 3...) dado pelo banco.
  - Qualquer coluna que mudar gera registro novo. Carga sem mudança não grava nada. Nada é apagado.
  - Uma tabela aponta para a outra pelo **código** (ex.: regra → serviço "S05"), não pelo id. Por isso saíram as chaves estrangeiras entre as tabelas do catálogo; quem confere os códigos é o gerador do SQL.
  - A coluna Status da planilha (Verificado / A verificar / Inativo = fora de linha) continua igual. O `stareg` só diz se aquele registro é o atual.
  - O app baixa só os registros `A`. `itens_projeto` guarda `produto_id` (registro exato) + `produto_codigo`. O "mais escolhidos" soma pelo código.
  - Falta para a etapa 3: o app saber o id do registro de cada produto do orçamento.

## 07/12/2026 — Visual novo ("vidro") e desenhos novos

- **Protótipo de telas:** feito no Claude (canvas de design), sem mexer no código. O dono escolheu tudo pelo protótipo antes de programar.
- **Visual:** fundo claro em tons pastel (rosa, azul, lilás), cartões brancos meio transparentes ("vidro"), botão principal escuro e arredondado, botão secundário de vidro. O tema escuro com amarelo foi testado e descartado.
- **Desenhos:** os desenhos antigos pareciam "de criança". Os novos misturam dois estilos, escolhidos item por item:
  - **3D (Fluent Emoji 3D, Microsoft, licença MIT):** casa, apartamento, comércio, TV, Wi-Fi, assistente de voz, tensão.
  - **Emoji (Noto Emoji, Google, licença Apache 2.0):** sala, quarto, cozinha, banheiro, garagem, área externa, varanda, escritório, entrada, luz, tomada.
  - **Desenhados para o app, no mesmo estilo:** máquina de lavar (área de serviço), portão, cortina com janela e setas de fechar, ar-condicionado split, câmera de segurança (estilo emoji); fechadura digital de porta, sensor de presença, fio neutro (fase, neutro azul com "N", terra), quadro de disjuntores com DR, tomada de uso específico (TUE) 20 A no padrão brasileiro (estilo 3D).
  - Os desenhos 3D são imagens PNG dentro do SVG (o Fluent 3D não existe em vetor). Licenças em `design/ilustracoes/LICENCAS.md`.
  - Os emojis do WhatsApp não podem ser usados (são da Meta).
- **Cômodos e itens em blocos:** a regra "um só padrão de linha" mudou. Agora é um bloco com o desenho em cima, o nome embaixo e o − / + no pé, em 2 colunas no celular e 3 no notebook. Motivo: nomes longos ("Ar-condicionado", "Área de serviço") cabem sem quebrar e a tela fica parecida com os apps que o eletricista já usa.
- **Telas do app iguais ao protótipo:** cada tela segue o arquivo dela em `docs/prototipo/` (ver o `LEIAME.md` de lá). Mudanças em relação ao app anterior:
  - Cabeçalho fixo com a marca "⚡ Ajuda Automação" e "Passo X de 6"; a barra de baixo não tem mais fundo e os botões dizem só "Voltar" e "Continuar" (sem setas). No Imóvel não há "Voltar"; na Proposta o botão da direita é "Início"; no Guia só há "Voltar".
  - Itens (passo 3): os cômodos ficam acima do título; a dica da luz passou para o subtítulo; os blocos não mostram mais a pergunta de ajuda embaixo do nome; o número de itens de cada cômodo saiu da faixa de cômodos.
  - Perguntas (passo 4): faixa com o desenho de cada pergunta no alto (toque para ir direto a ela); título e ajuda dentro do cartão.
  - Equipamentos (passo 5): um cartão por linha, com o cômodo no rótulo pequeno; o selo "App:" saiu ("Verificado/Em verificação", "Fabricado no Brasil" e "Precisa de central" continuam).
  - Valores (passo 6): "Quem compra" virou seletor de duas metades; cada serviço tem desenho; total em cartão escuro.
  - Proposta: a prévia mostra só os equipamentos e o total (o PDF continua completo).
  - Guia: cada aparelho abre e fecha e cada passo é marcado com um toque (a marcação ainda não fica salva no aparelho). O aviso geral "Atenção nesta obra" saiu, como no protótipo; os cuidados de cada aparelho continuam.
  - A fonte Manrope do protótipo ainda não foi trocada (passo separado).
