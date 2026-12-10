# Dia 0 · Lojinha do Cafezin

Data: 2026-12-01 · Tamanho: **G** · Status: **aprovado (Gabriel, 2026-12-01)** · Arquitetura revista e fechada no mesmo dia (decisões 19 a 26) · Respostas da Café às perguntas 1 a 28 registradas em 2026-12-01 (decisões 31 a 53)

> Repositório privado (`Kaina-Ribeiro/lojinha-do-cafezin`): todas as seções ficam aqui.

## Objetivo e pronto quando
Loja online de itens do DDTank (servidor DD Clássico), da Café (nick Neru). O comprador paga no Pix e recebe o item no correio do jogo, acompanhando tudo pelo chat do pedido. A urgência existe porque um concorrente já lançou um site.

**Pronto quando:**
1. Um comprador entra com Discord (ou Google), compra um item ou kit, paga um Pix de verdade (sandbox do Mercado Pago no itodev) e vê o pedido mudar para "Pix aprovado" sozinho.
2. A Neru, no painel, cadastra um item com foto, preço e estoque, vê o pedido pago, responde no chat e marca "Enviado no correio do jogo".
3. O comprador confirma o recebimento e avalia o item; a avaliação aparece na página do item.
4. Todas as telas seguem o protótipo aprovado (desktop e celular, claro e escuro).
5. A demo roda no itodev, com uma conta de teste por papel criada pelo seed, e o fluxo inteiro passa no e2e (teste de ponta a ponta).

## Tamanho
**G**: tem vários papéis (comprador, vendedora, dona), regras de negócio (nick, nível 20, prazo do Pix), estados de pedido e dinheiro.

## O que já existe
| O quê | Dono | Como usar |
|---|---|---|
| Protótipo aprovado (canvas, fases 1 a 6): https://claude.ai/artifact/LbSoS1tPm8U91nd676Uisf | Gabriel | Fonte do visual e dos textos. Cada tela tem uma prancheta `.dc.html`. |
| SPEC das telas do comprador (`docs/SPEC-telas-comprador.md`) | Gabriel | Comportamento de cada tela e as propostas já aprovadas |
| Design system: https://claude.ai/artifact/Q45QcRaVFWcDEiRK7Cm4vW | Gabriel | Tokens (cores claro/escuro, tipografia, espaçamento) e componentes |
| Checkpoint Geek (`Kaina-Ribeiro/geek-store`): Next.js 16 + Payload 3 + Postgres + Pix do Mercado Pago, já no ar no Cubeship | Gabriel | Referência, não base (decisões 20 e 21). Portamos, reescrevendo aqui sem o Payload: o Pix, o webhook, a proteção de estoque, os estados do pedido, a expiração do Pix e o limite de requisições. A estrutura do projeto e o Payload não são copiados. |
| Release-kit (`Kaina-Ribeiro/release-kit`) | Gabriel | Fluxo de branches, CI e release, igual aos outros repositórios |
| Venda atual da Café: pelo Discord e pelo WhatsApp, até 50 vendas por mês (respostas 20 e 21) | Café | Não há dado para importar na v1. Se existe lista de clientes para avisar no lançamento: sem resposta, não bloqueia nada. |
| Domínio `lojinhadocafezin.com.br`: já registrado, com DNS na HostGator e e-mail na Titan (conferido por DNS em 2026-12-01) | Café | Apontar o domínio para o Cubeship na fase 6: precisa de alguém com acesso ao painel da HostGator. |

## Glossário
| Termo | Significa | No código |
|---|---|---|
| Item | Algo do jogo à venda (cupons, pérola, pet…), vendido por unidade ou pacote | `items` |
| Kit | Um item feito de várias peças (Roupa, Chapéu, Arma), vendido junto por um preço menor. Cada peça é também um item vendido sozinho, com o mesmo estoque (decisão 45) | `items` com `kind = 'kit'` e `kit_pieces` |
| Servidor do jogo | Um servidor do DDTank (na v1, só o DD Clássico). Cada item e cada pedido pertence a um. No texto é sempre "servidor do jogo", para não confundir com a máquina onde o site roda | `game_servers` |
| Categoria | Cupons, Pérolas, Pets, Figuras, Armas, Pedras, Evolução, Cartas, Kits e Roupas (a décima, para a Roupa e o Chapéu vendidos sozinhos; decisão 51) | `categories` |
| Qualidade | Comum, Raro, Excelente, Épico (cor do nome e do aro) | `quality` (lista fixa) |
| Nível | "Nv. 4" de pérolas e itens com nível | `level` |
| Vendedor | Quem anuncia e entrega (na v1, só a Neru) | `sellers` |
| Comprador | Quem compra, com conta do Discord ou do Google | `users` (papel `buyer`) |
| Nick | Nome do personagem no jogo que recebe o item | `orders.nick` |
| Pedido | Uma compra: um item ou kit, quantidade, nick e Pix | `orders` |
| Correio do jogo | Onde o vendedor envia o item dentro do DDTank | texto, não há integração com o jogo |
| Chat do pedido | Conversa entre comprador e vendedor dentro do pedido, com os avisos de cada passo | `messages` |
| Avaliação | Estrelas de 1 a 5 e comentário, depois de entregue | `reviews` |
| Painel | A área de administração da Neru e da dona: um painel só, feito à mão (decisão 20) | `/painel` |

## Modelo de dados
> **Nomes no código (decisão 28):** este capítulo descreve o modelo com as palavras do combinado. No código, tabelas, colunas e valores ficam em inglês (`usuarios` → `users`, `precoCentavos` → `priceCents`, `pago` → `paid`). A tradução completa está em `docs/specs/2026-12-01-foundation-design.md` (D4).

```mermaid
erDiagram
  USUARIO ||--o{ PEDIDO : "compra"
  VENDEDOR ||--o{ ITEM : "anuncia"
  SERVIDOR_DO_JOGO ||--o{ ITEM : "tem"
  SERVIDOR_DO_JOGO ||--o{ PEDIDO : "recebe a entrega"
  CATEGORIA ||--o{ ITEM : "agrupa"
  ITEM ||--o{ PECA_DO_KIT : "kit tem"
  ITEM ||--o{ PECA_DO_KIT : "é peça em"
  ITEM ||--o{ PEDIDO : "é comprado em"
  VENDEDOR ||--o{ PEDIDO : "atende"
  PEDIDO ||--o{ MENSAGEM : "tem"
  PEDIDO ||--o| AVALIACAO : "recebe"
  USUARIO ||--o| VENDEDOR : "é (Neru)"
```

