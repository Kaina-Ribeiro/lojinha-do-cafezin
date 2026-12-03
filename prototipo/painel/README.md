# Painel da Neru e da dona (desenho da tarefa 4.3)

**Aprovado em 2026-12-03** (Claude, por delegação do Gabriel; decisões 56 a 63 do [dia 0](../../docs/dia-0.md)). É clicável. Os dados são de exemplo e somem ao recarregar.

## Como abrir

Abra `index.html` no navegador. A faixa do topo troca entre "Neru, a vendedora" e "Café, a dona" e não faz parte do painel.

| Tela | Neru | Dona |
|---|---|---|
| O site, com o caminho para o painel | `#site` | `#site-dona` |
| Pedidos | `#pedidos` | `#pedidos-dona` |
| Um pedido, com o chat | `#pedido` | `#pedido-dona` |
| Itens | `#itens` | `#itens-dona` |
| Itens com a bolsa cheia e com um item só (só para provar o desenho) | `#itens-60`, `#itens-1` | |
| Editar item e kit | `#item`, `#kit` | `#item-dona`, `#kit-dona` |
| Dados da loja, Textos, Mais vendidos, Pessoas | não vê | `#loja-dona`, `#textos-dona`, `#ranking-dona`, `#pessoas-dona` |
| Pessoas com 60 compradores (só para provar o desenho) | | `#pessoas-60-dona` |
| Os erros dos formulários | Em `#item`, apague o nome e toque em "Salvar item" | Em `#loja-dona`, escreva 0 nos minutos e salve |

## A ideia

Cada tela parece com o que ela muda.

| Tela | Aparência |
|---|---|
| Pedidos | As cartas do correio do jogo: a primeira aberta, com o nick grande para copiar e o carimbo da hora limite; as outras, fechadas |
| Itens | A bolsa do jogo, de couro, com o item escolhido num pergaminho ao lado (no celular, numa folha que sobe) |
| Editar item e kit | A vitrine da loja: o card entre os dois vizinhos dele, mudando enquanto a pessoa digita |
| Dados da loja | O prazo é a frase que o comprador lê, com os números trocáveis no meio dela |
| Textos | O editor de um lado e a página de verdade do outro |
| Mais vendidos | Ouro, prata e bronze nos três primeiros |
| Pessoas | A equipe em crachás de pergaminho; os compradores numa lista clara |

Quatro regras valem em todas:

- **Laranja só em "Marcar como enviado no correio do jogo".** O outro botão forte é a etiqueta de couro (`.pn-lbtn`).
- **Couro só na bolsa.** As outras telas são claras e usam pergaminho, costura e a etiqueta de couro só como detalhe.
- **O que dá para trocar ali mesmo tem uma linha tracejada embaixo** (`.pn-num`, `.pn-gap`, `.pn-name`).
- **Quem vê o quê:** a Neru não vê o e-mail do comprador, o pedido pago sem estoque, o cancelamento nem a parte Loja.

## De onde vem o visual

`index.html` carrega o CSS do site (`src/styles/`). `painel.css` só acrescenta as classes `pn-*`: na construção, ele vira um arquivo de `src/styles/`.

## O que a construção precisa saber

**Pedidos**

- "Enviar até" e "atrasado" são `sendBy()` e `isLate()` de `src/features/settings/domain/store-hours.ts`.
- Os dados vêm de `getPanelCounts`, `getPanelOrders` e `getPanelOrder` (tarefa 4.3a); "Mensagem nova" é `hasNewMessage`.
- A busca aparece só em "Todos" e fica depois das abas, para nenhuma aba sair de baixo do dedo.
- O chat é o `OrderChat` do site, sem outro chat.
- "Corrigir o nick" usa os dois campos do checkout, com as mesmas palavras e os mesmos erros (`checkForm`).

**Itens: a bolsa**

