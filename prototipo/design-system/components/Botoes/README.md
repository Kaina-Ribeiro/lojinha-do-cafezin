# Botões

Os botões da home: compra (laranja), contato, "Ver todos" e os botões que ficam sobre o céu do topo.

- **Compra** (`btn btn-cta`): fundo `orange`, texto `on-orange`, peso 800, sombra `shadow-cta`. Tamanhos: 46 px ("Buscar"), `btn-lg` 52 px ("Comprar agora"), `btn-xl` 54 px ("Ver o kit"). Use um por área.
- **Contato** (`btn ctab btn-line`): 46 px, borda `line` de 1,5 px, ícone da marca de 18 px. No hover a borda vai para `line-hover`.
- **Ver todos** (`vmore`): 50 px, borda `item-more-border`, texto `item-more-ink`. Fica embaixo da vitrine.
- **Sobre o céu**: `btn-light` ("Entrar com Discord"), `btn-theme` (sol/lua, 40 px, com `aria-label` "Mudar para o modo escuro" ou "Mudar para o modo claro") e `chip` ("Mais buscados").
- Estados: hover clareia a compra (`orange-hover`) e aumenta a sombra; ao clicar, o botão desce 1 px; foco com o anel `focus`.
- Quem usa fornece o texto (verbo da ação) e o link. Não use laranja para ações que não levam à compra.
