# Auditoria de espaçamento e bugs · 2026-12-10

Pedido do Gabriel: "Notei q seus paddings são meio ruins, as letras encostam nas bordas". Ele não disse a tela.
Base: `release/v0.1` em `70e2e3c`.

A primeira rodada respeitou o protótipo e só mexeu abaixo de 375 px. O Gabriel achou que "não muda nada". Esta
segunda rodada segue a regra nova do dono, que vale mais que o protótipo **só para espaçamento**.

## Mínimos de 10/12, acima do protótipo

Os valores são uma suposição; o Gabriel pode ajustar. Cada um é um token em `prototipo/design-system/tokens.json`
(grupo "spacing"). Para mudar, troque o número e rode `pnpm tokens`: todas as telas que o usam mudam juntas.

| token          | valor | onde vale                                                                |
| -------------- | ----- | ------------------------------------------------------------------------ |
| `pad-chip`     | 12 px | do texto à borda lateral de um selo, etiqueta, aba ou chip               |
| `pad-card`     | 16 px | do texto à borda de um cartão no celular                                 |
| `pad-tile`     | 12 px | do texto à borda de um bloco pequeno (3 colunas no celular)              |
| `gutter-phone` | 16 px | de um cartão à borda da tela no celular (o painel estava a 8 px da tela) |

Cores, fontes, textos e fluxo: nada mudou.

## Resumo

- ✅ **6 consertos medidos** (4 px ou mais), em 375, 768 e 1440 px. O mais visível: no celular, os cartões do painel
  saíram de 8 para 16 px da borda da tela, em 7 telas.
- ➕ 2 ajustes de menos de 4 px, feitos junto porque usam a mesma peça. Não contam como conserto.
- ⏳ 1 espera o Gabriel: o ranking da home no celular (ele vai escolher entre as opções A, B e C).
- 👉 Os outros textos abaixo do mínimo estão a 1–3 px dele: listados abaixo, sem mudança.
- ✅ **Acabamento "Relevo"**, escolhido pelo Gabriel entre 3 opções em imagem: seção logo abaixo.

## Acabamento "Relevo" (escolha do Gabriel, 10/12)

O Gabriel reclamou: "O novo kit ta com a mesma cor do background, odeio isso", "o + Novo Item parece torto" e "Ta mt mal
feito mesmo os designs, os detalhes". Mandei 3 acabamentos em imagem (Tonal, Contorno, Relevo), lado a lado com o de hoje.
Ele escolheu o **3 · Relevo**. Cores da marca, tema escuro do painel, fontes, textos e fluxo: nada mudou.

| peça                                                                                                                       | antes                                                                                                                | depois                                                                                                                                               |
| -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| botão secundário ("Novo kit", "Abrir o chat", "Ver todos os 24 itens", "Ver itens da Neru", "Entrar com a conta de teste") | sem preenchimento ou branco sobre branco, só um contorno fino                                                        | pergaminho em relevo: degradê, borda dourada de 1,5 px e sombra; no tema escuro, vidro dourado; na carta do pedido, uma folha mais clara que a carta |
| "+ Novo item"                                                                                                              | "+" fino (traço de 1,8 px) e o par ícone + texto 3 px à esquerda do centro (28 px de folga à esquerda, 34 à direita) | "+" de 2,1 px, do peso do texto; o par no centro (22 px dos dois lados)                                                                              |
| abas com contador (bolsa do painel, Pedidos, menu da Loja, textos legais)                                                  | soltas no fundo ou numa pílula branca                                                                                | num trilho afundado, que mostra que as abas são um controle só                                                                                       |
| chips (Mais buscados, qualidade, categorias)                                                                               | brancos sobre branco, ou escuros sobre o céu                                                                         | preenchimento próprio, brilho no alto e sombra                                                                                                       |
| selo de qualidade do cartão                                                                                                | branco translúcido                                                                                                   | folhinha de pergaminho com borda e sombra                                                                                                            |
| cartão de item                                                                                                             | borda bege clara e sombra fraca                                                                                      | borda mais quente e um degrau embaixo                                                                                                                |
| botão "copiar nick" da carta                                                                                               | branco translúcido                                                                                                   | a mesma folha em relevo de "Abrir o chat"                                                                                                            |