| Entidade | Para quê | Campos principais | Relações |
|---|---|---|---|
| `usuarios` | Contas de login (comprador, vendedor, dona) | `discordId` (único), `googleId` (único), `email`, `nomeExibicao`, `avatarUrl`, `papel` (comprador · vendedor · dona) | 1:N pedidos; 0..1 vendedor; 1:N últimos nicks |
| `servidores` | Os servidores do jogo onde a loja vende | `nome` ("DD Clássico"), `slug`, `ativo`, `ordem` | 1:N itens; 1:N pedidos |
| `ultimos_nicks` | O último nick do comprador em cada servidor do jogo, para preencher o checkout | `usuario` + `servidor` (únicos juntos), `nick` | N:1 usuário, N:1 servidor |
| `vendedores` | Perfil de quem vende | `nome` ("Neru"), `usuario`, `ativo` | 1:N itens; 1:N pedidos |
| `categorias` | As 9 categorias do protótipo, mais "Roupas" (decisão 51), e o ícone de cada uma | `nome`, `slug`, `icone`, `ordem` | 1:N itens |
| `items` | Item ou kit à venda | `tipo` (item · kit), `servidor`, `vendedor`, `categoria`, `nome`, `slug` (único dentro do servidor), `qualidade`, `nivel`, `atributos[]` (rótulo, valor), `unidadeVenda` ("pacote com 1.000", "unidade"), `precoCentavos`, `estoque` (só de item; o do kit é calculado pelas peças), `imagem`, `ativo`, `posicaoNoRanking` (vazia, ou a posição que a dona escolheu; decisão 52) | N:1 servidor, N:1 vendedor, N:1 categoria; 1:N peças do kit |
| `pecas_do_kit` | Quais itens formam um kit (decisão 45) | `kit` (item do tipo kit), `peca` (item do tipo item, do mesmo servidor do jogo), `papel` (Roupa · Chapéu · Arma), `ordem`; `kit` + `peca` únicos juntos | N:1 kit, N:1 peça |
| `pedidos` | Uma compra | `numero` (sequencial, ex.: 1187), `comprador`, `vendedor`, `servidor` (copiado do item), `item` + **cópia** do nome, preço e imagem no momento da compra, `quantidade`, `totalCentavos`, `nick`, `nivel20ConfirmadoEm`, `termosAceitos` (versão + data), `status`, `pagamento` (`provedor`, `idNoProvedor`, `qrCode`, `copiaECola`, `expiraEm`, `pagoEm`), `enviadoEm`, `entregueEm` | N:1 usuário, N:1 item, N:1 vendedor, N:1 servidor, 1:N mensagens, 0..1 avaliação |
| `mensagens` | Chat do pedido | `pedido`, `autor` (comprador · vendedor · sistema), `texto`, `criadaEm`, `lidaPeloOutroEm` | N:1 pedido |
| `avaliacoes` | Estrelas e comentário | `pedido` (único), `item`, `comprador`, `estrelas` (1 a 5), `comentario`, `visivel` | 1:1 pedido |
| `configuracoes` (global) | Textos e regras que a dona muda sem programador | `prazoEntregaMinutos`, `abreAs` e `fechaAs` (as frases de prazo e horário saem destes três, decisão 57), `valorMinimoCentavos`, `prazoPixMinutos`, `confirmacaoAutomaticaDias`, `whatsappUrl`, `discordUrl`, `dadosLegais` (razão social, CNPJ/CPF, cidade, e-mail), `termos`, `reembolso`, `privacidade` (texto + versão + data) | — |

**Login (decisão 20):** as tabelas de sessão e de contas ligadas (Discord, Google) são as do Better Auth. `discordId` e `googleId` passam a morar nelas; `usuarios` guarda o papel. O desenho exato fica na fase 2.

**Pagamento (decisão 23):** `provedor` + `idNoProvedor` no lugar de um campo só do Mercado Pago, para o provedor poder mudar sem migrar os pedidos.

**Servidor do jogo (decisão 27):** o servidor é guardado desde a v1, com um só cadastrado (DD Clássico). Estoque e preço ficam separados por servidor, porque cada item pertence a um. Toda consulta de itens passa por `getServidorAtual()`, que na v1 devolve o único servidor ativo. Quando existir o segundo, só essa função e o cabeçalho mudam.

**Kit e estoque (decisão 45, muda as decisões 15 e 22):** a Café vende as peças do kit também sozinhas, com o mesmo estoque. Por isso:
- cada peça do kit é um `item` comum, com nome, imagem, atributos, preço e estoque próprios;
- o kit não tem estoque próprio: o que resta do kit é o menor estoque entre as suas peças (uma unidade de cada peça por kit);
- vender um kit baixa o estoque de cada peça, na mesma transação da reserva; vender uma peça solta diminui o que resta do kit;
- "Separado R$ 90,00" é a soma dos preços das peças, e "No kit R$ 69,99" é o preço do kit;
- o kit continua sendo um `item` com `tipo = kit`: checkout, Pix e pedido seguem um caminho só.

As peças soltas aparecem nas categorias "Roupas" (Roupa e Chapéu) e "Armas" (Arma), decisão 51. O preço de cada peça ainda não chegou (A confirmar).

**Pode ter mais de um?**
- Itens num pedido: **não**. É um item ou kit por pedido, com quantidade, porque o protótipo aprovado não tem carrinho. Se o carrinho vier depois, o pedido ganha uma lista de linhas.
- Nick por pedido: um. Por comprador, vários ao longo do tempo: guardamos só o último de cada servidor do jogo, para preencher o campo.
- Login por usuário: Discord e Google podem ficar ligados à mesma conta se o e-mail for o mesmo.
- Vendedores: um na v1, mas cada item e cada pedido já aponta para um vendedor.
- Servidores do jogo: um na v1 (DD Clássico). Cada item pertence a exatamente um. O mesmo item do jogo em dois servidores são dois itens na loja, cada um com estoque e preço (confirmado pela Café, decisão 46).

## Dado vs código
| Item | Dado ou código | Por quê |
|---|---|---|
| Categorias e ícones | Dado | A dona pode criar uma categoria nova |
| Servidores do jogo | Dado | Um servidor novo do DDTank vira cadastro, sem programador |
| Qualidades (Comum, Raro, Excelente, Épico) | Código | Vêm do jogo; mudam o visual (cor do aro) |
| Preço, estoque, atributos, fotos | Dado | Mudam toda semana |
| Prazo de entrega, valor mínimo, prazo do Pix, horário de atendimento | Dado (`configuracoes`) | Respondidos pela Café (decisões 31 a 36); continuam editáveis no painel |
| Termos, reembolso, privacidade, dados do rodapé | Dado (`configuracoes`) | Idem; cada texto tem versão, e o pedido guarda a versão aceita |
| Regra do nível 20 e nick digitado duas vezes | Código | Regra fixa de entrega no jogo |
| Estados do pedido e quem muda cada um | Código | Máquina de estados (ver Estados) |
| Texto da caixa do nível 20 | Código | Decidido: "Estou ciente que meu personagem é LV 20" |

**Valores da loja** (respostas da Café em 2026-12-01; são o padrão de `configuracoes` no seed):

| Campo | Valor | Situação |
|---|---|---|
| `valorMinimoCentavos` | 500 (R$ 5,00) | ✅ decisão 32 |
| `prazoPixMinutos` | 15 | ✅ decisão 33 |
| `prazoEntregaMinutos` (era `prazoEntregaTexto`; a frase sai do número e do horário) | 30: "Entrega em até 30 minutos, das 9h às 23h. Fora desse horário, a partir das 9h." | ✅ decisão 48 |
| `horarioAtendimento` | todos os dias, das 9h às 23h, com fim de semana e feriado | ✅ decisão 49 |
| `avisoForaDoHorario` (sai do horário) | "Respondemos a partir das 9h" | ⚠️ decisão 49: a Café mandou uma letra só para as duas partes da pergunta 24; assumido A nas duas |
| `confirmacaoAutomaticaDias` | 3 | ✅ decisão 50 |
| `dadosLegais` | razão social "50.154.862 IGOR CARVALHO DE LIMA" · CNPJ 50.154.862/0001-47 · Rio de Janeiro · equipe@lojinhadocafezin.com.br | ✅ decisão 37 |
| `whatsappUrl`, `discordUrl` | — | ❌ a Café ainda não mandou (pergunta 8) |
| `termos`, `reembolso`, `privacidade` | — | ⏳ a Café escreve e manda (decisão 38) |

## Onde cada dado mora
- **Postgres:** tudo o que está no modelo acima, mais as sessões de login. É a única fonte da verdade.
- **Arquivos (armazenamento S3 compatível):** imagens dos itens e das peças, com miniaturas geradas no envio.
- **Navegador:** só o cookie de sessão (httpOnly) e a preferência de tema claro ou escuro.
- **Provedor do Pix (Mercado Pago na v1):** o pagamento. Guardamos só o id, o status e o código do Pix, nunca dados bancários.
- **Discord e Google:** a identidade. Guardamos id, e-mail, nome e avatar, nunca senha.

