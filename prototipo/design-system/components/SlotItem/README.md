# Slot de item

A moldura de inventário do jogo que envolve toda arte de item na loja.

- Estrutura: `<span class="islot [aro]"><span class="in"><img></span></span>`. O aro tem 3 px; o raio de dentro é 3 px menor que o de fora.
- Aros: padrão (azul-noite), `mg` ouro (1º do ranking, prévia do Kit), `ms` prata (2º), `mb` cobre (3º), `br` bronze com o brilho da qualidade (vitrine; precisa de uma classe `q-*` em volta) e o bronze do pergaminho (Categorias).
- Tamanhos da home: 56 (linha do ranking), 78 (peça do Kit), 84 (categoria), 100 (cartão de item), 264×198 (1º do ranking), 384×288 (prévia do Kit).
- No hover do cartão em volta, a arte cresce 7% em 0,35 s.
- Quem usa fornece a imagem do item com `alt` igual ao nome do item.