- O botão do Google ficou branco, com borda cinza: é a regra de marca do Google.
- O hover só muda a cor da borda. Nada de blur, fundo fixo ou animação sem fim.
- Tokens novos em `tokens.json`: `relief-*`, `chip-relief-*`, `parch-chip-*`, `night-glass-hi/lo`, `shadow-relief`,
  `shadow-relief-sm`, `shadow-track` e `shadow-glass`. Também mudaram `item-border` e `shadow-item`.
- Protótipo: `prototipo/design-system/acabamento-relevo.css`, colado no fim de cada prancheta e do `bundle.css`; o painel
  (`painel.css`, `painel.js`) foi editado direto.

Antes e depois, na mesma largura:
[13 painel → Itens, 375](2026-12-10-espacamento/13-relevo-painel-itens.png) ·
[14 painel → Pedidos, 375](2026-12-10-espacamento/14-relevo-painel-pedidos.png) ·
[15 home, 375](2026-12-10-espacamento/15-relevo-home.png) ·
[16 Todos os itens, 375](2026-12-10-espacamento/16-relevo-catalogo.png) ·
[17 painel → Itens, 1440](2026-12-10-espacamento/17-relevo-painel-1440.png) ·
[18 tema escuro, 375](2026-12-10-espacamento/18-relevo-escuro.png)

## Como foi medido

1. App local (`pnpm dev`, `DEMO_MODE=1`, banco `lojinha_espaco` com `pnpm seed`), login de demo de cada papel.
2. Varredura por script (Playwright) em 375, 768 e 1440 px, em 20 telas: anônimo (home, itens, item, kit, entrar,
   termos), comprador (minhas compras, pedidos, checkout, Pix), vendedora (painel, itens, item, novo kit, pedido) e dona
   (loja, pessoas, textos, mais vendidos).
3. Para cada texto visível, `getBoundingClientRect` do texto contra a caixa que o contém (fundo, borda ou sombra; a aba
   escolhida). No celular, também a distância de cada cartão até a borda da tela.
4. Antes e depois medidos com o mesmo script; só texto conta, não o ícone ao lado.
5. Capturas do mesmo elemento na mesma largura, antes e depois.

