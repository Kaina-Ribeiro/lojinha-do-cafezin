# Auditoria de espaçamento e bugs · 2026-12-10

Pedido do Gabriel: "Notei q seus paddings são meio ruins, as letras encostam nas bordas". Ele não disse a tela.
Base: `release/v0.1` em `70e2e3c`.

**Resumo**

- 👉 Em 375 e 1440 px as telas já batem com o protótipo (pranchetas e `prototipo/painel`): ali não mexi.
- ❌ O aperto aparece **abaixo de 375 px** (celulares Android de 320 e 360 px), onde o protótipo não desenha nada.
- ✅ 4 consertos de espaçamento e 1 bug, todos só abaixo de 375/430 px. Nada muda em 375 px e acima, fora os selos do
  cartão da loja na home (até 430 px).
- ✅ Um teste novo impede a volta: as palavras dessas caixas ficam a 8 px ou mais das laterais em 14 larguras (320 a 1920).

## Como foi feito

1. App local (`pnpm dev`, `DEMO_MODE=1`, banco próprio `lojinha_espaco` com `pnpm seed`), login de demo de cada papel.
2. Script Playwright: 25 telas × 6 larguras (320, 360, 375, 768, 1024, 1440) por papel, página inteira, com um
   detector que mede a distância do texto até a borda de cada caixa (fundo, borda nos 3+ lados ou sombra), campos com
   menos de 8 px de recuo e texto cortado.
3. Estados que a visita simples não mostra: página do Pix (pedido novo), menu do celular aberto, menu da conta no painel,
   folha do item no painel, erros do formulário de item, tema escuro.
4. Protótipo capturado nas mesmas larguras e comparado lado a lado: pranchetas (`*Celular.dc.html` em 375, desktop em 1440) e o painel clicável (`#itens`, `#item`, `#pedido`, `#pessoas-dona`, `#loja-dona`, `#textos-dona`).
5. Console e respostas 4xx/5xx de cada tela por papel (anônimo, comprador, vendedora, dona).

As capturas de antes e depois de cada conserto estão em [`2026-12-10-espacamento/`](2026-12-10-espacamento/)
(esquerda = antes, direita = depois, uma linha por largura). Vi todas.

## Consertados

| #   | tela                                          | papel           | largura | o que era                                                                                                    | conserto                                                                                         | antes/depois                                              |
| --- | --------------------------------------------- | --------------- | ------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------- |
| 1   | Termos, Reembolso, Privacidade: as abas       | todos           | 320–359 | "Privacidade" passava da aba e encostava na borda da pílula (6 px, cortando)                                 | `legal.css`: a última aba tem a largura da palavra, as outras duas dividem o resto; 13 px, 8 px  | [01](2026-12-10-espacamento/01-legal-abas.png)            |
| 2   | Home, cartão da loja ("Pix · Correio · 24 h") | todos           | 320–430 | o texto dos 3 selos a 6 px das laterais; "Correio" quase tocando                                             | `home.css`: 8 px de lado e a frase longa quebra a linha; abaixo de 375 px o título fica em 18 px | [02](2026-12-10-espacamento/02-home-selos.png)            |
| 3   | Home, ranking dos mais vendidos               | todos           | 320–359 | a coluna do nome espremida: uma palavra por linha ("Pedra / de / fortalecimento"), "11 vendas / na / semana" | `home.css`: foto 44 px, folgas 8 px; o nome ganha ~18 px                                         | [03](2026-12-10-espacamento/03-home-ranking.png) (320 px) |
| 4   | Painel, Itens: abas da bolsa                  | vendedora, dona | 320–359 | "Todos" a 7 px das laterais, "Estoque baixo" sem folga                                                       | `panel-items.css`: 13 px e 6 px de recuo; as abas medem 8 px ou mais                             | [04](2026-12-10-espacamento/04-painel-abas.png)           |
| 5   | 🐞 Pix e pedido: resumo, "Nick do personagem" | comprador       | 320     | o nick perdia a última letra para uma segunda linha ("Teste_Espac / o")                                      | `checkout.css`: o rótulo quebra primeiro; o nick fica numa linha até 65% da largura              | [05](2026-12-10-espacamento/05-pix-nick.png)              |