## Quem vê o quê
| Papel | Vê | Cria | Edita | Apaga |
|---|---|---|---|---|
| Visitante | Home, catálogo, item, kit, avaliações visíveis, termos | — | — | — |
| Comprador | Tudo do visitante + os próprios pedidos e o chat deles | Pedido, mensagem nos próprios pedidos, avaliação de pedido entregue | O próprio nick antes de pagar; a própria avaliação | — |
| Vendedor (Neru) | Os próprios itens, os pedidos desses itens, o chat deles, o nick e o nome do comprador | Item, kit, mensagem nos pedidos dela | Os próprios itens; o status do pedido (pago → enviado). Quem marca "entregue" é o comprador (decisão 35) | Desativa o próprio item (não apaga) |
| Dona (Café; Gabriel como suporte) | Tudo, incluindo configurações e usuários | Tudo | Tudo, incluindo textos legais e o cancelamento ou reembolso de pedido | Esconde avaliação; desativa usuário |

E-mail do comprador: só a dona vê. A vendedora vê o nome do Discord e o nick, que bastam (decisão 44).

## Estados
```mermaid
stateDiagram-v2
  [*] --> aguardando_pagamento: comprador clica em Pagar com Pix (reserva o estoque)
  aguardando_pagamento --> pago: webhook do Mercado Pago confirma
  aguardando_pagamento --> expirado: prazo do Pix acaba (devolve o estoque uma vez)
  pago --> enviado: vendedor marca "Enviado no correio do jogo"
  enviado --> entregue: comprador clica em "Confirmar que recebi", ou sozinho depois de 3 dias (a dona pode marcar, como suporte)
  pago --> cancelado: dona cancela e reembolsa
  enviado --> cancelado: dona cancela e reembolsa
  entregue --> [*]
  expirado --> [*]
  cancelado --> [*]
```
- Cada transição grava a data (`pagoEm`, `enviadoEm`, `entregueEm`) e cria uma mensagem de sistema no chat ("Pix aprovado 14:02").
- A mudança é condicional ao estado atual (`UPDATE … WHERE status = 'aguardando_pagamento'`). Assim, pagar e expirar ao mesmo tempo nunca acontecem os dois: a lição do estoque que voltava duas vezes na Checkpoint Geek.
- A avaliação só abre em `entregue`.
- **Pix pago depois de expirado** (decisão 18): se ainda há estoque, reserva de novo e o pedido vai para `pago`. Se não há, vai para `pago_sem_estoque`, que só a dona vê, com um alerta no painel para reembolsar.
- Quem marca "entregue" é o comprador, em "Confirmar que recebi" (decisão 35). A vendedora não marca. A dona continua podendo marcar como suporte [proposta do Gabriel, a Café não pediu]. Se o comprador não clicar, o pedido vira `entregue` sozinho 3 dias depois de `enviadoEm` (decisão 50), pela mesma rotina interna que expira o Pix, com uma mensagem de sistema no chat. A avaliação abre do mesmo jeito.
- **Nick errado** (decisão 34): se o comprador avisar antes do envio, a loja corrige; depois de enviado, não há reembolso. Quem corrige é a dona, no pedido, pelo painel (decisão 62).

## Regras de tempo e dinheiro
- **Dinheiro:** inteiro em centavos (`precoCentavos`, `totalCentavos`), sem arredondamento: total = preço × quantidade. Na tela fica "R$ 18,00". (A Checkpoint Geek usa número decimal; aqui mudamos para centavos.)
- **Datas:** UTC no banco, `America/Sao_Paulo` na tela ("Hoje, 14:02").
- **Prazos:**
  - Pix: 15 minutos (dado, decisão 33). ⚠️ O Mercado Pago só aceita vencimento entre 30 minutos e 30 dias. Então o pedido expira no site em 15 minutos e devolve o estoque, mas o código do Pix ainda pode ser pago no banco até os 30. Um pagamento nesse intervalo cai na regra do "Pix pago depois de expirado" (decisão 18). [proposta para a fase 3: cancelar a cobrança no provedor quando o pedido expira, para fechar esse intervalo; não conferido]
  - "Avise em até 24 h" depois de entregue: texto da faixa de confiança.
  - Prazo de entrega: até 30 minutos dentro do horário de atendimento; de madrugada não há garantia (decisão 31).
  - Valor mínimo por compra: R$ 5,00 (decisão 32).
  - Atendimento do chat: das 9h às 23h (decisão 36).
- **Expiração do Pix (mantida na revisão, decisão 22):** é conferida ao abrir o pedido e por uma rotina dentro do próprio app a cada minuto, porque o Cubeship não tem cron (lição da Checkpoint Geek). Uma rota protegida `/api/cron` fica pronta para um cron externo, se a hospedagem tiver. Rodar a rotina em duas cópias do app é seguro: cada mudança é um `UPDATE` condicional.

## Volume e velocidade
A Café vende hoje até 50 por mês, pelo Discord e pelo WhatsApp (respostas 20 e 21, 2026-12-01). A faixa de 50 a 500 pedidos por mês abaixo continua como teto de planejamento: o site nasce com folga.
- **Ranking da home (decisões 40 e 52):** "vendas na semana" e "subiu ou desceu" são de verdade, contados pelos pedidos pagos do site nos últimos 7 dias contra os 7 dias anteriores. Sai de uma consulta em `pedidos`, sem tabela nova. Enquanto não há vendas, aparecem os itens que a dona escolheu (`posicaoNoRanking`). [proposta do Gabriel para a mistura: os itens com venda na semana vêm primeiro, e as posições que sobram são preenchidas pelos escolhidos, na ordem dela]
- **Em 1 ano (no teto):** cerca de 6 mil pedidos, 60 mil mensagens de chat, 300 itens e 3 mil usuários.
- **Pico:** 50 pessoas ao mesmo tempo, por exemplo num lançamento.
- **Metas:**
  - home, item e catálogo abrem em menos de 1 s, com páginas geradas e revalidadas quando o item muda;
  - o QR do Pix aparece em menos de 3 s;
  - uma mensagem do chat aparece para o outro lado em até 5 s.
- **Chat:** atualiza a cada 4 s só com a página do pedido aberta. No volume acima isso basta, sem servidor de tempo real.
- **Aviso fora do site (decisão 24):** quando o pedido fica pago, a Neru recebe uma mensagem no Discord. Ninguém fica olhando a página do pedido.

**Se crescer** (estimativa de 2026-12-01, **não medida**; o teste de carga da fase 6 troca o "acho" por número, decisão 26):

| Volume | Pedidos por dia | O que muda |
|---|---|---|
| Hoje: 50 a 500/mês | 2 a 17 | Nada: um servidor, com folga |
| 10×: 5.000/mês | cerca de 170 | Nada no código. O limite é a entrega manual: a Neru não envia 170 pedidos por dia sozinha, então entram mais vendedores (o modelo já aponta item e pedido para um vendedor) |
| 100×: 50.000/mês | cerca de 1.700 | Servidor maior ou AWS São Paulo, 2 cópias do app, chat em tempo real. Trocas de dias, sem reescrever |
| Acima disso | — | Redesenhar, com a loja pagando a conta |

O que quebra primeiro:
1. a entrega manual (perto de 5.000 pedidos por mês);
2. o servidor único: se cai, a loja cai (por isso o backup com teste de restauração, decisão 25);
3. o chat a cada 4 s (perto de 1.000 pedidos abertos ao mesmo tempo);
4. a publicação manual de cerca de 7 minutos.

**Teste de carga (fase 6):** 500 pessoas ao mesmo tempo (10 vezes o pico) no itodev, contra as metas acima. O resultado é anotado aqui.

**Resultado (10/12/2026, tarefa 6.3, `pnpm load:itodev`):** a loja aguenta o pico de 50 pessoas dentro das metas. Ela cede **entre 100 e 150 pessoas ao mesmo tempo**, e não chegou aos 500.