"Antes" é a `release/v0.1` com a primeira rodada (PR #67), que só muda telas abaixo de 375 px.

## Consertados (medido, em px)

| #   | o quê                                                   | telas                                                       | papel           | 375 px  | 768 px     | 1440 px      | captura                                                                                                |
| --- | ------------------------------------------------------- | ----------------------------------------------------------- | --------------- | ------- | ---------- | ------------ | ------------------------------------------------------------------------------------------------------ |
| 1   | cartões do painel até a borda da tela                   | Itens, item, novo kit, Loja, Pessoas, Textos, Mais vendidos | vendedora, dona | 8 → 16  | 20 (igual) | 140+ (igual) | [06](2026-12-10-espacamento/06-painel-bolsa.png), [07](2026-12-10-espacamento/07-painel-loja.png)      |
| 2   | texto do cartão de item até a borda do cartão           | Home (vitrine), Itens                                       | todos           | 12 → 16 | 19 (igual) | 19 (igual)   | [08](2026-12-10-espacamento/08-vitrine-cartoes.png), [09](2026-12-10-espacamento/09-itens-cartoes.png) |
| 3   | selo de qualidade do cartão ("Excelente")               | Home, Itens, item e kit (cartões relacionados)              | todos           | 6 → 12  | 6 → 12     | 9 → 12 (+3)  | 08, 09                                                                                                 |
| 4   | selo de nível do cartão ("Nv. 3", "Por unidade", "★★★") | Home, Itens, item e kit                                     | todos           | 5 → 12  | 6 → 12     | 9 → 12 (+3)  | 08, 09                                                                                                 |
| 5   | selo do ranking na tabela ("▲ 1", "▼ 1", "Novo")        | Home                                                        | todos           | ⏳ 5    | 7 → 12     | 7 → 12       | [10](2026-12-10-espacamento/10-ranking-selos.png)                                                      |
| 6   | etiqueta de estoque nos itens do painel ("• 1")         | Painel, Itens                                               | vendedora, dona | 8 → 12  | 8 → 12     | 8 → 12       | 06                                                                                                     |

Feitos junto, com menos de 4 px (não contam):

| #   | o quê                                            | telas                 | papel     | 375 px | 768 px     | 1440 px    | captura                                          |
| --- | ------------------------------------------------ | --------------------- | --------- | ------ | ---------- | ---------- | ------------------------------------------------ |
| 7   | selos do resumo do pedido ("Excelente", "Nv. 4") | Checkout, Pix, pedido | comprador | 9 → 12 | 9 → 12     | 9 → 12     | [11](2026-12-10-espacamento/11-pedido-selos.png) |
| 8   | fatos do cartão da loja ("Pix · Correio · 24 h") | Home                  | todos     | 9 → 12 | 55 (igual) | 13 (igual) | [12](2026-12-10-espacamento/12-loja-fatos.png)   |

O que mudou no código:

- 1: saiu o `margin-inline: -8px` que puxava os cartões do painel para fora da margem de 16 px no celular
  (`panel-items.css`, `panel-save.css`, `panel-store.css`). A margem da página é `--gutter-phone`.
- 2: o corpo do cartão de item no celular tem `calc(var(--pad-card) - 6px)` de lado (`home.css`, `catalog.css`).
  Abaixo de 360 px, uma palavra maior que o cartão ("Embelezamento") quebra com hífen em vez de passar da borda.
- 3, 4, 5, 6 e 7: o recuo do selo é `var(--pad-chip)` (`showcase.css`, `home.css`, `catalog.css`, `item.css`,
  `panel-items.css`, `login.css`).
- 8: `var(--pad-tile)` (`home.css`).

Efeito colateral visto nas capturas: no celular, com 16 px a menos de largura, alguns nomes na bolsa do painel cortam
mais cedo com reticências ("Máscara da T…"). A frase do prazo de entrega na Loja quebra numa linha a mais.

## Espera o Gabriel

- ⏳ **Ranking da home no celular.** Em 320 px o nome fica espremido (mandei as opções A, B e C em imagem). Em 375 px o
  selo "▲ 1"/"Novo" está a 5 px da borda. Para chegar a 12 px, a coluna da posição precisa crescer de 34 para cerca de
  52 px: isso só cabe com a opção A ou C (preço embaixo do nome). Faço junto com a opção escolhida.

## Varredura: o que ficou abaixo do mínimo

Depois dos consertos, a varredura em 375, 768 e 1440 px acha só estes, todos a 1–3 px do mínimo. Mudar daria
uma diferença que não se vê, então não mexi.

| tela                   | papel           | caixa                                            | medido / mínimo |
| ---------------------- | --------------- | ------------------------------------------------ | --------------- |
| Home                   | todos           | balões da conversa de exemplo                    | 13 / 16         |
| Home                   | todos           | quadro "Pedidos salvos", lista do ranking        | 15 / 16         |
| Itens                  | todos           | barra de filtros ("Qualidade")                   | 15 / 16         |
| Entrar                 | todos           | blocos de confiança ("Pix", 3 colunas)           | 10 / 12         |
| Termos; painel, Textos | todos; dona     | etiqueta "Texto provisório"                      | 11 / 12         |
| Termos; painel, Textos | todos; dona     | aviso do texto provisório                        | 14 / 16         |
| Pedido; painel, pedido | comprador, dona | balão do chat                                    | 14 / 16         |
| Pedido                 | comprador       | aviso "Já viu o item…", cartão do item (1440 px) | 15 / 16         |
| Pix                    | comprador       | nota "Depois do Pix aprovado…"                   | 14 / 16         |

Contadores redondos (medalha "1", avatar "N", número do passo do checkout): é um número no meio de um círculo, não
texto encostando. Ficam.

Nada encontrado: Minhas compras, item, kit, painel (lista de pedidos), Loja, Pessoas, Mais vendidos, novo kit,
e as abas (legais e da bolsa) em 375 px ou mais.

## Primeira rodada (só abaixo de 375 px, extra)

| #   | tela                                          | papel           | largura | o que era                                                                                                    | conserto                                                                                        | antes/depois                                              |
| --- | --------------------------------------------- | --------------- | ------- | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| A   | Termos, Reembolso, Privacidade: as abas       | todos           | 320–359 | "Privacidade" passava da aba e encostava na borda da pílula (6 px, cortando)                                 | `legal.css`: a última aba tem a largura da palavra, as outras duas dividem o resto; 13 px, 8 px | [01](2026-12-10-espacamento/01-legal-abas.png)            |
| B   | Home, cartão da loja ("Pix · Correio · 24 h") | todos           | 320–430 | o texto dos 3 selos a 6 px das laterais; "Correio" quase tocando                                             | `home.css`: a frase longa quebra a linha (hoje com `pad-tile`, item 8)                          | [02](2026-12-10-espacamento/02-home-selos.png)            |
| C   | Home, ranking dos mais vendidos               | todos           | 320–359 | a coluna do nome espremida: uma palavra por linha ("Pedra / de / fortalecimento"), "11 vendas / na / semana" | `home.css`: foto 44 px, folgas 8 px; o nome ganha ~18 px. Ainda feio: ver "Espera o Gabriel"    | [03](2026-12-10-espacamento/03-home-ranking.png) (320 px) |
| D   | Painel, Itens: abas da bolsa                  | vendedora, dona | 320–359 | "Todos" a 7 px das laterais, "Estoque baixo" sem folga                                                       | `panel-items.css`: 13 px e 6 px de recuo                                                        | [04](2026-12-10-espacamento/04-painel-abas.png)           |
| E   | 🐞 Pix e pedido: resumo, "Nick do personagem" | comprador       | 320     | o nick perdia a última letra para uma segunda linha ("Teste_Espac / o")                                      | `checkout.css`: o rótulo quebra primeiro; o nick fica numa linha até 65% da largura             | [05](2026-12-10-espacamento/05-pix-nick.png)              |

O E vale para as três telas que usam `.px-nick`: Pix, pedido e checkout.

Outros achados da primeira rodada, sem mudança:

- Toda página 404, só em `pnpm dev`: o console avisa "Encountered a script tag while rendering React component". Vem dos
  scripts do tema e da rolagem no `<head>` do layout raiz; não tem efeito visível.
- `/painel` aberto pelo comprador e `/painel/loja` pela vendedora respondem 404: é de propósito (`src/app/not-found.tsx`).
- `/pedido/1`, um pedido que não existe: a aba diz "Pedido 1" na página 404. É de propósito (`generateMetadata`).

Pagamento, login e permissões: nada alterado.

## O que foi verificado

- Os números das tabelas: script de medida, rodado antes e depois na mesma máquina. Vi todas as capturas.
- Testes novos em `e2e/widths.spec.ts`:
  - De 375 px para cima, o texto fica no mínimo da tabela em 13 larguras (390 a 1920). Medido nas abas legais e da
    bolsa, nos fatos do cartão da loja, nos selos e no texto dos cartões da home e de Itens. Em 320 px, 8 px.
  - No celular, a bolsa do painel fica a 16 px ou mais da tela.
  - Pelas medidas de antes (selos a 5–6 px, texto do cartão a 12 px, bolsa a 8 px), esses testes falhariam sem o conserto.
    O teste não foi rodado no código antigo.
- O teste de larguras do PR #67 falhou no CI: as abas mediram 6–7 px em 320 px, contra 8–9,5 px aqui. Agora o teste
  espera as fontes carregarem e mede a borda que se vê (a aba escolhida, a barra ou a bolsa em volta).
- Rolagem leve: o espaçamento só mudou recuos e margens. O Relevo só pôs degradês e sombras paradas; o hover muda só a
  borda. Nada de blur, fundo fixo ou animação sem fim. A placa de vídeo não foi medida.
- Relevo: capturas de antes (ITODEV hoje) e depois de 11 telas, em 375, 768, 1024 e 1440 px e no tema escuro em 375. Vi
  todas.
- Não verificado: iPhone real (só larguras no Chromium); ITODEV com login.
