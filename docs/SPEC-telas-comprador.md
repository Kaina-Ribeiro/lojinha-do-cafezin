# SPEC: telas do comprador (Lojinha do Cafezin)

Escrito em 18/11 a partir do escopo v1 do Gabriel, da home aprovada e do design system. O que não veio do Gabriel está marcado como **[proposta]**; o que depende da Café, como **[a confirmar]**.

## Objetivo
Fechar no protótipo a jornada de compra inteira: da home até o item chegar no correio do jogo. Cada tela existe no desktop (1440 px) e no celular (375 px).

## Decidido (não rediscutir)
- **Só telas do comprador agora.** O painel do vendedor fica para uma fase futura.
- **A página do item vem primeiro.** O Gabriel aprova o padrão (desktop e celular) e só depois as outras telas seguem, uma sessão por fase (`docs/plans/telas-comprador.md`).
- **Mesmo canvas da home:** https://claude.ai/artifact/LbSoS1tPm8U91nd676Uisf. Ele é aberto para qualquer pessoa com o link, então cada publicação aparece na hora. **[proposta]** Use uma página nova do canvas, "Telas do comprador", para não misturar com a home aprovada.
- **Não mexer** nas pranchetas `Main.dc.html` e `MainEscuro.dc.html` (home aprovada) nem no artifact original CSuUvrThUETeecXZJTPLEb.
- **Visual:** o [design system](https://claude.ai/artifact/Q45QcRaVFWcDEiRK7Cm4vW) e a home aprovada são a referência. Use os tokens, as classes do `components/bundle.css` e os componentes de lá. Não invente estilo novo quando já existe um componente.
- **Tema:** cada tela abre no claro e tem o botão sol/lua funcionando. Como os tokens têm valor claro e escuro, o escuro sai trocando o tema. Não precisa de prancheta separada para o escuro.

## Confiança na v1 (pedido da Café, 18/11)
- Nada de "vendedor verificado", selo ✓ ou nota do vendedor. A loja ainda não tem como verificar ninguém; isso pode voltar no futuro, quando houver referências.
- A credibilidade vai para a loja: garantias (Pix aprovado na hora, entrega no correio do jogo, 24 h para avisar, nunca pedimos senha) e o nome "Lojinha do Cafezin".
- As avaliações dos itens aparecem e a pessoa pode avaliar, mas sem destaque: só uma linha pequena "★ 5,0 · 21 avaliações" e, na página do item, os comentários numa seção pequena no fim.

## Regras do Gabriel que valem aqui
- Público de mais de 30 anos. Sério e fácil de confiar.
- Nada de corpo todo escuro no tema claro, site todo marrom, neon, cara de bet, visual infantil ou qualquer coisa parecida com o chicostoreddt.com.br.
- Couro, pergaminho e ouro só onde o jogo aparece: arte do item, Kit, categorias, janelinha de atributos.
- Laranja só em ação de compra. Texto sobre laranja em `on-orange`.
- **Nunca mudar a animação do Kit** (aprovada como "perfeita").
- Não inventar rótulos, campos, dados ou fluxos. Se for preciso, marque como proposta e pergunte.
- Mostrar a tela inteira renderizada. Conferir 375, 768, 1024 e 1440 px, os dois temas, textos cortados e estados de hover e foco.
- Textos em pt-BR, falando com "você", nas palavras do jogo (correio do jogo, nick, personagem nível 20).

## Jornada
Home → Página do item (ou do Kit) → Entrar, se ainda não entrou → Checkout → Pagamento Pix → Pedido com chat → Minhas compras.

## Telas

### 1. Página do item (fase 1)
- **Destaque:** arte grande no slot de item com o aro da qualidade, nome na cor da qualidade, etiquetas de qualidade e nível, categoria.
- **Vendedor:** "Vendido por Neru", sem selo e sem nota do vendedor (ver "Confiança na v1").
- **Preço:** "R$ 6,00", com a unidade escrita ("por pacote, à vista no Pix") e o estoque ("Em estoque" ou "Restam N").
- **Quantidade:** **[proposta]** campo de quantidade com − e +, limitado ao estoque, com o total atualizado.
- **Ação:** "Comprar agora" (laranja). No celular, **[proposta]** barra fixa embaixo com o total e o botão.
- **Avisos:** "Antes de comprar: os itens só chegam em personagens nível 20 ou mais" (componente Aviso).
- **Atributos:** o mesmo conteúdo da janelinha da vitrine, aberto na página (qualidade, tipo, uso ou para).
- **Como você recebe:** Pix → enviado no correio do jogo → entregue, com o prazo **[a confirmar]**.
- **Mais itens:** **[proposta]** uma fileira de cartões de item da mesma categoria.
- **Estado esgotado:** **[proposta]** o botão vira "Esgotado" desativado e aparece "Os vendedores repõem o estoque toda semana" (mesmo texto do estado vazio da vitrine).
- **Dados:** use itens reais da vitrine (ex.: "Pérola de Dano nível 4", R$ 18,00, Restam 3).

### 2. Home no celular
- A mesma home, adaptada a 375 px. Ordem e textos iguais.
- **[proposta]** menu em botão de três linhas; ranking em lista; Categorias em fileira com rolagem lateral; vitrine em 2 colunas; janela do Kit empilhada com a animação intacta.

### 3. Página do Kit
- A janela de couro do Kit como destaque, com as 3 peças (Roupa, Chapéu, Arma), "Separado R$ 90,00", "No kit R$ 69,99" e "Você economiza R$ 20,01".
- Cada peça com a sua arte e os seus atributos. "Comprar o kit" **[proposta: o botão da home diz "Ver o kit"]**.

### 4. Catálogo (busca e "Ver todos os itens")
- Busca no topo. Filtro por categoria com os mesmos ícones do pergaminho.
- **[proposta]** filtro por qualidade e ordenar (mais vendidos, menor preço, maior preço).
- Grade de cartões de item: 4 colunas no desktop, 2 no celular. Estado vazio como o da vitrine.

### 5. Entrar
- "Entrar com Discord" como principal e "Entrar com Google" como alternativa (escopo v1: Discord obrigatório e Google).
- "Nunca pedimos senha do jogo." O texto final sobre Discord e Google ainda está **[a confirmar]**.

### 6. Checkout
- Resumo: item, quantidade, preço e total.
- Nick do personagem, digitado **duas vezes** e igual ao do jogo ("Digite o nick duas vezes, igual ao do jogo", texto da home).
- Checkbox com as palavras do escopo: "Estou ciente que meu personagem é LV 20" (decidido pelo Gabriel em 19/11; a proposta "Meu personagem é nível 20 ou mais" não entrou).
- Aceite dos termos de compra, com link.
- "Pagar com Pix".
- **Erros:** nicks diferentes ("Os dois nicks precisam ser iguais"), checkbox desmarcado, termos não aceitos.
- Valor mínimo de R$ 5,00 **[a confirmar]**.

### 7. Pagamento Pix
- QR Code, código copia e cola com o botão "Copiar código", valor e número do pedido.
- Estados: aguardando pagamento, Pix aprovado (leva ao pedido), prazo vencido **[a confirmar o prazo]**.

### 8. Pedido com chat
- Linha do pedido: Pix aprovado → Enviado no correio do jogo → Entregue, com horários (como no mosaico da home).
- Chat com o vendedor, no estilo do GGMAX: balões como no cartão do pedido da home e o campo "Escreva para o vendedor".
- Dados: número do pedido, item, quantidade, nick, valor pago.
- "Avise em até 24 h" se algo der errado (texto da faixa de confiança).
- **[proposta]** botão "Confirmar que recebi".

### 9. Minhas compras
- Lista dos pedidos com item, data, valor e status. Clicar abre o pedido.
- Estado vazio: **[proposta]** "Você ainda não comprou nada." e o botão "Ver itens à venda".

### 10. Termos de compra, Política de reembolso, Privacidade
- Página de texto longo com índice ao lado, no desktop.
- O conteúdo é **[a confirmar com a Café]**. O escopo diz "similar ao chicostoreddt.com.br/terms": siga só a estrutura, nunca copie o texto. Use títulos de seção e um parágrafo marcado como texto provisório.

## Comum a todas
- Cabeçalho e rodapé da home. **[proposta]** quando a pessoa já entrou, o "Entrar com Discord" vira o avatar do Discord.
- Foco visível em todos os controles (anel `focus`, ou `orange-ink` na vitrine). Respeitar "reduzir movimento".
- Dados de exemplo vindos de `local/chico/catalogo.json` e das imagens já no canvas (`local/chico/canvas_assets.json`).

## Pendências com a Café (não travam o protótipo)
Prazo de entrega, valor mínimo, regra para nick errado, prazo do Pix, texto do login, termos, reembolso, privacidade, dados legais do rodapé, qualidade, nível e atributos dos itens.