👉 **Depois da tarefa 6.4 (páginas guardadas), a loja chega às 500 pessoas dentro das metas:** páginas p95 0,56 s, Pix 2,15 s, chat 2,71 s (10/12/2026, detalhes no fim desta seção).
- **Como foi:**
  - entraram 50 pessoas por minuto: 70% navegando, 15% com a tela do Pix aberta e 15% com o chat aberto;
  - a carga foi parada aos 3 minutos, com cerca de 150 pessoas, no primeiro ponto que cedeu;
  - os tempos foram medidos de um computador no Brasil e incluem a internet até o servidor (cerca de 0,13 s por ida e volta).

| Meta | Até 14 pessoas | Rampa de 0 a 150 pessoas (p95) | Passou? |
|---|---|---|---|
| Páginas em menos de 1 s | 0,80 s | **1,69 s**; com ~140 pessoas, a home levava de 1,2 a 2,4 s | ✅ no pico de 50 · ❌ acima de ~100 |
| QR do Pix em menos de 3 s | 0,47 s | 1,42 s | ✅ |
| Mensagem do chat em até 5 s (consulta a cada 4 s) | 0,22 s | 1,32 s | ✅ |
| Erros | 0 | 0 em 3.265 pedidos | ✅ |

- **CPU e memória** (1 núcleo = 100%; o servidor tem 6 núcleos e 12,5 GB):

  | Pessoas | App da loja | Banco | Servidor inteiro |
  |---|---|---|---|
  | 0 (antes) | 1% · 126 MB | 0% · 38 MB | 3% · 5,8 GB |
  | ~50 | 55% · 416 MB | 12% | — |
  | ~75 | 78% · 494 MB | 19% | — |
  | ~125 | 104% · 550 MB | 28% | 32% · 6,3 GB |
  | ~150 (parada) | 112% · 562 MB | 29% | — |

- **O primeiro ponto que cedeu:** o app encheu 1 núcleo, porque o Next.js monta as páginas numa linha só de trabalho. A partir daí as páginas passaram de 1 s. A memória, o banco e o servidor tinham folga.
- **Por que tão cedo:**
  - cada página da loja é montada a cada visita, sem cache entre visitas (decisão da tarefa 1.5);
  - sem carga, a home já gasta cerca de 0,65 s no servidor e pesa 225 KB; o catálogo e o item gastam cerca de 0,3 s;
  - a meta acima pede "páginas geradas e revalidadas", e isso ainda não existe.
- **Vizinhos de produção:** nenhum ficou 2× mais lento na rampa (o mais lento, 937 ms). Uma segunda rodada, de confirmação com 50 pessoas, foi parada pelo freio com só 14 pessoas: o `checkpoint-geek` respondeu em 591 ms, e o normal era 295 ms. Pode ser oscilação dele, mas isso não foi provado.
- **Para chegar aos 500:** guardar as páginas públicas (home, catálogo, item, kit) entre visitas, renovando quando um item muda. Uma segunda cópia do app ajudaria menos, porque o servidor é dividido. Feito na tarefa 6.4 (abaixo).

**Páginas guardadas (10/12/2026, tarefa 6.4):** a home, o catálogo (com seus filtros), a página de cada item e a do kit agora são montadas na primeira visita e guardadas na memória do servidor. As visitas seguintes recebem a página pronta, sem ler o banco. Medido no computador do Gabriel, com um build de produção (sem a internet no meio):

| Página | Antes (por segundo) | Depois (por segundo) |
|---|---|---|
| Home | 27 a 46 | 657 |
| Catálogo | 48 a 85 | 1.314 |
| Item | 104 | 1.078 |
| Kit | — | 1.190 |

- **Quando a página guardada é refeita:** logo depois de qualquer gravação do site que ela mostra: item ou kit salvo, preço, estoque, mostrar ou esconder, pedido criado, Pix pago, Pix expirado ou pedido cancelado (o estoque volta), avaliação nova, editada ou escondida, dados da loja e "mais vendidos". A visita seguinte já vê a mudança.
- **Quanto pode atrasar:** no máximo 60 s, e só no que muda sem uma gravação do site: a janela de 7 dias das "vendas na semana" e uma mudança feita direto no banco.
- **No navegador:** o navegador não guarda a página por conta própria. O Next.js guarda por 5 minutos as páginas que já baixou para trocar de página rápido; o site pede a página de novo ao servidor quando essa cópia pode ter mais de 60 s, ou quando a própria pessoa mudou algo que a página mostra (uma avaliação).
- **Quem está logado** não faz parte da página guardada: o cabeçalho pergunta ao servidor depois que a página chega (o lugar da conta fica vazio por um instante). Pedido, chat, Pix, checkout, login e painel continuam montados a cada visita, como antes.
- **Limites:** a memória guardada é de no máximo 50 MB e começa vazia a cada deploy ou reinício. Duas cópias do app teriam duas memórias: aí seria preciso um cache dividido.
- **Teste de carga de novo (10/12, 13h39–13h52, com o sim do Gabriel):** ✅ a rampa chegou às 500 pessoas e nenhum freio disparou. Os números são do teste todo (13 min, todos os degraus), medidos do computador do Gabriel, com a internet no meio:

  | O quê | Meta | p95 |
  |---|---|---|
  | Páginas (home, catálogo, item) | < 1 s | **0,56 s** (p99 1,06 s) |
  | Tela do Pix | < 3 s | 2,15 s |
  | Chat (mensagens novas) | < 5 s | 2,71 s |
  | Pedidos com erro | < 1 em 5 | 0,04% (23 de 56.108) |
  | Vizinhos de produção | nunca 2× mais lentos | 393 ms (antes do teste: 131 a 341 ms) |

  | Pessoas | App (CPU · memória) | Banco | Servidor inteiro (6 núcleos) |
  |---|---|---|---|
  | ~50 | 26% · 204 MB | 2% | 10% |
  | ~250 | 79% · 408 MB | 8% | 21% |
  | ~360 | 108% · 435 MB | 12% | 31% |
  | ~500 | 134% · 457 MB | 14% | 54% |

  - **O que cede primeiro agora:** o app enche 1 núcleo perto das 350 pessoas, mas as páginas da loja saem prontas da memória. Quem sente são as telas montadas a cada visita, com login (Pix e chat): a mediana fica em ~0,7 s e o p95 sobe para 2,2–2,7 s, ainda dentro das metas. Uma página avulsa pedida do PC durante o teste levou de 0,51 a 0,74 s, com picos de 1,04 a 1,09 s entre 450 e 500 pessoas.
  - **O que atrapalhou durante o teste:**
    - às 13h42 (~105 pessoas), outra sessão fez um deploy do site no itodev. O container novo começou com a memória de páginas vazia e o seed de novo, e houve 1 pedido que passou do tempo. O app não registrou erro; as outras 22 respostas sem 200 foram, provavelmente, a troca do container, mas isso não foi provado;
    - das 13h46 às 13h50, um build do comanda (itodev) levou o servidor inteiro a 67%.
  - **A primeira rodada (13h33) foi parada pelo freio com 46 pessoas:** o k6 não pedia compressão (gzip). Ele baixava a home inteira (225 KB em vez de 27 KB) e media os vizinhos sem gzip, contra uma medida de antes feita com gzip. O `checkpoint-geek` deu 546 ms, contra 272 ms. O script agora pede gzip, como um navegador. Os tempos da 6.3 também foram medidos sem gzip; a CPU do app, não.

## Infra
**Arquitetura (fechada em 2026-12-01, decisões 19 a 26):** um "monólito simples". O cuidado vai para o que é caro de mudar depois (dados, regras de dinheiro, provedor do Pix); o resto é a peça mais simples que resolve.

`Comprador → app Next.js → Postgres` · `Mercado Pago → webhook → pedido pago → aviso no Discord da Neru`

- **Peças:**
  - **um app Next.js só**, com a loja, o painel e a API juntos (decisão 19);
  - **Postgres com Drizzle** (a biblioteca de banco já usada na NPAC), sem Payload (decisão 20);
  - **login com Better Auth**: Discord e Google, sessões no Postgres (decisão 20);
  - **um painel só**, feito à mão em `/painel`, para a Neru e para a dona (decisão 20);
  - **Pix atrás de uma peça trocável**: o resto do código chama `criarPix` e `buscarPagamento` sem saber que é Mercado Pago (decisão 23);
  - **regras de negócio em funções próprias** (`features/catalog/server/stock.ts`, `features/orders/`, `features/payments/`), separadas das telas. Se um dia a API precisar sair do app, elas mudam de lugar sem reescrever.
