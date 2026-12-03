A Lojinha do Cafezin vende itens do DDTank (servidor DD Clássico) para jogadores do Brasil, com pagamento só por Pix. A dona é a Café, que no jogo se chama Neru. Quem compra tem mais de 30 anos e quer uma loja séria e fácil de confiar. A home aprovada é a referência de tudo o que está aqui.

## A ideia em uma frase

Um céu de amanhecer à noite no topo, um corpo claro e calmo, e os materiais do jogo (couro, pergaminho, ouro) só onde o próprio jogo aparece: na janela do Kit, nas Categorias e na vitrine de itens.

## Como escrever

- Escreva em português do Brasil, falando com **você**: "Pague com Pix, acompanhe pelo chat do pedido e receba no correio do seu personagem."
- Use as palavras do jogo: **correio do jogo**, **nick**, **personagem nível 20**, **pérolas**, **cupons**, **kit**. Nunca "inventário" para o correio.
- Frases curtas, sem exagero e sem urgência falsa. Nada de "imperdível", "corre" ou contagem regressiva.
- Títulos em caixa normal, com só a primeira letra maiúscula: "Ranking dos mais vendidos", "Itens à venda". Nunca tudo em maiúsculas.
- Botões dizem a ação: "Comprar agora", "Ver o kit", "Buscar", "Entrar com Discord", "Ver todos os 24 itens".
- Preço sempre com "R$", vírgula e centavos: "R$ 6,00", "R$ 69,99". Notas com vírgula: "4,9 (37 avaliações)".
- Segurança dita com clareza: "Nunca pedimos senha", "Só o nick do personagem", "Nunca chamamos você no privado primeiro".
- Estado vazio diz o que aconteceu e o que fazer: "Nenhum item desse tipo à venda agora." e o botão "Ver todos os itens".
- Sem emoji. Os únicos sinais usados são ★ (nota), ✓ (entregue), ▲ ▼ (movimento) e × (tirar filtro).
- A qualidade dos itens (Comum, Raro, Excelente, Épico), o nível e os atributos são exemplos até a Café confirmar.

## Cores

- O fundo da página é `surface-page`; cartões e painéis usam `surface-card` com borda `line` (1 px).
- Texto principal em `ink`, apoio em `ink-2`, discreto em `ink-3`. Os três passam 4,5:1 em `surface-page`, `surface-card` e sobre o amanhecer (`sky-ground`) nos dois temas.
- Borda de campo de texto e de caixa de marcar: `line-field` (3:1). As outras `line` só separam.
- `orange` é só para ação: o botão de compra. Ele não serve de anel de foco, porque some no fundo claro. O texto sobre ele é sempre `on-orange`, nunca branco.
- `peach` marca o que reage ao mouse (borda do cartão do 1º, dos botões de filtro).
- `violet` faz rótulos e ícones de apoio. `navy` é o fundo do cartão do Neru.
- O topo usa a escada do céu, de `sky-1` a `sky-7`, num degradê vertical. O topo é igual nos dois temas; só o chão (`sky-ground`) vira noite no escuro.
- Couro (`leather-*`, `band-*`, `trim-*`), pergaminho (`parch-*`), bronze (`bronze-*`) e ouro (`gold-*`) são materiais do jogo. Eles ficam iguais nos dois temas e só aparecem na janela do Kit, nas Categorias, nos slots de item e na janelinha de atributos.
- Estoque: `stock-ok` ("Em estoque") e `stock-low` ("Restam 3"), sempre com a bolinha da mesma cor. Movimento no ranking: `move-up`, `move-down`, `move-same`, `move-new`, cada um sobre o seu `-bg` e sempre com o sinal escrito (▲ 1, ▼ 2, =, Novo).
- Qualidade: cada nível tem `quality-<nível>` (janelinha), `quality-<nível>-text` (nome no cartão), `-glow` (brilho atrás da arte) e `-1` a `-3` (losango).

## Temas

- Há dois temas: **Claro** (o padrão) e **Escuro**. O botão sol/lua do cabeçalho troca entre eles.
- O escuro usa a paleta da Noite: `surface-page` #0E0F2C, `surface-card` #1B1B4D, texto `ink` #F4F2FF.
- O corpo da página nunca é todo escuro no tema claro. O escuro existe como opção ao lado do claro.
- Topo, janela do Kit, Categorias, quadrinho da arte, janelinha de atributos e rodapé não mudam de tema.

## Tipografia

