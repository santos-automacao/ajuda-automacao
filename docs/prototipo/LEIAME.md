# Protótipo das telas (visual "vidro") — referência para o código

> **Visual antigo.** Em 11/12/2026 o visual "vidro" foi substituído pelo visual novo
> (fundo cinza, cartões brancos, letra Source Sans 3 e barra de abas). Veja
> `docs/decisoes.md` e `docs/superpowers/specs/2026-12-11-visual-novo-design.md`.
> Estas telas ficam só como registro; a referência agora é o próprio app (`npm run fotos`).

Estas são as telas do protótipo aprovado em 07/12/2026, feito no claude.ai.
Servem só de **referência visual**: não são código do app e não devem ser copiadas
para `src/`. O app é React Native; aqui é HTML com estilos na linha (`style="..."`).

## Como ler

- Cada arquivo é uma tela de celular de 390 × 844 px, na ordem do fluxo:
  `0-inicio`, `1-imovel`, `2-comodos`, `3-itens`, `4-perguntas`, `5-equipamentos`,
  `6-valores`, `7-proposta`, `8-guia-instalacao`.
- O visual está nos atributos `style="..."` (tamanhos em px, cores, bordas, sombras).
- Trechos como `{{lista}}`, `<sc-for>` e `<sc-if>` são repetições e condições do
  protótipo; os dados de exemplo ficam no `<script>` no fim de cada arquivo.
- `desenho:q_tensao` (e parecidos) = o desenho do app com esse nome em
  `src/dados/ilustracoes.ts` (use o componente `Ilustracao`).
- Os arquivos não abrem sozinhos no navegador (precisam do editor do protótipo).

## Correspondência com o app (src/tema.ts)

| No protótipo | No app |
|---|---|
| `#1F1B2E` | `cores.primaria` / `cores.texto` |
| `#5E5975` | `cores.textoSuave` |
| `rgba(255,255,255,0.72)` + borda `#FFFFFF` | `cores.cartao` + `cores.bordaVidro` |
| `#FFFFFF` (cheio) | `cores.cartaoSolido` |
| `0 8px 24px rgba(90,60,150,0.10)` | `sombra` |
| `border-radius` 24 / 22 / 30 / 16 | `raio.cartao` / `raio.item` / `raio.botao` / `raio.campo` |
| `#F2B700` | `cores.destaque` |
| `#15803D` | `cores.sucesso` / `cores.whatsapp` |
| amarelo claro + borda `#F2B700` | `Aviso nivel="atencao"` |

Fonte do protótipo: Manrope. O app ainda usa a fonte do sistema (trocar é um passo separado).
Valores, nomes e produtos das telas são exemplos.