- **Sem API automática:** sem o Payload, não existe rota de dados gerada sozinha. Cada rota confere o acesso com as funções de `features/auth/domain/access.ts`, e há um teste por linha de "Quem vê o quê".
- **Ambientes:**
  - local: Postgres no Docker, igual à produção;
  - itodev: demo no Cubeship, com sandbox do Mercado Pago e seed com uma conta por papel. É o playground: pode ser apagado e recarregado;
  - produção: Cubeship (decisão 16), **separada do itodev** (decisão 25): banco próprio, backup diário guardado fora do servidor e um teste de restauração antes de abrir a loja.
- **Deploy:** release-kit. Branch → PR para `release/*` → CI → itodev. Produção só com o sim do Gabriel.
- **Segredos:** `BETTER_AUTH_SECRET`, `DATABASE_URL`, `MP_ACCESS_TOKEN` e `MP_WEBHOOK_SECRET`, `DISCORD_CLIENT_ID/SECRET`, `GOOGLE_CLIENT_ID/SECRET`, `DISCORD_WEBHOOK_PEDIDOS` (aviso da Neru), `CRON_SECRET`, credenciais do armazenamento S3. Um checklist do que o Gabriel cria vem antes da fase de login e da fase do Pix.
- **Cubeship hoje (conferido em 2026-12-01):**
  - um servidor só, com 6 núcleos, 12,5 GB de RAM e 207 GB de disco, dividido com outros 6 projetos;
  - já separa banco de itodev e de produção em outro projeto (NPAC), então a decisão 25 cabe;
  - faz backup do Postgres num dump consistente; **onde o dump fica guardado não foi conferido**;
  - **não tem armazenamento de arquivos configurado**: o das imagens precisa ser criado na fase 1 (no próprio Cubeship ou um S3 externo).
- **No ar e saudável:**
  - `/api/health` responde 200 com o banco conectado e o container de pé há mais de 1 min;
  - o webhook do Mercado Pago responde 200 no teste do painel deles;
  - o smoke de checkout passa.
- **Marco:** primeiro a demo no itodev, para validar com a Café; depois produção.