- Uma família só: Plus Jakarta Sans, do Google Fonts, pesos 400 a 800.
- Títulos em 800 com espaçamento negativo: `display` (60 px, só o título do topo), `title-kit` (42 px), `heading-section` (36 px, título de cada seção).
- Subtítulo de seção em `lead` (17 px, `ink-2`), 4 a 6 px abaixo do título.
- Texto corrido em `body` (16 px, altura 1,5). Rótulos em `label` (14 px, 800, `violet`), nunca em maiúsculas.
- Preço em `price-xl`, `price-lg`, `price-md` ou `price-sm`: peso 800, números tabulares, "R$" e centavos com 0,56 em e os centavos erguidos (classe `pr` com `cur` e `ct`).
- Nomes de item usam `text-wrap: balance`, para não deixar uma palavra sozinha na última linha.

## Espaço e grade

- A home é só para desktop, com 1440 px de referência (`page-width`). O conteúdo tem no máximo 1200 px (`container`) e 20 px de margem.
- Seções começam a `space-72` (ranking, janela do Kit, vitrine) ou `space-88` (por que comprar, perguntas). A última termina com `space-96`.
- Grades: vitrine com 4 colunas e `space-20` entre cartões; mosaico com 12 colunas e `space-16`; categorias com 9 colunas e `space-10`.
- Use o valor do papel descrito em cada token. Os espaços não formam uma escala fechada.

## Bordas, raios e sombras

- Botões, pílulas e avatares são redondos (`radius-pill`).
- O raio cresce com o tamanho: `radius-card` (20 px) para cartões, `radius-card-lg` (22 px) para cartões maiores, `radius-panel` (24 px), `radius-feature` (26 px), `radius-tile` (28 px) e `radius-window` (32 px) para a janela do Kit.
- Sombras são longas e suaves, tingidas do azul da marca: `shadow-strip`, `shadow-panel`, `shadow-feature`. No escuro elas viram preto azulado.
- O botão de compra tem sombra laranja (`shadow-cta`), que cresce no hover (`shadow-cta-hover`).

## Slots de item

- A arte de um item sempre fica dentro de um slot, como no inventário do jogo: um aro de 3 px em degradê e a arte por dentro.
- O raio de dentro é sempre 3 px menor que o do aro: 84 px com raio 19/16, 56 px com 14/11, 100 px com 22/19.
- Aros: azul-noite (padrão), ouro (1º e Kit), prata (2º), cobre (3º), bronze (Categorias e vitrine) e madeira (peças do Kit).

## Movimento

- Transições curtas: cor em 0,15 s, subida do cartão em 0,2 a 0,25 s, zoom da arte em 0,35 s, todas com `ease`.
- Entradas usam a curva `cubic-bezier(.2,.7,.2,1)`: o título do topo aparece palavra por palavra e o resto sobe 18 px.
- No hover, cartões sobem 4 px (item) ou 6 px (1º do ranking) e a arte cresce 7%.
- A animação da janela do Kit é aprovada e não muda: as luzes saem dos 3 slots, os slots pulsam em dourado, o kit dá um tranco com ondas e faíscas e aparece o selo "Kit completo", num ciclo de 7 s.
- Com "reduzir movimento" ligado no sistema, todas as animações e transições param.

## Foco e estados

- Links e botões mostram um anel `focus` de 3 px, afastado 3 px. Cartões de item e o botão "Ver todos" usam o anel `orange-ink`, que passa 3:1 no fundo claro. No escuro o anel de links e botões vira `focus` lilás. Os botões de categoria usam `parch-focus` (2 px), por estarem no pergaminho.
- Botão de categoria marcado: anel `bronze-lit`, nome em `parch-active` e um traço `gold-3` embaixo. Os outros ficam com metade da opacidade.

## Ícones

- Ícones de linha, desenhados numa grade de 24 px, traço de 1,8 a 2,2 px com pontas redondas. Ficam em `assets/Icons`.
- No site, o ícone vai direto no HTML e herda a cor do texto (`currentColor`). Os arquivos aqui levam a cor usada na home só para aparecer na prévia.
- WhatsApp e Discord usam a cor da própria marca (#1FAF54 e #5865F2), só nos botões de contato e no "Entrar com Discord".
- Sem emoji como ícone.

## Marca

- A marca é um quadrado `orange` com cantos de 11 px e a trajetória pontilhada de um tiro em `ink-night`, de um ponto a outro. Fica em `assets/Logos/marca.svg`.
- Ao lado da marca, o nome "Lojinha do Cafezin" vai em texto, no estilo `wordmark`. Não existe arquivo do nome desenhado.

## Imagens de itens

- As artes dos itens em `assets/Itens` são provisórias, do catálogo usado no protótipo. Troque pelas artes reais antes de publicar a loja.