- Ordem: o que tem menos estoque primeiro; os escondidos no fim. Ela é calculada ao abrir a tela ou trocar de aba, então um item não pula de lugar enquanto a pessoa muda o estoque dele.
- A tela abre com o primeiro item escolhido, que é o que esgotou.
- A cor da qualidade é a moldura do quadrado (`--qr`). No card da loja a moldura continua dourada. No couro, o Épico usa um laranja mais puro que o da loja, para não virar o dourado da bolsa, e o item escolhido tem um anel creme. Para quem não vê a cor, a qualidade também está no nome lido em voz alta.
- **Estoque baixo** [proposta]: de 1 a `LOW_STOCK_MAX` (5), o mesmo limite do "Restam 5" da loja. A marca é só um ponto laranja ao lado do número, porque muito item existe em uma unidade só e isso não é um problema. Com zero, a faixa vermelha "Esgotado".
- A aba "Estoque baixo" junta `low` e `soldOut` (`countItems` e `filterItems` contam um estado por vez).
- Nome: até 2 linhas no quadrado, com a mesma altura em todos; inteiro no pergaminho. Quando não cabe, corta o começo e fica o fim, que é o que separa um item do outro: "Pedra de fortaleci… / nível 5" (`ends()` e `trim()`).
- O maior preço (R$ 10.000,00) e o maior estoque (99.999) cabem, a partir de 320 px. De R$ 1.000,00 para cima, o número do preço diminui.
- A busca não redesenha o campo nem a coluna do lado: ele fica no lugar, com o foco, mesmo sem resultado.

**Itens: o pergaminho**

- Mostra a foto, o nome inteiro, o preço, o estoque, até 4 linhas do que o comprador lê ("Vendido por" e os atributos), "Na loja", "Ver na loja" (a página pública do item) e "Editar o item".
- O kit não tem controle de estoque: "1 kit, pelas peças", e a lista das peças com "resta 1" ou "esgotado" em cada uma.
- Tudo isso já vem na lista: `getPanelItems` traz os `attributes` e, nos kits, as `pieces` com o estoque de cada uma. O pergaminho muda na hora com as setas, sem outra leitura.
- Preço, estoque e "Na loja" salvam na hora e dão "Desfazer". Vários cliques seguidos no estoque contam como uma mudança só. Enter no preço ou no estoque salva.
- Numa tela baixa (notebook de 768 px), o pergaminho rola por dentro e o rodapé dele fica à vista.

**Itens: teclado e celular**

- A grade é uma parada só do Tab (`role="toolbar"`): setas, Home e End andam nela. No computador o pergaminho acompanha; no celular só Enter ou o toque abre.
- Abaixo de 900 px, o pergaminho é um diálogo: o foco fica dentro dele, a página de trás não rola, e Esc ou tocar fora fecha e devolve o foco ao item.
- Com o teclado do celular aberto, a folha fica em pé sobre ele (`visualViewport`, variáveis `--pn-kb` e `--pn-vh`) e o campo fica à vista.

**Editar item e kit**

- No celular a ordem muda: a foto, o formulário e, no fim, a vitrine.
- A foto mostra a miniatura só no celular (`data-thumb`), com a cor da qualidade escolhida.
- Os dois vizinhos do card na vitrine são só enfeite (`aria-hidden`): use dois itens da mesma loja.

**Dados da loja e Textos**

- As frases vêm de `deliveryTimeText()` e `offHoursNotice()`. A tela só edita os números.
- A prévia dos textos usa `parseLegalText()` e `LegalText`. "Publicar" só liga depois de uma mudança.
- "Título" e "Lista" valem para a linha inteira e põem a linha em branco que faltar em volta. Sem nada selecionado, escrevem "Título" ou "item" numa linha nova e deixam a palavra selecionada, para digitar por cima.

**Erros dos formulários** (item, kit e dados da loja)