## Decisões
| # | Decisão | Motivo | Quem decidiu | Quando | Conceito do guia |
|---|---|---|---|---|---|
| 1 | ~~Base técnica copiada da Checkpoint Geek (Next.js + Payload + Postgres + Pix do Mercado Pago)~~ **Substituída pelas decisões 20 e 21.** Continuam: Next.js, Postgres e Pix do Mercado Pago | O "70% pronto" não se confirmou: 4 das 9 coleções eram de games, e pedidos e login mudavam bastante | Gabriel | 2026-12-01 | `c-arquitetura/11-custo-e-hospedagem` |
| 2 | Repositório privado `Kaina-Ribeiro/lojinha-do-cafezin` | — | Gabriel | 2026-12-01 | — |
| 3 | Telas e textos = protótipo aprovado (fases 1 a 6, home responsiva) | Aprovado tela a tela | Gabriel | 2026-11-18 a 23 | — |
| 4 | Login com Discord (principal) e Google, sem senha | Escopo v1 | Gabriel | escopo v1 | `c-arquitetura/05-autenticacao-autorizacao` |
| 5 | Pagamento só por Pix | Escopo v1 e o texto da FAQ | Gabriel | escopo v1 | — |
| 6 | Nick digitado duas vezes e a caixa "Estou ciente que meu personagem é LV 20" | Evitar entrega errada | Gabriel | 2026-11-19 | `a-modelagem/07-estados` |
| 7 | Um item ou kit por pedido, com quantidade (sem carrinho) | Fluxo aprovado no protótipo | Gabriel | 2026-11-19 | `a-modelagem/02-relacoes` |
| 8 | Sem "vendedor verificado" nem nota do vendedor na v1; a credibilidade é da loja | A loja ainda não pode verificar ninguém | Café | 2026-11-18 | — |
| 9 | Avaliações discretas, estrelas de 1 a 5, só depois de entregue, feitas no pedido | — | Gabriel | 2026-11-19 | — |
| 10 | Só a Neru vende na v1 ("em breve abrimos vagas para novos vendedores") | — | Café | 2026-11-18 | — |
| 11 | Não esperar as respostas da Café: o que está pendente entra como dado editável no painel, com um padrão | Velocidade | Gabriel | 2026-12-01 | `a-modelagem/04-dado-vs-codigo` |
| 12 | Tema claro (padrão) e escuro, com o botão sol/lua | Protótipo | Gabriel | 2026-11-18 | — |
| 13 | Dinheiro em centavos inteiros | Sem erro de arredondamento no total | Gabriel | 2026-12-01 | `a-modelagem/05-tipos-dinheiro-datas` |
| 14 | Chat do pedido atualiza a cada 4 s, sem tempo real | Simples e suficiente no volume previsto | Gabriel | 2026-12-01 | `c-arquitetura/10-volume-e-desempenho` |
| 15 | Kit é um `item` com `tipo = kit` e peças dentro. **A decisão 45 mudou as peças e o estoque:** cada peça é um item, e o kit não tem estoque próprio | Um caminho só para checkout, Pix e pedido | Gabriel | 2026-12-01 | `a-modelagem/01-entidades-e-ids` |
| 16 | Hospedagem: itodev e lançamento no Cubeship atual; AWS São Paulo acima de ~1.000 pedidos por mês | Custo marginal quase zero, lançamento mais rápido | Gabriel | 2026-12-01 | `c-arquitetura/11-custo-e-hospedagem` |
| 17 | "Perguntas" públicas na página do item ficam fora da v1 | O chat do pedido cobre as dúvidas | Gabriel | 2026-12-01 | — |
| 18 | Estado `pago_sem_estoque` para Pix pago depois de expirado, sem estoque | O dinheiro entrou e o item acabou: a dona precisa reembolsar | Gabriel (aprovou o plano) | 2026-12-01 | `a-modelagem/07-estados` |
| 19 | Um app Next.js só: loja, painel e API juntos, sem API separada | Um build e uma publicação para quem trabalha sozinho; separar custaria 1 a 2 semanas sem resolver problema de hoje. Rever se vier aplicativo de celular, integração de vendedores ou outro programador só nas telas | Gabriel | 2026-12-01 | `c-arquitetura/11-custo-e-hospedagem` |
| 20 | Sem Payload: Postgres com Drizzle, login com Better Auth e um painel só, feito à mão | A Checkpoint Geek já tinha dois painéis (o do Payload e um próprio), a parte de dinheiro contornava o Payload com SQL direto e o login era feito à mão. O coração da Lojinha é pedido, Pix e chat, não cadastro de conteúdo | Gabriel | 2026-12-01 | `c-arquitetura/05-autenticacao-autorizacao` |
| 21 | Começar limpo e portar da Checkpoint Geek só o Pix, o webhook, a proteção de estoque, os estados do pedido, a expiração e o limite de requisições | Consequência da decisão 20: as telas, as entidades e o login são outros; o que vale levar são os padrões já testados | Gabriel | 2026-12-01 | — |
| 22 | Mantidas na revisão de arquitetura: chat a cada 4 s (14), kit como `item` com estoque próprio (15; o estoque do kit mudou na decisão 45), Cubeship no lançamento (16) e a rotina interna de expiração do Pix | São baratas de trocar depois e bastam no volume previsto; tempo real, fila e outro servidor só resolvem problema de perto de 100 vezes o volume | Gabriel | 2026-12-01 | `c-arquitetura/10-volume-e-desempenho` |
| 23 | Pix atrás de uma peça trocável (`criarPix`, `buscarPagamento`); o pedido guarda `provedor` + `idNoProvedor`. Ler os termos do Mercado Pago **antes da fase 3**, não na fase 6 | O Mercado Pago pode recusar item virtual de jogo; trocar por Asaas ou Efí passa a mexer em um arquivo | Gabriel | 2026-12-01 | — |
| 24 | Aviso fora do site: pedido pago → mensagem no Discord da Neru | Ninguém fica olhando a página do pedido; vale mais que tempo real no chat. O canal foi confirmado pela Café (decisão 43) | Gabriel | 2026-12-01 | — |
| 25 | Produção separada do itodev: banco próprio, backup diário fora do servidor e teste de restauração antes de abrir | O itodev é apagado e recarregado à vontade; produção tem dinheiro de verdade num servidor único | Gabriel | 2026-12-01 | `c-arquitetura/11-custo-e-hospedagem` |
| 26 | Teste de carga na fase 6: 500 pessoas ao mesmo tempo (10 vezes o pico) no itodev | Trocar a estimativa de capacidade por um número medido | Gabriel | 2026-12-01 | `c-arquitetura/10-volume-e-desempenho` |
| 27 | A loja não fica presa a um servidor do DDTank: `servidores` entra no modelo desde a v1, com `items` e `pedidos` apontando para um servidor do jogo e o último nick guardado por servidor. A v1 sai só com o DD Clássico e **sem a tela de troca** | Vai abrir um servidor novo de DDTank. Guardar o servidor agora é uma coluna; depois seria migrar pedidos e trocar endereços que já circulam | Gabriel | 2026-12-01 | `a-modelagem/02-relacoes` |
| 28 | Código em inglês: identificadores, arquivos, tabelas, colunas, valores de status, comentários e documentos novos. Ficam em português os textos da tela, os endereços das páginas (`/itens`, `/painel`) e os documentos aprovados com a Café. O servidor do DDTank é sempre `gameServer`, nunca `server` sozinho | Base fácil de manter e bem documentada. O comprador só vê texto e endereço, que seguem o protótipo | Gabriel | 2026-12-01 | — |
| 29 | Código organizado por recurso: `src/features/<recurso>/` com `components`, `domain` e `server`; `src/app` só com rotas finas; as regras de importação são conferidas pelo lint e por testes | Abrir uma pasta e ver tudo de um assunto. A `lib` da Checkpoint Geek virou uma gaveta com 20 arquivos | Gabriel | 2026-12-01 | — |
| 30 | App na raiz do repositório, sem `apps/web` nem workspace | Um `package.json` só. O plano marcava `apps/web` como proposta; virar workspace depois é mover uma pasta | Gabriel (aprovou o design da base) | 2026-12-01 | — |
| 31 | Prazo de entrega: até 30 minutos dentro do horário de atendimento. De madrugada (3h, 4h) não há garantia (pergunta 1, resposta D) | A Café não consegue olhar os pedidos de madrugada | Café | 2026-12-01 | `a-modelagem/04-dado-vs-codigo` |
| 32 | Valor mínimo por compra: R$ 5,00 (pergunta 2A) | — | Café | 2026-12-01 | `a-modelagem/05-tipos-dinheiro-datas` |
| 33 | O Pix vence em 15 minutos (pergunta 3B). No site o pedido expira em 15 e devolve o estoque; a cobrança no Mercado Pago vence em 30, que é o mínimo que ele aceita | Resposta da Café. O limite do Mercado Pago foi conferido na documentação dele em 2026-12-01 | Café (o prazo) · Gabriel (aprovar o tratamento dos 30 minutos) | 2026-12-01 | `a-modelagem/05-tipos-dinheiro-datas` |
| 34 | Nick errado: se o comprador avisar antes do envio, a loja corrige; depois de enviado, não há reembolso (pergunta 4A) | — | Café | 2026-12-01 | `a-modelagem/07-estados` |
| 35 | Quem marca "entregue" é o comprador, em "Confirmar que recebi" (pergunta 5A). A vendedora só marca "enviado" | — | Café | 2026-12-01 | `a-modelagem/07-estados` |
| 36 | Atendimento do chat: das 9h às 23h (pergunta 6). O aviso fora do horário ficou sem resposta | — | Café | 2026-12-01 | — |
| 37 | Rodapé com os dados do MEI: "50.154.862 IGOR CARVALHO DE LIMA", CNPJ 50.154.862/0001-47, Rio de Janeiro, equipe@lojinhadocafezin.com.br (pergunta 7) | A lei pede nome e CNPJ de quem vende | Café | 2026-12-01 | — |
| 38 | Termos de compra, reembolso e privacidade: a Café escreve e manda (pergunta 9A) | — | Café | 2026-12-01 | — |
| 39 | Texto do login aprovado: "Entre com Discord ou Google. Um clique, sem criar senha. Nunca pedimos senha do jogo." (pergunta 10A) | — | Café | 2026-12-01 | — |
| 40 | O ranking da home é de verdade: "vendas na semana" e "subiu ou desceu" contados pelas vendas do site (pergunta 12A) | — | Café | 2026-12-01 | `c-arquitetura/10-volume-e-desempenho` |
| 41 | O Pix cai numa conta do Mercado Pago no CNPJ/MEI da loja, que a Café vai abrir (pergunta 13B) | Separa o dinheiro da loja do pessoal | Café | 2026-12-01 | — |
| 42 | Endereço do site: `lojinhadocafezin.com.br` (pergunta 14A). O domínio já está registrado | — | Café | 2026-12-01 | — |
| 43 | Aviso de pedido pago: mensagem no Discord (pergunta 15A). Confirma a decisão 24 | A Café já fica no Discord | Café | 2026-12-01 | — |
| 44 | A vendedora não vê o e-mail do comprador: o nome do Discord e o nick bastam (pergunta 16A) | — | Café | 2026-12-01 | `c-arquitetura/05-autenticacao-autorizacao` |
| 45 | As peças de um kit também são vendidas sozinhas, com o mesmo estoque: vendeu o kit, a peça solta acaba (pergunta 17B). **Muda as decisões 15 e 22:** o kit deixa de ter estoque próprio, e cada peça passa a ser um item (ver "Kit e estoque" no Modelo de dados) | Resposta da Café. O desenho no modelo de dados é do Gabriel | Café (a regra) · Gabriel (aprovar o modelo) | 2026-12-01 | `a-modelagem/02-relacoes` |
| 46 | No servidor novo do DDTank a loja vende os mesmos itens, com estoque e preço separados por servidor (pergunta 18A), e com as mesmas regras do DD Clássico: nível 20, prazo de entrega e valor mínimo (pergunta 19A). Confirma a decisão 27; `configuracoes` continua global | — | Café | 2026-12-01 | `a-modelagem/02-relacoes` |
| 47 | Os termos partem de que o DDTank não tem regra contra vender item por dinheiro real: a Café informa que não tem e que nunca deu problema (pergunta 22A). **Não conferido** nos termos da 7road | — | Café | 2026-12-01 | — |
| 48 | Texto do prazo de entrega: "Entrega em até 30 minutos, das 9h às 23h. Fora desse horário, a partir das 9h." (pergunta 23A) | Fecha a decisão 31 | Café | 2026-12-01 | `a-modelagem/04-dado-vs-codigo` |
| 49 | O atendimento das 9h às 23h vale todos os dias, com fim de semana e feriado. Fora desse horário o chat mostra "Respondemos a partir das 9h" (pergunta 24A). ⚠️ A pergunta tinha duas partes e veio uma letra só: assumido A nas duas | — | Café | 2026-12-01 | — |
| 50 | Pedido enviado e não confirmado vira "entregue" sozinho depois de 3 dias (pergunta 25A) | Senão o pedido fica aberto para sempre | Café | 2026-12-01 | `a-modelagem/07-estados` |
| 51 | Peças do kit vendidas sozinhas: a Arma aparece em "Armas"; a Roupa e o Chapéu, numa categoria nova, "Roupas" (pergunta 26A). A loja passa a ter 10 categorias | — | Café | 2026-12-01 | `a-modelagem/04-dado-vs-codigo` |
| 52 | No lançamento, sem vendas, o ranking "Mais vendidos" mostra os itens que a dona escolher, até ter vendas (pergunta 27A) | O ranking de verdade (decisão 40) começa vazio | Café | 2026-12-01 | — |
| 53 | O apontamento do domínio na HostGator é feito pela Café, com um passo a passo do Gabriel (pergunta 28A). Ninguém passa a senha da HostGator | — | Café | 2026-12-01 | — |
| 54 | Print no chat do pedido: só foto (JPEG, PNG ou WebP), colada com Ctrl+V ou escolhida no celular. Sem PDF e sem vídeo. A foto é privada: só o comprador do pedido, a vendedora dele e a dona abrem, nunca pelo endereço público `/imagens`. O tipo é conferido pelos bytes do arquivo, não pelo nome | O print do correio do jogo resolve a maior parte das dúvidas de entrega | Gabriel | 2026-12-03 | — |
| 55 | No chat do pedido ninguém edita, apaga, reage ou responde citando. As mensagens só se acumulam | A conversa é a prova numa disputa | Gabriel | 2026-12-03 | — |
| 56 | Desenho do painel aprovado: `prototipo/painel/`. Cada tela parece com o que ela muda: o pedido é uma carta do correio do jogo, os itens são a bolsa do jogo, o formulário fica ao lado do card da loja e o prazo é a frase que o comprador lê | O primeiro desenho, uma tabela branca, foi recusado pelo Gabriel como "simples, sem graça". Ele pediu "profissional, premium e bonito" | Claude, por delegação do Gabriel | 2026-12-03 | — |
| 57 | O prazo de entrega é um número de minutos. As frases de prazo e horário saem dele e das horas em que a loja abre e fecha; ninguém digita frase. Com 30, 9 e 23, são as palavras exatas das decisões 48 e 49 | A frase e o número nunca dizem coisas diferentes | Claude, por delegação do Gabriel | 2026-12-03 | `a-modelagem/04-dado-vs-codigo` |
| 58 | O pedido pago mostra "Enviar até" com a hora, e "atrasado" depois dela. Só contam os minutos com a loja aberta: pago às 3:10, enviar até 9:30 | A Neru sabe qual carta mandar primeiro, e a loja não promete nada para a noite (decisão 31) | Claude, por delegação do Gabriel | 2026-12-03 | — |
| 59 | Antes de marcar como enviado, o painel pergunta ("Você já mandou 5 pacotes para MestreYuri?") | Não dá para desfazer, e o comprador é avisado na hora | Claude, por delegação do Gabriel | 2026-12-03 | — |
| 60 | O pedido com mensagem do comprador que a loja ainda não leu mostra "Mensagem nova". A marca some quando a conversa é aberta | Sem ela, a pergunta do comprador só aparece para quem abrir o pedido | Claude, por delegação do Gabriel | 2026-12-03 | — |
| 61 | Até o Pix do Mercado Pago (tarefa 3.4), a devolução é feita à mão: a dona devolve o valor pelo Mercado Pago e marca "Já devolvi" | O pedido pago sem estoque (decisão 18) e o cancelado precisam de um fim antes da 3.4 | Claude, por delegação do Gabriel | 2026-12-03 | — |
| 62 | "Corrigir o nick" no pedido: só a dona, só antes do envio e digitado duas vezes, como no checkout (decisão 6). O chat ganha a linha "Nick corrigido de X para Y" | Fecha a decisão 34. O comprador vê a troca, e a conversa continua valendo como prova (decisão 55) | Claude, por delegação do Gabriel | 2026-12-03 | — |
| 63 | O caminho para o painel é o menu da conta no site: "Painel", com o número de cartas para enviar. Para a Neru ele fica no lugar de "Minhas compras"; a dona tem os dois. Depois de entrar, as duas caem em `/painel`, a não ser que tenham vindo de outra página | A Neru vende e não compra na loja | Claude, por delegação do Gabriel | 2026-12-03 | — |
| 64 | O nick corrigido num pedido pago e ainda não enviado manda um segundo aviso no Discord da Neru, com o nick novo e o antigo. Antes do Pix não manda: o primeiro aviso já sai certo. Depois do envio o nick não muda mais | O primeiro aviso já saiu com o nick errado, e a Neru poderia mandar o item para ele (completa as decisões 24 e 34) | Claude, por delegação do Gabriel | 2026-12-03 | — |
| 65 | Cada conta tem no máximo 1 pedido esperando o Pix (antes eram 3). Quem deixa 2 Pix vencerem em 24 horas fica sem pedir até o mais antigo dos dois fazer 24 horas. Não há teto de quantidade nem de valor por pedido | Sem isso, uma conta grátis pede o estoque inteiro, não paga e pede de novo quando vence: o item fica "esgotado" sem ninguém comprar (auditoria de 2026-12-09, X01). Um teto de unidades travaria os itens baratos (o pedido mínimo pede dezenas de unidades) e não protege os raros (estoque 1); um teto de valor barraria compras altas de verdade | Café (1 por vez, sem teto de valor); Gabriel (os 2 vencidos) | 2026-12-09 | — |

