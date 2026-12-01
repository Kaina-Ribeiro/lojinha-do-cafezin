# Categorias

O cartão de pergaminho com costura que fica dentro da janela do Kit e também filtra a vitrine.

- Pergaminho `parch-1` a `parch-4` com textura de papel, borda `parch-edge`, costura tracejada `parch-stitch` a 8 px e sombra `shadow-parch`. Sobe 64 px sobre o banner do Kit.
- Título "Categorias" em `heading-panel` e "Escolha o tipo de item e veja o estoque" em `parch-ink-2`.
- 9 botões (`catb`) em grade: slot de bronze de 84 px e o nome em 15 px. Ordem da home: Cupons, Pérolas, Pets, Figuras, Armas, Pedras, Evolução, Cartas, Kits.
- Clicar filtra "Itens à venda" (`aria-pressed="true"`): o botão ganha anel `bronze-lit`, nome `parch-active` e traço `gold-3`; os outros ficam com metade da opacidade. Clicar de novo tira o filtro.
- Precisa estar dentro de um `.kwin`. Igual nos dois temas.