- As frases são as do servidor (`checkItemForm`, `checkKitForm` e `checkStoreForm`), uma embaixo de cada campo, com a borda do campo na mesma cor (`aria-invalid` e `aria-describedby`).
- Elas aparecem ao salvar. O foco vai para o primeiro campo com erro, no meio da tela. Dali em diante, cada campo corrigido perde a frase na hora.
- Na frase do prazo de entrega, o número errado fica sublinhado e as frases de erro vêm logo abaixo dela.

**Pessoas**

- Os compradores vêm de 50 em 50 (`PEOPLE_PER_PAGE`). "Mostrar mais compradores" [proposta] só aparece quando há mais, e o foco vai para o primeiro que entrou. A busca do site é no servidor, em todas as pessoas.
- A frase de cada papel ("Vê e muda tudo na loja." e "Cuida dos itens e envia os pedidos.") é texto da tela, não vem do banco.

**Todas**

- Celular: o `viewport` do painel precisa de `viewportFit: 'cover'`, senão a linha do iPhone cobre a barra de baixo. O CSS já usa `env(safe-area-inset-*)`.
- Com o teclado do celular aberto (`visualViewport`, classe `is-typing`), o menu de baixo e o botão de salvar saem da frente do campo. Em Dados da loja e Textos, só o botão fica preso embaixo; o aviso dele faz parte da página. Atrás dele vai o fundo da página até o menu, esfumado em cima (`.pn-dock`): nada aparece por baixo do botão. "Publicar" desligado não fica preso.
- Todo `:hover` está dentro de `@media (hover: hover)`, para não ficar preso depois do toque.
- O que recebe o foco nunca fica embaixo do cabeçalho nem das barras de baixo (`scroll-padding` no `html`).
- Um anel de foco só por controle, no formato dele. Numa caixa com campo, quem desenha o anel é a caixa, com `:has(input:focus-visible)`. Num número solto, o anel cerca o número e a unidade ("15 minutos", "9h"), com folga dos dois lados, e nada sai do lugar.
- O aviso ("… Desfazer") nunca cobre um botão do que está aberto (`place()`). No computador, fica sobre a bolsa ou acima da barra de salvar. No celular, fica embaixo do cabeçalho; com o pergaminho aberto, fica acima dele ou, se não há espaço, fininho ao lado do ×, e sem o nome do item.
- O aviso fica 8 segundos quando tem "Desfazer" e 5 quando não tem. Ele espera enquanto o mouse ou o foco está nele.
- As telas foram conferidas de 320 a 1920 px, sem texto cortado nem um controle por cima do outro.
- `field-sizing: content`, que ajusta a largura dos números, não existe em todo navegador; o atributo `size`, atualizado a cada tecla (`fit()`), é a reserva. O desenho foi conferido no motor do Safari com a tela de dois iPhones e no Chrome com a de um Android, com toque e com o teclado simulado, mas não no Firefox nem num celular de verdade.
- A Neru tem a própria lista de itens e pedidos; a dona vê a de todos.

**Detalhes para resolver na construção** (da conferência de qualidade; o desenho ainda não faz assim)

- Pedidos, no celular: ao tocar em "Marcar como enviado no correio do jogo", role até os dois botões da pergunta aparecerem inteiros. No iPhone 15, "Ainda não" fica metade embaixo do menu, e essa ação não volta atrás.
- Desativar a conta: o foco começa em "Cancelar", não em "Desativar a conta", para um Enter sem querer não desativar.
- Itens, em 390 px: "Cupons, pacote com 1.000" perde o "1.000", que é o que distingue um pacote do outro. Vale a mesma regra dos outros nomes: cortar o começo e guardar o fim.
- Chat, no iPhone SE: o texto de exemplo "Escreva para o comprador" perde a última letra.

## Textos que o site ainda não tinha

As palavras novas passaram por uma revisão de texto em 2026-12-03 e fazem parte da aprovação. Use as daqui, sem reescrever.

## Só do protótipo

A faixa do topo, os dados de exemplo e a frase "Esta é a loja de hoje. O que muda é o caminho para o painel, no menu." da tela `#site`.
