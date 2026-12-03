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
| Editar item e kit | `#item`, `#kit` | `#item-dona`, `#kit-dona` |
| Dados da loja, Textos, Mais vendidos, Pessoas | não vê | `#loja-dona`, `#textos-dona`, `#ranking-dona`, `#pessoas-dona` |

## A ideia

Cada tela parece com o que ela muda.

| Tela | Aparência |
|---|---|
| Pedidos | As cartas do correio do jogo: a primeira aberta, com o nick grande para copiar e o carimbo da hora limite; as outras, fechadas |
| Itens | A bolsa do jogo, de couro, com o item escolhido num pergaminho ao lado (no celular, numa folha que sobe) |
| Editar item e kit | O formulário ao lado do card da loja, que muda enquanto a pessoa digita |
| Dados da loja | O prazo é a frase que o comprador lê, com os números trocáveis no meio dela |
| Textos | O editor de um lado e a página de verdade do outro |
| Mais vendidos | Ouro, prata e bronze nos três primeiros |
| Pessoas | Dois grupos: a equipe da loja e os compradores |

Três regras valem em todas:

- **Laranja só em "Marcar como enviado no correio do jogo".** O outro botão forte é a etiqueta de couro (`.pn-lbtn`).
- **O que dá para trocar ali mesmo tem uma linha tracejada embaixo** (`.pn-num`, `.pn-gap`, `.pn-name`).
- **Quem vê o quê:** a Neru não vê o e-mail do comprador, o pedido pago sem estoque, o cancelamento nem a parte Loja.

## De onde vem o visual

`index.html` carrega o CSS do site (`src/styles/`). `painel.css` só acrescenta as classes `pn-*`: na construção, ele vira um arquivo de `src/styles/`.

## O que a construção precisa saber

**Pedidos**

- "Enviar até" e "atrasado" são `sendBy()` e `isLate()` de `src/features/settings/domain/store-hours.ts`.
- "Mensagem nova" precisa guardar até onde a loja leu cada conversa. Isso ainda não existe no banco.
- O chat é o `OrderChat` do site, sem outro chat.
- "Corrigir o nick" usa os dois campos do checkout, com as mesmas palavras e os mesmos erros (`checkForm`).

**Itens**

- Ordem: o que tem menos estoque primeiro; os escondidos no fim. Ela é calculada ao abrir a tela ou trocar de aba, então um item não pula de lugar enquanto a pessoa muda o estoque dele.
- A tela abre com o primeiro item escolhido, que é o que esgotou.
- O número dourado aparece até `LOW_STOCK_MAX` (5), o mesmo limite do "Restam 5" da loja. Com zero, a faixa "Esgotado".
- Preço, estoque e "Na loja" salvam na hora e dão "Desfazer". Vários cliques seguidos no estoque contam como uma mudança só.
- Abaixo de 900 px, o pergaminho é um diálogo: o foco fica dentro dele, e Esc ou tocar fora fecha e devolve o foco ao item.

**Dados da loja e Textos**

- As frases vêm de `deliveryTimeText()` e `offHoursNotice()`. A tela só edita os números.
- A prévia dos textos usa `parseLegalText()` e `LegalText`. "Publicar" só liga depois de uma mudança.

**Todas**

- O aviso de baixo espera enquanto o mouse ou o foco está nele.
- `field-sizing: content`, que ajusta a largura dos números, não existe em todo navegador; o atributo `size` é a reserva. O desenho foi conferido no motor do Safari em tamanho de iPhone e no Android com toque, mas não no Firefox nem num celular de verdade.
- A Neru tem a própria lista de itens e pedidos; a dona vê a de todos.

## Textos que o site ainda não tinha

As palavras novas passaram por uma revisão de texto em 2026-12-03 e fazem parte da aprovação. Use as daqui, sem reescrever.

## Só do protótipo

A faixa do topo, os dados de exemplo e a frase "Esta é a loja de hoje. O que muda é o caminho para o painel, no menu." da tela `#site`.