## A confirmar
| Suposição | Quem confirma | O que fica bloqueado |
|---|---|---|
| ⚠️ O Mercado Pago aceita venda de itens virtuais de jogo numa conta de MEI | Gabriel (ler os termos do MP) **antes da fase 3** (decisão 23) | A fase 3 e a produção. Se não aceitar, a fase 3 já nasce com outro provedor do Pix (Asaas, Efí) |
| A Café abre a conta do Mercado Pago no CNPJ (decisão 41) e passa as credenciais de produção | Café, com o checklist do Gabriel antes da fase 3 | Pix real em produção (o itodev usa o sandbox) |
| Pix de 15 minutos com cobrança de 30 no Mercado Pago (decisão 33): aceitar o intervalo ou cancelar a cobrança no provedor quando o pedido expira | Gabriel, na fase 3 | Nada na demo. Define um detalhe da tarefa 3.4 |
| Texto da mensagem de sistema quando o pedido vira entregue sozinho (decisão 50). Não está no protótipo | Gabriel | Nada até a fase 4 (chat) |
| Preço de cada peça do kit vendida sozinha (segunda parte da pergunta 26, sem resposta) | Café | Vender as peças soltas. Até lá, a Roupa e o Chapéu do Kit Bakufu ficam no seed como itens inativos, a R$ 30,00 cada [valor inventado para a demo]; a Arma é a "Super Faca do Bakufu" da vitrine, a R$ 30,00, e as três somam os R$ 90,00 do protótipo |
| Ícone e posição da categoria "Roupas" (decisão 51). Não está no protótipo nem no design system | Gabriel (aprovar no protótipo) | Mostrar a categoria na loja. Até lá ela existe no banco e fica escondida [proposta: categoria sem item ativo não aparece] |
| Ranking com item escolhido pela dona (decisão 52): o que a linha mostra no lugar de "vendas na semana" e de "subiu ou desceu", e a regra de mistura com os itens vendidos. Não está no protótipo | Gabriel | Nada na demo (o seed cria pedidos de exemplo). Define a home no primeiro dia |
| Links do WhatsApp e do Discord da loja (pergunta 8, sem resposta) | Café | Os botões do rodapé em produção |
| Textos de termos, reembolso e privacidade, que a Café vai escrever (decisão 38) | Café | Abrir a produção. A demo usa um texto de exemplo marcado como exemplo |
| Lista real de itens, preços e fotos (pergunta 11: "será anexado") | Café | Só a carga de dados da produção (a demo usa os itens do protótipo) |
| Canal do Discord que recebe o aviso de pedido pago (decisão 43): a Café cria o webhook do canal | Café, com o checklist do Gabriel antes da fase 3 | Só o aviso em produção |
| Passo a passo do apontamento na HostGator para a Café (decisão 53) | Gabriel, na fase 6, quando o endereço do Cubeship de produção existir | Abrir a produção e o login Discord/Google em produção (as URLs de retorno dependem do domínio) |
| O Better Auth traz o Discord pronto (só confirmado num guia de terceiros, não na documentação oficial) | Quem executa a fase 2 | Nada: se não trouxer, o Discord entra como OAuth genérico |
| Onde o Cubeship guarda o backup do banco, e como mandar uma cópia para fora do servidor | Gabriel | Abrir a produção (decisão 25) |
| ✅ Tempo de build e memória do app sem o Payload, medidos em 2026-12-01 na base vazia (tarefa 1.1): `pnpm build` em cerca de 10 s com pico de 1,5 GB de RAM; imagem Docker de 386 MB, construída em 29 s sem cache; app parado com cerca de 45 MB de RAM | Medido na tarefa 1.1 | Nada. Medir de novo na fase 6, com as telas prontas |
| Tela de troca de servidor: seletor no cabeçalho, servidor no endereço e "Entrega no servidor …" no checkout | Gabriel (aprovar a prancheta no protótipo) | Abrir o segundo servidor. Nada na v1 |

