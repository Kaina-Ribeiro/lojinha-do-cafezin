# Cartão de item

O cartão da vitrine "Itens à venda": arte num quadrinho de pergaminho, qualidade, nome na cor da qualidade, vendedor, preço e entrega.

- Estrutura: `a.icard.vr.q-[co|ra|ex|ep]` com `vr-tile parch` (156 px, costura a 6 px), etiqueta de qualidade `vr-q` (losango + nome) e, quando houver, etiqueta de nível `vr-tag` no canto direito.
- Corpo: categoria (`of-cat`), nome em `item-name` na cor `quality-*-text`, vendedor com selo e nota (`of-seller`), preço `price-md`, estoque e "Correio do jogo".
- Janelinha de atributos (`itip`, 232 px) aparece no hover e no foco, escura com borda dourada, como no jogo: nome na cor da qualidade, "Qualidade", "Tipo", "Uso" ou "Para", e "Vendido por Neru. Chega no correio do jogo." Ela abre para o lado que tem espaço.
- Hover: sobe 4 px, borda `item-border-hover` e anel dourado. Foco com anel `orange-ink`.
- Qualidade, nível e atributos são exemplos até a Café confirmar.
