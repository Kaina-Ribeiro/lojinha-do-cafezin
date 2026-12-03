# Painel da Neru e da dona (desenho da tarefa 4.3)

Protótipo clicável. Os dados são de exemplo e somem ao recarregar. **Ainda não aprovado pelo Gabriel.**

## Como abrir

Abra `index.html` no navegador. A faixa do topo troca entre "Neru, a vendedora" e "Café, a dona" e não faz parte do painel.

| Tela | Neru | Dona |
|---|---|---|
| Pedidos | `#pedidos` | `#pedidos-dona` |
| Um pedido, com o chat | `#pedido` | `#pedido-dona` |
| Itens | `#itens` | `#itens-dona` |
| Editar item e kit | `#item`, `#kit` | `#item-dona`, `#kit-dona` |
| Dados da loja, Textos, Mais vendidos, Pessoas | não vê | `#loja-dona`, `#textos-dona`, `#ranking-dona`, `#pessoas-dona` |

## A ideia

O painel é o balcão do correio do jogo. O pedido pago é uma carta: o nick grande para copiar, o item com a quantidade e o carimbo com a hora limite. Um só botão laranja: "Marcar como enviado no correio do jogo". O resto fica quieto.

## De onde vem o visual

`index.html` carrega o CSS do site (`src/styles/`). `painel.css` só acrescenta as classes `pn-*`. Na construção, o chat é o `OrderChat` do site, e a prévia dos textos usa `parseLegalText()` e `LegalText`.

## Propostas a confirmar [proposta]

Não estão no dia 0 nem no plano:

1. "Enviar em até" vira um número em `settings`, e as frases de prazo e horário saem dos números, sem digitar.
2. A hora limite no carimbo e na lista, com "atrasado" depois dela.
3. A pergunta "Você já mandou 5 pacotes para MestreYuri?" antes de marcar como enviado, porque não dá para voltar atrás.
4. A marca "Mensagem nova", que precisa guardar quando a vendedora leu o chat.
5. "Devolva R$ 9,90 para TioBeto": a dona devolve pelo Mercado Pago e marca "Já devolvi". Vale até a 3.4 fazer isso sozinha.
6. "Corrigir o nick", só da dona e só antes do envio.
7. Todas as palavras que o protótipo do site não tinha.

Falta desenhar: o link para o painel no menu da conta, no site.