## Perguntas ao cliente
As perguntas 1 a 28 foram respondidas em 2026-12-01 (decisões 31 a 53). Não há pergunta aberta. Falta a Café mandar quatro coisas; mensagem pronta para o WhatsApp:

```
Fechado, valeu! 🙌 Agora só falta você me mandar:
- os links do WhatsApp e do Discord da loja
- a lista dos itens com o preço de cada um (pode ser print do jogo)
- o preço de cada peça do kit sozinha (Roupa, Chapéu e Arma)
- os textos de termos, reembolso e privacidade, quando estiverem prontos
```

## Fora do escopo
- Cadastro de novos vendedores e painel por vendedor (v1 só Neru).
- Tela de troca de servidor do jogo e venda num segundo servidor. O dado já fica pronto (decisão 27); a tela entra quando o servidor novo abrir, depois de passar pelo protótipo. Nessa hora os endereços ganham o servidor (ex.: `/classico/itens`) e os antigos redirecionam para o DD Clássico [proposta].
- Selo de verificado e nota do vendedor.
- Cartão de crédito, carrinho com vários itens, cupom de desconto.
- Entrega automática pelo jogo (não há integração com o DDTank).
- Aplicativo, notificação push.
- Perguntas públicas na página do item (decisão 17).

## Custo para manter
**O que precisa rodar:**
- o app (Next.js, sem Payload). Com o Payload eram 1 a 2 GB de RAM e 4 a 8 GB no build. Sem ele, medido em 2026-12-01 na base ainda sem telas (tarefa 1.1): cerca de 45 MB de RAM parado e pico de 1,5 GB no build. Vai crescer com as telas; medir de novo na fase 6;
- Postgres (menos de 5 GB), com um banco para o itodev e outro para a produção (decisão 25);
- imagens (menos de 5 GB, armazenamento S3 compatível, ainda a criar);
- backup diário do banco, guardado fora do servidor, com teste de restauração (decisão 25);
- domínio;
- e-mail transacional (menos de 3 mil por mês);
- a rotina de expiração do Pix (dentro do app);
- dois ambientes: itodev e produção.

| Item | Contabo | AWS (sa-east-1, São Paulo) |
|---|---|---|
| Servidor do app + Postgres | Cloud VPS 4 (4 vCPU, 8 GB, 100 GB SSD): €4,40 (plano de 24 meses) | Lightsail 4 GB: US$ 24 (8 GB: US$ 44, se o build rodar no servidor) |
| Banco gerenciado | incluído no VPS | Lightsail DB 1 GB: US$ 15 |
| Imagens (5 GB) | Object Storage: a partir de €2,49 | S3: cerca de US$ 0,12 |
| Tráfego de saída | grátis ou ilimitado | US$ 0,15/GB (volume não estimado) |
| Backup diário | `pg_dump` próprio, ou Auto Backup (preço não confirmado) | backup do Lightsail DB (preço não confirmado) |
| DNS | registrador externo | Route 53: cerca de US$ 0,50 |
| E-mail | SMTP externo (ex.: Resend, plano grátis) | SES: cerca de US$ 0,30 |
| **Total/mês** | **cerca de €6,89 (≈ R$ 38 a 45)** + backup | **cerca de US$ 40 (≈ R$ 204 a 216)**; US$ 75 com 8 GB e banco de 2 GB |

**Cotação:** não confirmei a de hoje.
- Usei US$ 1 = R$ 5,1 a 5,4 (última cotação achada, de agosto de 2026) e € 1 ≈ US$ 1,08 a 1,15.
- Confira no Banco Central antes de decidir.
- Os preços da AWS em sa-east-1 para Lightsail, S3, SES e RDS **não foram confirmados** na página regional. Confira na calculadora oficial antes de decidir.

**Terceira opção: o Cubeship que já está no ar.**
- A demo da Checkpoint Geek roda nele (IP 5.189.167.204, provavelmente um VPS da Contabo, ❓ a confirmar).
- **Conferido em 2026-12-01:** um servidor só, com 6 núcleos, 12,5 GB de RAM (cerca de 5,5 GB em uso) e 207 GB de disco, dividido com outros 6 projetos.
- Colocar a Lojinha no mesmo servidor custa quase nada a mais enquanto couber.
- **Custo novo da decisão 25:** um lugar fora do servidor para o backup diário (por exemplo, o Object Storage da tabela, a partir de €2,49). O preço final depende de onde o Gabriel guardar.
- **Contras:**
  - não tem cron (resolvido com a rotina dentro do app);
  - o servidor fica fora do Brasil;
  - o deploy é manual, cerca de 7 minutos por build (medido com o Payload);
  - é um servidor único, dividido: se ele cai, a loja cai junto com os outros projetos;
  - não tem armazenamento de arquivos configurado.

**Prós e contras para este projeto:**
- **Contabo:**
  - custa de 5 a 6 vezes menos;
  - não tem região no Brasil (as mais próximas ficam nos EUA), então cada página leva cerca de 120 a 150 ms a mais;
  - backup, atualização e segurança ficam por conta do Gabriel.
- **AWS São Paulo:**
  - menor latência para o público, que está todo no Brasil;
  - banco e backup gerenciados, o que tira trabalho do Gabriel;
  - custa de 2 a 6 vezes mais, a saída de dados em São Paulo é cara, e há mais dependência da AWS (lock-in).
- **Risco de ficar fora do ar:** parecido nos dois no volume previsto. O ponto fraco é um servidor único sem backup testado, então o backup diário precisa ter um teste de restauração.

**Recomendação (confirmada na revisão de arquitetura, decisões 22 e 25):** itodev e o lançamento no Cubeship/Contabo que já existe, com custo marginal quase zero e lançamento mais rápido. A produção fica separada do itodev, com banco próprio e backup fora do servidor. Mudar para a AWS São Paulo quando passar de cerca de 1.000 pedidos por mês ou se a velocidade no Brasil incomodar. O app fica igual nos dois, porque é Docker + Postgres.

**Fontes (acessadas em 2026-12-01):**
- Contabo: https://contabo.com/en/vps/, https://contabo.com/en/object-storage/ e https://contabo.com/en/auto-backup/
- AWS: https://aws.amazon.com/lightsail/pricing/, https://aws.amazon.com/s3/pricing/, https://aws.amazon.com/ses/pricing/ e https://aws.amazon.com/route53/pricing/
- Calculadora oficial para confirmar sa-east-1: https://calculator.aws/

**Quando revisar:**
- ao passar de cerca de 1.000 pedidos por mês;
- quando o build passar a rodar no servidor de produção;
- quando a Café abrir vagas para outros vendedores;
- depois do teste de carga da fase 6 (decisão 26);
- quando o app sem o Payload tiver o build e a memória medidos.