O 5 vale para as três telas que usam `.px-nick`: Pix, pedido e checkout.

## Ficaram, com o motivo

| #   | tela                                                           | papel                | largura  | o que é                                                                                   | por que ficou                                                                                                                                                                |
| --- | -------------------------------------------------------------- | -------------------- | -------- | ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 6   | Cards da vitrine: selos "Nv. 3", "Por unidade", "★★★"          | todos                | ≤ 768    | 5 px de cada lado                                                                         | igual ao protótipo (`HomeCelular`: `.vr-tag{padding:0 5px}`)                                                                                                                 |
| 7   | Cards da vitrine: selo de qualidade ("Excelente")              | todos                | ≤ 768    | 6 px à direita                                                                            | igual ao protótipo (`.vr-q{padding:0 6px}`)                                                                                                                                  |
| 8   | Ranking: setas "▲ 1", "Novo"                                   | todos                | todas    | 5 px de lado, 1 px em cima                                                                | igual ao protótipo (`.mv{padding:1px 5px}`)                                                                                                                                  |
| 9   | Painel no celular: caixas a 8 px da tela, título a 16 px       | vendedora, dona      | ≤ 699    | as caixas (bolsa, menu da loja, crachás) quase na borda da tela                           | igual ao protótipo do painel (`#itens`, `#pessoas-dona`), lado a lado                                                                                                        |
| 10  | Painel, Itens: nomes na bolsa                                  | vendedora, dona      | 320, 768 | 6 px entre os nomes de colunas vizinhas ("Pedra do Embelezamento" / "Baú de Cartão")      | igual ao protótipo (`#itens` em 768 px)                                                                                                                                      |
| 11  | Toda página 404                                                | todos                | todas    | no console (só em `pnpm dev`): "Encountered a script tag while rendering React component" | vem dos scripts do tema e da rolagem no `<head>` do layout raiz; sem efeito visível; mexer muda todas as páginas. Próximo passo, se quiser: trocar por `next/script` e medir |
| 12  | `/painel` aberto pelo comprador, `/painel/loja` pela vendedora | comprador, vendedora | todas    | respondem 404, sem redirecionar                                                           | por desenho (`src/app/not-found.tsx`: "não conta o que existe ali"); regra de acesso não se altera aqui                                                                      |
| 13  | `/pedido/1` (pedido que não existe)                            | comprador            | todas    | a aba do navegador diz "Pedido 1" na página 404                                           | por desenho (`generateMetadata`: o número vem do endereço e não diz de quem é)                                                                                               |

Não achei rolagem lateral em nenhuma tela e largura, nem texto cortado fora dos que têm reticências de propósito.
Pagamento, login e permissões: nada alterado.

## O que foi verificado

- `pnpm check` (lint, typecheck, formato, 115 arquivos de teste, 1470 testes): passou.
- `pnpm e2e e2e/widths.spec.ts e2e/checkout.spec.ts e2e/legal.spec.ts e2e/home.spec.ts`: 182 passaram, 0 falharam (28 pulados por projeto, de propósito; os projetos dependentes rodaram junto).
- Testes novos:
  - `e2e/widths.spec.ts`: as palavras de `.lg-tabs a`, `.hm-facts > span` e `.pn-btabs button` ficam a 8 px ou mais das
    laterais em 14 larguras. Antes do conserto falhava em 320 px (abas legais e do painel) e de 320 a 430 px (selos).
  - `e2e/checkout.spec.ts`: em 320 px o nick "Teste_Espaco" fica numa linha na página do Pix.
- Rolagem leve: só mudaram recuos, colunas e tamanhos de fonte; nada de blur, fundo fixo, hover ou animação
  (`light-scroll.test.ts` e `hover.test.ts` passam). A placa de vídeo não foi medida.
- Não verificado: iPhone real (só larguras no Chromium); ITODEV com login (o brief pede só `/api/health` lá).
