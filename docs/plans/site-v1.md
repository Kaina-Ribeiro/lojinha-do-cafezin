# Site v1 da Lojinha do Cafezin · plano de implementação

> **Para quem executa:** cada fase roda numa sessão nova (regra do Gabriel). Ao abrir a fase, leia este plano, o `docs/dia-0.md` e o código citado da Checkpoint Geek. Use `superpowers:writing-plans` para detalhar as tarefas da fase em `docs/plans/site-v1-fase-N.md`, com teste antes do código. Depois execute com `superpowers:subagent-driven-development`. Ao terminar cada tarefa, atualize a linha de status abaixo.

**Objetivo:** pôr no ar a loja da Café (Neru). O comprador entra com Discord ou Google, compra um item ou kit, paga no Pix e acompanha a entrega no correio do jogo pelo chat do pedido.

**Arquitetura (fechada em 2026-12-01, decisões 19 a 26 do dia 0):** um app Next.js só, começado limpo neste repositório. **Sem Payload.**
- Um app só, na raiz do repositório, com a loja, o painel e a API juntos (decisões 19 e 30).
- **Código em inglês, organizado por recurso** (decisões 28 e 29): `src/features/<recurso>/{components,domain,server}`, com `src/app` só de rotas finas. Os textos da tela e os endereços das páginas continuam em português. O desenho completo está em `docs/specs/2026-12-01-foundation-design.md`.
- Postgres 17 com Drizzle; login com Better Auth (Discord e Google); um painel só, feito à mão em `/painel` (decisão 20).
- Pix pelo Mercado Pago com webhook, atrás de uma peça trocável em `features/payments/` (decisão 23); imagens em armazenamento S3 compatível.
- O visual sai das pranchetas aprovadas do protótipo e do design system.
- **A Checkpoint Geek é referência, não base** (decisão 21; `C:\Users\gabri\Documents\projects\checkpoint-geek`, repo `Kaina-Ribeiro/geek-store`). Portamos, reescrevendo com Drizzle e sem importar nada do Payload: `mercadopago.ts`, a rota do webhook, `stock.ts`, `order-moves.ts`, a rota de cron, `rate-limit.ts` e `env.ts`.
- **Sem API automática:** nenhuma rota de dados nasce sozinha. Toda rota e toda ação do servidor conferem o acesso com `features/auth/domain/access.ts`.

**Tecnologias** (conferidas no npm em 2026-12-01; versões exatas no design da base, D5): Next 16.4.6, React 19.3.1, TypeScript 6.0.3 (a 7 ainda depende de uma opção experimental do Next), Node 24, pnpm 12, Postgres 17, vitest 5 e Playwright, Drizzle 0.45.4 (drizzle-kit 0.31.11 para as migrações; a 1.0 ainda é versão candidata) e Better Auth 1.7 (a 1.8 ainda é beta: não use).

**Estrutura** (decisões 29 e 30): um pacote só, na raiz. `src/app` (rotas finas), `src/features/<recurso>/` (`components`, `domain`, `server`), `src/db` (Drizzle) e `src/lib` (só o que é de vários recursos). Sem turbo e sem `packages/`. As regras de importação são conferidas pelo lint.

**Spec:** `docs/dia-0.md` (aprovado em 2026-12-01), `docs/SPEC-telas-comprador.md` e o design da base `docs/specs/2026-12-01-foundation-design.md` (aprovado em 2026-12-01).

**Visual (fonte da verdade):**
- Protótipo: https://claude.ai/artifact/LbSoS1tPm8U91nd676Uisf. Cada tela tem uma prancheta `.dc.html`; baixe com a ação `read` do Artifact e `path` = `project/<Tela>.dc.html`.
- Design system: https://claude.ai/artifact/Q45QcRaVFWcDEiRK7Cm4vW (`project/tokens.json`, `project/components/bundle.css`).

## Status
**Fase 1 liberada:** a arquitetura foi fechada em 2026-12-01 (decisões 19 a 30 do dia 0). O plano detalhado das tarefas 1.1 a 1.4 está em `docs/plans/site-v1-fase-1.md`.

| Fase | Tarefa | Status |
|---|---|---|
| 1 | 1.1 Projeto limpo (Next.js + Drizzle), Postgres no Docker, CI | ✅ |
| 1 | 1.2 Tabelas `users`, `game_servers`, `sellers`, `categories`, `items`, `kit_pieces`, `settings`, o armazenamento local no Docker e o envio de imagens | ✅ |
| 1 | 1.3 Seed: Neru, 10 categorias, os 24 itens do protótipo (23 itens e o Kit Bakufu), uma conta por papel | ✅ |
| 1 | 1.4 Tokens, tema claro/escuro, cabeçalho e rodapé | ✅ |
| 1 | 1.5 Home (desktop responsiva + celular), páginas 404 e de erro | ✅ |
| 1 | 1.6 Página do item, página do Kit, catálogo com filtros | ✅ |
| 2 | 2.1 Checklist do Gabriel: app do Discord e cliente OAuth do Google (dev e itodev) | ⏳ checklist pronto em `docs/LOGIN-SETUP.md`; espera o Gabriel criar os apps e as chaves |
| 2 | 2.2 Login Discord e Google (Better Auth), sessão, tela Entrar, cabeçalho logado, login de teste por e-mail e senha das contas do seed (`DEMO_MODE=1`) | ✅ (falta testar Discord e Google com as chaves reais da 2.1) |
| 2 | 2.3 Papéis e acesso (`requireRole`, `features/auth/domain/access.ts`), testes da matriz "Quem vê o quê" | ✅ |
| 3 | 3.1 Checklist do Gabriel: termos do Mercado Pago lidos e conta sandbox | ⏳ |
| 3 | 3.2 Tabela `orders`, estados e `transitionOrder` | ✅ |
| 3 | 3.3 Checkout (nick 2×, nível 20, termos, quantidade), reserva de estoque e expiração que devolve o estoque | ✅ |
| 3 | 3.4 Pix do Mercado Pago, resto da tela do Pix, webhook idempotente, `/api/cron` | ⏳ fica por último: o Gabriel adiou em 2026-12-03 ("deixa o mercado pago por ultimo"). Até lá não há provedor de teste: os pedidos pagos vêm do seed da demo e dos testes |
| 4 | 4.1 Tabela `messages`, API do chat e mensagens de sistema | ✅ |
| 4 | 4.2 Tela do Pedido com chat e "Confirmar que recebi"; Minhas compras | ✅ |
| 4 | 4.5 Print no chat (decisão 54) | ✅ |
| 4 | 4.3 Painel da vendedora e da dona (um painel só) | ✅ desenho aprovado em `prototipo/painel/` (decisões 56 a 63); lado do servidor feito (4.3a: pedidos; 4.3b: itens, kits, dados da loja, textos, mais vendidos e pessoas); telas: ✅ parte A (a base do painel e os pedidos), ✅ parte B (itens e kits), ✅ parte C (loja, textos, mais vendidos e pessoas) |
| 4 | 4.4 Aviso no Discord da Neru quando o pedido fica pago | ✅ (falta a Café criar o webhook: `docs/DISCORD-NOTICE-SETUP.md`; o primeiro aviso de verdade sai com o Pix da 3.4) |
| 5 | 5.1 Avaliações: avaliar no pedido, estrelas na página do item | ✅ (com o botão da dona para esconder, na 4.3) |
| 5 | 5.2 Textos editáveis: termos, reembolso, privacidade, rodapé, prazos | ✅ as três páginas, os links, a gravação (4.3b) e o editor da dona (4.3, parte C). Falta só o texto final da Café (decisão 38) |
| 6 | 6.1 Deploy no itodev (Cubeship): app, banco, armazenamento, segredos, health | ✅ (10/12): no ar, cada rc sobe sozinho, login por papel e smoke de checkout conferidos (`docs/ITODEV.md`) |
| 6 | 6.2 E2E de ponta a ponta por papel no itodev e HANDOFF.md | ✅ (10/12), menos pagar o Pix, que espera a 3.4: `pnpm e2e:itodev` passou no desktop, iPhone e Android, cada um com seed novo; `HANDOFF.md` e o checklist de produção escritos |
| 6 | 6.3 Teste de carga: 500 pessoas ao mesmo tempo no itodev | ✅ (10/12), parou em cerca de 150 pessoas: as páginas passaram de 1 s quando o app encheu 1 núcleo. Chat, Pix e vizinhos aguentaram, com 0 erros (dia 0, "Volume e velocidade") |
| 6 | 6.4 Guardar as páginas públicas entre visitas (home, catálogo, item, kit), para os 500 da decisão 26 | ✅ (10/12): PR #63 na `release/v0.1`. Teste de carga no itodev com 500 pessoas: páginas p95 0,56 s, Pix 2,15 s, chat 2,71 s, 0,04% de erros, vizinhos sem piora (dia 0, "Volume e velocidade") |

## Regras para todas as fases
- **Dinheiro:**
  - inteiro em centavos (`priceCents`, `totalCents`); total = preço × quantidade;
  - na tela, "R$ 18,00", sempre por `formatBRL(cents)`.
- **Datas:** UTC no banco, `America/Sao_Paulo` na tela ("Hoje, 14:02").
- **Textos:**
  - pt-BR, falando com "você", com as palavras exatas do protótipo;
  - o que não está no protótipo é marcado como [proposta] no PR e vai na lista do relatório.
- **Sem verificado:** nada de "vendedor verificado", selo ✓ ou nota do vendedor. Avaliações discretas: "★ 5,0 · 21 avaliações" e estrelas pequenas.
- **Checkout:**
  - o texto da caixa é exatamente "Estou ciente que meu personagem é LV 20";
  - o nick é digitado duas vezes;
  - é um item ou kit por pedido, com quantidade (sem carrinho).
- **Pagamento:** só Pix. Só `features/payments/server/mercadopago.ts` e a rota do webhook falam com o Mercado Pago; o resto do código usa `features/payments/server` (decisão 23).
- **Acesso:** não existe API automática. Toda rota e toda ação do servidor chamam `requireRole` ou uma função de `features/auth/domain/access.ts` antes de ler ou gravar.
- **Servidor do jogo** (decisão 27):
  - todo item e todo pedido tem um servidor do jogo (tabela `game_servers`; na v1, só o DD Clássico);
  - toda consulta de itens filtra por `getCurrentGameServer()`: nunca liste itens sem ele;
  - a v1 **não** tem tela de troca; o nome do servidor aparece só onde as pranchetas aprovadas mostram (o selo do topo da home), lido de `getCurrentGameServer()`: nada muda no visual aprovado.
- **Valores da loja** (respondidos pela Café em 2026-12-01; dia 0, decisões 31 a 37):
  - leia de `getSettings()`, nunca fixe no código;
  - **as frases de prazo e horário não são guardadas:** saem de `deliveryMinutes` (30), `opensAtHour` (9) e `closesAtHour` (23), por `deliveryTimeText(settings)`, `businessHoursText(settings)` e `offHoursNotice(settings)` (`src/features/settings/domain/store-hours.ts`);
  - o padrão do seed: prazo do Pix 15 min, valor mínimo R$ 5,00 (500 centavos), prazo de entrega "Entrega em até 30 minutos, das 9h às 23h. Fora desse horário, a partir das 9h.", horário "todos os dias, das 9h às 23h", aviso do chat fora do horário "Respondemos a partir das 9h", confirmação automática em 3 dias e o rodapé com os dados do MEI do dia 0 (decisões 37 e 48 a 50). Os links do WhatsApp e do Discord e os textos legais ainda não chegaram: ficam vazios ou com texto de exemplo marcado como exemplo.
- **Tema:** abre claro; o sol/lua troca `data-theme`. Nada de corpo todo escuro no claro, site marrom, neon, cara de bet ou visual infantil.
- **Kit:** a animação aprovada do Kit não muda. As peças do kit são itens comuns e o kit não tem estoque próprio (dia 0, decisão 45): o que resta do kit é o menor estoque entre as peças, e vender o kit baixa o estoque de cada peça.
- **Entregue:** só o comprador marca, em "Confirmar que recebi" (decisão 35). A vendedora marca só "enviado"; a dona pode marcar como suporte. Um pedido `shipped` há 3 dias vira `delivered` sozinho (decisão 50), pela rotina interna.
- **Responsivo:** conferir 375, 768, 1024 e 1440 nos dois temas, sem rolagem lateral, com foco visível e "reduzir movimento" respeitado.
- **Git:**
  - branch por tarefa, PR para `release/v0.1`;
  - CI verde, squash-merge, apagar a branch;
  - produção, mudanças nas configurações do repositório (rulesets, segredos) e a troca da branch padrão `master` → `main` só com o sim do Gabriel.
- **Idioma** (decisão 28):
  - código, arquivos, tabelas, colunas, valores de status, comentários e documentos novos em inglês;
  - textos da tela e endereços das páginas em português, com as palavras do protótipo;
  - o servidor do DDTank é sempre `gameServer` / `game_servers`, nunca `server` sozinho (que é a máquina ou o lado servidor do Next);
  - os nomes de teste citados neste plano (`nicks`, `reserva concorrente`…) viram inglês no plano de cada fase.
- **Comandos:**
  - `pnpm db:up`, `pnpm db:migrate`, `pnpm dev`, `pnpm check` (lint + typecheck + testes), `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm seed`, `pnpm e2e`;
  - saída longa vai para arquivo, e só as falhas entram no relatório.

## Pontos de atenção na revisão
1. **Dois compradores no último item ao mesmo tempo:**
   - só um consegue reservar;
   - o outro vê "Esse item acabou de esgotar";
   - nunca há estoque negativo.
   - **Teste:** 3.3 `reserva concorrente`.
2. **Webhook do Mercado Pago repetido ou fora de ordem:**
   - o pedido muda uma vez só;
   - "pago" depois de "pago" não faz nada;
   - nada volta de "enviado" para "pago".
   - **Teste:** 3.4 `webhook idempotente`.
3. **Pix pago depois de expirado:**
   - se ainda há estoque, reserva de novo e marca `paid`;
   - se não há, o pedido fica `paid_out_of_stock` (só a dona vê) e aparece um aviso no painel para reembolsar.
   - **Teste:** 3.4 `pagamento tardio`.
4. **Nick com espaços, maiúsculas ou acentos:**
   - os dois campos são comparados depois de tirar os espaços das pontas, diferenciando maiúsculas;
   - o nick é guardado como digitado (sem os espaços das pontas);
   - o erro é "Os dois nicks precisam ser iguais.".
   - **Teste:** 3.3 `nicks`.
5. **Mesmo e-mail no Discord e no Google:**
   - as contas são ligadas só se os dois provedores dizem que o e-mail é verificado;
   - senão, viram contas separadas;
   - nunca entra na conta de outra pessoa.
   - **Teste:** 2.2 `ligar contas`.

## Interfaces entre fases
Os nomes que as outras fases usam são estes (em inglês, decisão 28); não mude sem atualizar o plano. A tradução dos nomes antigos está no design da base, D4.

| Onde | Nome | O que é |
|---|---|---|
| `src/db/schema/` · `src/db/client.ts` | as tabelas do Drizzle · `db` (a conexão) | o banco; as migrações saem do drizzle-kit |
| `src/lib/money.ts` | `formatBRL(cents: number): string` | "R$ 18,00" |
| `src/lib/rate-limit.ts` | `hit(limit: RateLimit, who: string): Promise<boolean>` · `clientIp()` | limite de requisições guardado no Postgres; cada recurso declara os próprios limites |
| `src/features/settings/server/queries.ts` | `getSettings(): Promise<Settings \| null>` | lê a linha única da tabela `settings` (`null` enquanto a linha não existe, como num banco novo); memorizada por requisição; entre visitas, vai guardada com as páginas da loja, e `saveStore()` as renova (6.4) |
| `src/features/game-servers/server/queries.ts` | `getCurrentGameServer(): Promise<GameServer \| null>` | o servidor do jogo em uso; na v1 devolve o único ativo (`null` num banco sem servidor ativo, antes do seed). É o único ponto que muda quando existir a tela de troca |
| `src/features/auth/server/session.ts` | `getCurrentUser(): Promise<User \| null>` · `requireRole(user: User \| null, roles: readonly Role[]): User` (lança `AccessError` 401/403) · `answerAccessError(error, path): never` (a resposta de uma página ou ação: 401 vai para o login e volta, 403 vira a página 404) | sessão do comprador, da vendedora e da dona (Better Auth por baixo) |
| `src/features/auth/domain/access.ts` | `isOwner(user)`, `isSellerOfItem(user, item)`, `isSellerOfOrder(user, order)`, `isBuyerOfOrder(user, order)`, `canSeeOrder`, `canSeeBuyerEmail`, `canEditItem`, `canEditNick`, `canMarkShipped`, `canMarkDelivered`, `canReviewOrder` e as listas `rolesThat` | funções puras de acesso, usadas por toda rota e ação do servidor |
| `src/features/media/server/images.ts` | `saveImage(file): Promise<{ key, width, height }>` · `imageUrl(key, size)` | envia para o armazenamento S3 e gera as miniaturas com sharp |
| `src/features/orders/domain/order-status.ts` · `src/features/orders/server/transition.ts` | `type OrderStatus = 'awaiting_payment' \| 'paid' \| 'paid_out_of_stock' \| 'shipped' \| 'delivered' \| 'expired' \| 'cancelled'` · `transitionOrder(orderId: number, from: OrderStatus, to: OrderStatus, extra?: OrderChanges, tx?: Transaction, stepText?: string): Promise<boolean>` (UPDATE condicional; `true` se mudou; `extra` são só as colunas do pagamento e as datas; grava a data do passo e, na mesma transação, a linha do passo no chat; `stepText` troca o texto dessa linha) | base de `order-moves.ts` da Checkpoint Geek |
| `src/features/catalog/server/stock.ts` | `reserveStock(tx: Transaction, itemIds: readonly number[], quantity: number): Promise<boolean>` · `releaseStock(tx, itemIds, quantity): Promise<void>` | UPDATE `stock = stock - quantity WHERE stock >= quantity`, tudo ou nada na lista (`orders.stockItemIds`), com as linhas travadas na ordem do id; sempre dentro da transação de quem chama |
| `src/features/payments/server/index.ts` | `createPixCharge(order): Promise<{ provider, providerPaymentId, qrCode, copyPasteCode, expiresAt }>` · `fetchPayment(providerPaymentId)` | a peça trocável do Pix (decisão 23). A única implementação na v1 é `features/payments/server/mercadopago.ts`, portada da Checkpoint Geek |
| `src/features/notifications/server/notify-seller.ts` | `notifySeller(order): Promise<void>` | manda a mensagem no Discord da Neru (`DISCORD_WEBHOOK_PEDIDOS`); uma falha aqui nunca desfaz o pagamento |
| `src/app/api/orders/[number]/messages/route.ts` | `GET ?after=<id>` → `{ messages: ChatMessage[], now }` (`now` é a hora do servidor), as que vieram depois daquele id, da mais antiga para a mais nova · `POST { text, requestKey }` → 201 `{ message }` (400 texto ou chave inválidos, 401 sem login, 403 quem não é do pedido ou outro site, 415 se não for JSON, 429 passou de 20 por minuto) | o chat consulta a cada 4 s com a página aberta. **O cursor é o id, não a hora** (mudou na 4.1): duas mensagens podem ter a mesma hora, ou aparecer fora da ordem da hora. Só o GET move o cursor, nunca a resposta do POST. **`requestKey`** é um uuid que a página inventa por mensagem: a mesma chave, da mesma pessoa e no mesmo pedido, é uma mensagem só, e a segunda resposta devolve a primeira (entrou na 4.2) |
| `src/app/api/orders/[number]/photos/` | `POST` de um formulário com `photo` e `text`, e a `requestKey` no cabeçalho `Idempotency-Key` → 201 `{ message }` (400, 401, 403, 429 como no texto; 413 grande demais, 415 não é JPEG, PNG nem WebP, 422 não abre) · `GET /<id da mensagem>/<thumb ou full>` → a foto em WebP, só para quem vê o pedido | uma foto por mensagem, em `ChatMessage.photo` (`{ thumb, full, width, height }`, com os endereços prontos) |
| `src/features/orders/server/messages.ts` | `appendMessage(tx, orderId, { author, authorId?, text })` · `getMessages(user, number, after?)` · `sendMessage(user, number, { text, requestKey })` | o único lugar que grava em `messages`. `appendMessage` trava o pedido antes: assim os ids de um pedido saem na ordem em que as mensagens aparecem, e nenhuma se perde |
| `src/features/orders/server/order-page.ts` | `getOrderPage(user, number): Promise<OrderPage>` · `getPurchases(user): Promise<{ purchases, now }>` (as compras da pessoa) | `OrderPage` já traz `viewer` (`buyer`, `seller` ou `owner`): o painel (4.3) pode abrir o mesmo `/pedido/<numero>` |
| `src/features/orders/server/deliver.ts` · `routine.ts` | `deliverOrder(user, number)` · `deliverShippedOrders()` · `startOrderRoutine()` | "Confirmar que recebi", a entrega automática e a rotina de 60 s que também expira (no lugar de `startOrderExpiry`) |
| `src/features/orders/domain/order-page.ts` | `orderHref(number, status)` · `statusChip(status)` · `progressOf(...)` · `isWithinHours(now, hours)` | o endereço, a etiqueta e o andamento de um pedido |
| `src/app/api/orders/[number]/review/route.ts` | `POST { stars, comment }` → 201 `{ review }`; 409 `{ review }` com a que já existe; 400, 401, 403 (não é o comprador, não foi entregue ou não existe), 413, 415, 429 (15 a cada 10 minutos) · `PUT` com o mesmo corpo → 200 `{ review }` (404 se não há avaliação) | o comprador avalia o pedido entregue e muda a própria avaliação |
| `src/features/reviews/server/reviews.ts` · `queries.ts` | `getReviewBox(user, number)` · `createReview` · `editReview` · `setReviewVisible(user, number, visible): Promise<boolean>` (só a dona) · `getRatings(itemIds)` · `getItemReviews(itemId)` | o único lugar que grava em `reviews`, e as notas e listas que todas as páginas leem |
| `src/app/api/cron/route.ts` | `POST` com `Authorization: Bearer <CRON_SECRET>` | expira Pix vencidos e marca como entregue o pedido enviado há 3 dias (decisão 50); também roda por uma rotina interna a cada 60 s (`src/instrumentation.ts`), segura em mais de uma cópia do app |
| `src/app/api/health/route.ts` | `GET` → 200 `{ ok, db }` (503 sem banco) | "no ar e saudável" |
---

## Fase 1 · Base, catálogo e páginas públicas
**Pronto quando:**
- `pnpm db:up && pnpm seed && pnpm dev` mostra a home, o catálogo, o item e o Kit iguais às pranchetas do protótipo em 375, 768, 1024 e 1440, nos dois temas;
- o catálogo filtra por categoria, qualidade e texto, e ordena;
- `pnpm test`, `pnpm typecheck` e `pnpm lint` passam;
- o CI está verde no PR para `release/v0.1`.

**1.1 Projeto limpo** (decisão 21: nada é copiado em bloco da Checkpoint Geek).
- O passo a passo está em `docs/plans/site-v1-fase-1.md`.
- Crie o app Next.js na raiz (saída `standalone`), com vitest e Playwright.
- Banco: Drizzle + drizzle-kit, `src/db/schema/` e `src/db/client.ts`.
- `docker-compose.yml` com Postgres 17 na porta 5435. O armazenamento S3 compatível local passou para a 1.2, onde ganha o primeiro uso.
- `Dockerfile` (sem root, com healthcheck) e o CI (testes, build, e2e de fumaça e a imagem Docker, com Postgres de serviço).
- Regras de pastas conferidas pelo lint e por testes; variáveis de ambiente validadas ao subir; cabeçalhos de segurança.
- Porte da Checkpoint Geek, reescrevendo sem o Payload: `env.ts` e `rate-limit.ts` (a tabela de limites vira uma tabela do Drizzle), em `src/lib/`.
- O release-kit e a branch `release/v0.1` já existem (PRs #1 e #2): não reinstale.
- **Teste:** CI verde com um teste "smoke": o app sobe com o banco vazio e `/api/health` responde 200.

**1.2 Tabelas** conforme a tabela "Modelo de dados" do dia 0, com estes nomes exatos:
- `users`, `game_servers` (os servidores do jogo, decisão 27), `sellers`, `categories`, `items` (inclui `kind: 'item' | 'kit'`), `kit_pieces` (liga um kit às suas peças, que são itens comuns do mesmo servidor do jogo; decisão 45), e `settings` (uma linha só);
- todo item tem `gameServerId`, e o `slug` é único dentro do servidor;
- `items.rankingPosition` (vazio, ou a posição que a dona escolheu para o ranking; decisão 52) e `settings.autoConfirmDays` e `settings.offHoursNotice` (decisões 49 e 50);
- `quality` é uma lista fixa: `common`, `rare`, `excellent`, `epic`.
- Escreva a migração com o drizzle-kit.
- `features/media/server/images.ts`: envio para o armazenamento S3 com miniaturas (sharp). ⚠️ O Cubeship ainda não tem armazenamento configurado: criar o do itodev entra na fase 6.
- **Teste:** criar um item e um kit pelo Drizzle; o kit expõe `separatePriceCents` como a soma dos preços das peças e o estoque como o menor estoque entre elas (uma peça com estoque 0 deixa o kit esgotado). Dois itens com o mesmo `slug` convivem em servidores diferentes e, no mesmo servidor, o segundo é recusado.

**1.3 Seed** (`pnpm seed`, roda de novo sem duplicar):
- o servidor do jogo "DD Clássico", a vendedora Neru e as 9 categorias com os ícones do protótipo, mais a categoria "Roupas" (decisão 51), que ainda não tem ícone aprovado e fica escondida enquanto não tiver item ativo;
- os 24 itens da vitrine ("24 itens à venda"): 23 itens e o Kit Bakufu Feminino Completo (R$ 69,99, separado R$ 90,00, resta 1), com os dados das pranchetas e as imagens de `prototipo/imagens/`. A Arma do kit é a "Super Faca do Bakufu" da vitrine (R$ 30,00, resta 1), vendida sozinha com o mesmo estoque (decisão 45). A Roupa e o Chapéu entram como itens inativos na categoria "Roupas", com estoque 1 e R$ 30,00 cada [valor inventado para a demo, soma os R$ 90,00 com a faca; o preço real é a pergunta 26 do dia 0] [correção de 2026-12-02: o plano dizia 24 itens mais o kit e 3 peças inativas];
- a linha de `settings` com os padrões das Regras para todas as fases;
- as contas `dona@lojinha.test`, `neru@lojinha.test` e `comprador@lojinha.test`, uma por papel, com a da Neru ligada ao perfil de vendedora. Ainda sem login: o login de teste por e-mail e senha (senhas no `.env.example`, só com `DEMO_MODE=1`, local e itodev, nunca em produção) precisa do Better Auth e passou para a 2.2;
- o seed não roda com `APP_ENV=production`.

**1.4 Visual base:**
- tokens do `tokens.json` como variáveis CSS, claro e escuro;
- as classes do `bundle.css`;
- a fonte Plus Jakarta Sans;
- o cabeçalho e o rodapé da home, com o menu de três linhas abaixo de 1100 (telas internas) e de 999 (home);
- o botão sol/lua.

**1.5 Home:**
- a seção `Main.dc.html` com as regras responsivas aprovadas (até 1199, até 999, até 767) e a `HomeCelular.dc.html` para até 430;
- os dados vêm do banco: a vitrine e o ranking de verdade (decisão 40), com "vendas na semana" e "subiu ou desceu" contados pelos pedidos pagos dos últimos 7 dias contra os 7 anteriores. Na fase 1 ainda não existe `orders`: o ranking lê de uma função em `features/catalog/server` que devolve a ordem do seed, e passa a contar pedidos na tarefa 3.2. Sem vendas, o ranking mostra os itens com `rankingPosition` (decisão 52); o que a linha mostra no lugar de "vendas na semana" está em A confirmar no dia 0;
- **Números de exemplo no modo demo (decisão do Gabriel, 2026-12-02):** com `DEMO_MODE=1` (local e itodev, nunca em produção) o ranking aparece como no protótipo, com os números inventados dele: vendas na semana, notas, "subiu ou desceu" e os textos em volta. As mesmas notas aparecem nos cards e na linha de nota das páginas de item e Kit, e as mesmas "vendas na semana" aparecem na caixa de números dessas páginas (item sem esse número mostra só "disponíveis"). Com `DEMO_MODE=0` nada disso aparece. As vendas da semana saem de um lugar só (`features/catalog/server/numbers.ts`), a trocar pelos pedidos de verdade. Desde a 5.1 as notas são avaliações da tabela `reviews`: as do modo demo são inventadas pelo seed, com nome e comentário;
- a animação do Kit é copiada igual.
- **Teste:** e2e com Playwright em 375 e 1440 (sem rolagem lateral; "Pérolas" filtra a vitrine).

**1.6 Item, Kit e catálogo:**
- pranchetas `Item`, `Kit`, `Catalogo` e as versões de celular, com as rotas `/item/[slug]`, `/kit/[slug]` e `/itens`;
- os filtros funcionam pela URL (`?categoria=perolas&qualidade=epico&q=&ordem=menor-preco`);
- o estado esgotado aparece quando `estoque = 0`.
- **Teste:** o filtro combinado e o estado vazio.

## Fase 2 · Login
**Pronto quando:**
- entrar com Discord e com Google funciona em `localhost` e no itodev;
- o cabeçalho mostra a conta;
- a matriz de acesso do dia 0 tem um teste por linha.

**2.1 Checklist do Gabriel.** Antes de codar, entregue um passo a passo com cliques:
- ⚠️ Antes do checklist, confirme na documentação **estável** do Better Auth: que o Discord vem pronto (em 2026-12-01 só foi confirmado num guia de terceiros) e o formato exato das URLs de retorno. Se o Discord não vier pronto, ele entra como OAuth genérico.
- **Discord Developer Portal:** criar o app, OAuth2, URLs de retorno `http://localhost:3000/api/auth/callback/discord` e a do itodev, escopo `identify email`.
- **Google Cloud:** tela de consentimento e cliente OAuth web, com `http://localhost:3000/api/auth/callback/google` e a do itodev, escopo `openid email profile`.
- **Segredos:** `BETTER_AUTH_SECRET`, `DISCORD_CLIENT_ID/SECRET`, `GOOGLE_CLIENT_ID/SECRET` no `.env` e no Cubeship.

**2.2 Login** (Better Auth com o adaptador do Drizzle):
- rota `/api/auth/[...all]`; a proteção de `state` contra CSRF é a da biblioteca, e o teste abaixo confere;
- cria ou acha o usuário pela conta do Discord ou do Google; `users` guarda o papel;
- liga as contas por e-mail só se o e-mail for verificado nos dois (ver Pontos de atenção, 5);
- sessão em cookie httpOnly, guardada no Postgres;
- telas `Entrar` e `EntrarCelular`;
- voltar para a página de onde a pessoa veio (`?voltar=`).
- login de teste por e-mail e senha para as três contas do seed (de 1.3), com as senhas no `.env.example`, que só liga com `DEMO_MODE=1` (local e itodev), nunca em produção;
- **Teste:** `ligar contas` e o callback com `state` inválido (recusado, sem criar sessão).

**2.3 Papéis:**
- `buyer` é o padrão;
- `seller` e `owner` são dados pelo seed até a fase 4; depois, pela dona no painel;
- regras de acesso em `src/features/auth/domain/access.ts`, chamadas em toda rota e ação do servidor (não há API automática).
- **Teste:** uma linha de "Quem vê o quê" por teste (visitante não cria pedido; comprador não lê pedido de outro; vendedora não vê `settings`).
- **Feito na 2.3:** as regras e o teste de cada linha (`src/features/auth/server/access-matrix.test.ts`). O que ainda não existe é testado só como regra; quem liga cada regra à tela ou à ação:
  - `rolesThat.createOrders`: 3.3 (checkout);
  - `canSeeOrder`: 3.3 (tela do Pix), 4.1 (ler e escrever no chat) e 4.2 (tela do pedido, Minhas compras);
  - `canEditNick`: 4.3a (`correctNick`, só a dona). O comprador corrigir o próprio nick antes de pagar ainda não tem tela;
  - `canMarkDelivered`: 4.2 ("Confirmar que recebi") e 4.3 (a dona, como suporte);
  - `rolesThat.usePanel`, `rolesThat.manageStore`, `canEditItem`, `canMarkShipped`, `canSeeBuyerEmail` e `isOwner` (cancelar, reembolsar, desativar usuário): 4.3 (painel). Desde a 4.3b, `users.deactivatedAt` guarda a conta desativada, que `getCurrentUser()` e o login recusam;
  - `canReviewOrder`, `isBuyerOfOrder` na avaliação e `isOwner` para escondê-la: 5.1.

## Fase 3 · Checkout e Pix
**Pronto quando:**
- com o sandbox do Mercado Pago, um Pix pago no simulador vira "Pix aprovado" sozinho;
- um Pix vencido expira e devolve o estoque;
- os testes de corrida passam.

**3.1 Checklist do Gabriel:**
- ⚠️ **Antes de começar a fase:** ler nos termos do Mercado Pago se a conta aceita venda de itens virtuais de jogo (decisão 23). Se não aceitar, a fase já nasce com outro provedor (Asaas ou Efí) em `features/payments/`, e este checklist muda;
- conta de teste no Mercado Pago, credenciais de teste e o webhook apontando para o itodev;
- segredos `MP_ACCESS_TOKEN` e `MP_WEBHOOK_SECRET`.

**3.2 Pedidos:**
- tabela `orders` (campos do dia 0, com a cópia do nome, preço e imagem do item, o `gameServerId` copiado do item, e `provider` + `providerPaymentId` no pagamento) e número sequencial a partir de 1001;
- `features/orders/domain/order-status.ts` com o diagrama do dia 0, mais `paid_out_of_stock`.
- **Teste:** cada transição válida muda; cada transição inválida devolve `false` sem mudar.
- **Feito na 3.2**, o que as próximas tarefas precisam saber:
  - `orders.stockItemIds` guarda de quais itens o pedido tirou estoque (o próprio item, ou as peças do kit naquele dia). A 3.3 preenche e reserva por essa lista, e copia a vendedora, o servidor do jogo, o nome, o preço e a imagem da linha do item lida na mesma transação (o banco não confere essas cópias); a 3.4 devolve por ela, nunca por `kit_pieces`;
  - ⚠️ estoque e estado mudam juntos: `transitionOrder` roda na mesma transação de `reserveStock` / `releaseStock` (o parâmetro `tx` entrou na 3.3);
  - `paid_out_of_stock` → `cancelled` não está no diagrama do dia 0 e foi incluída [proposta]: é como a dona fecha o pedido depois de reembolsar;
  - as vendas da semana e o ranking de verdade (decisões 40 e 52) não entraram: precisam de pedidos pagos (3.4) e das regras que estão em "A confirmar" no dia 0.

**3.3 Checkout** (pranchetas `Checkout` e `CheckoutCelular`, rota `/comprar/[slug]`, exige login):
- valida o valor mínimo pela configuração, os dois nicks, a caixa do nível 20 e os termos (guarda a versão);
- reserva o estoque e cria o pedido `awaiting_payment` na mesma transação; num kit, a reserva baixa o estoque de cada peça e a devolução repõe cada uma (decisão 45);
- guarda o último nick do comprador naquele servidor do jogo (`last_nicks`) e preenche o campo com ele na próxima compra no mesmo servidor.
- **Testes:** `nicks`, `reserva concorrente` (2 pedidos paralelos para estoque 1: um sucesso, um "Esse item acabou de esgotar"), `reserva de kit` (um kit e uma peça solta dele em paralelo, com estoque 1: só um passa) e `valor mínimo`.
- **Veio da 3.4:** a expiração. `expireOrders()` (`features/orders/server/expire.ts`) roda ao subir o servidor e a cada 60 s, e devolve o estoque uma vez só, mesmo com várias cópias do app. Teste `expira e devolve estoque uma vez`.
- **Feito na 3.3**, o que a 3.4 precisa saber:
  - a tela `/pedido/[numero]/pix` já existe com o que não depende da cobrança: passos, "Aguardando pagamento", valor, contagem, resumo e "O prazo para pagar acabou". Faltam o QR Code, o "Copiar código", a lista "como pagar", a consulta a cada 4 s, "Pix aprovado" e "Gerar novo Pix". Um pedido em outro estado responde 404 nessa rota até lá;
  - a cobrança é criada depois que `createOrder()` devolve o número, fora da transação do estoque;
  - pagamento tardio (`expired` → `paid`): na mesma transação, `transitionOrder(id, 'expired', 'paid', pagamento, tx)` e, se devolveu `true`, `reserveStock(tx, order.stockItemIds, order.quantity)`; sem estoque, desfaz e grava `paid_out_of_stock`;
  - `/api/cron` só precisa chamar `expireOrders()`;
  - ⚠️ "Gerar novo Pix" de um pedido vencido não tem seta no diagrama (`expired` → `awaiting_payment`): decidir se é um pedido novo.
- **Propostas da 3.3 a confirmar com o Gabriel:** no máximo 3 pedidos aguardando o Pix por conta; 15 tentativas de compra a cada 10 minutos por conta; as frases que não estavam no protótipo ("Não há mais essa quantidade em estoque.", "O pedido mínimo é R$ 5,00.", "Você já tem 3 pedidos aguardando o Pix. Pague um deles ou espere o prazo acabar.", "A loja ainda não está recebendo pedidos.", "Não deu para enviar. Confira a internet e tente de novo."); a conta da vendedora vê o botão de comprar, mas o checkout responde 404 para ela.

**3.4 Pix** (pranchetas `Pix` e `PixCelular`, rota `/pedido/[numero]/pix`):
- QR Code e copia e cola com "Copiar código";
- contagem até `expiresAt` (15 minutos, decisão 33), com a página consultando o status a cada 4 s. ⚠️ O Mercado Pago só aceita vencimento de 30 minutos ou mais: a cobrança é criada com 30 e o pedido expira no site em 15. Decidir com o Gabriel se a expiração também cancela a cobrança no provedor;
- `features/payments/server/index.ts` com `createPixCharge` e `fetchPayment`, e `features/payments/server/mercadopago.ts` como única implementação (portada da Checkpoint Geek). Nenhum outro arquivo fala com o Mercado Pago, fora a rota do webhook;
- webhook `/api/webhooks/mercadopago` com assinatura conferida, que busca o pagamento pelo `fetchPayment` (nunca confia só no corpo) e chama `payOrder` (4.4), que chama `transitionOrder` e avisa a Neru;
- `/api/cron`, que chama a mesma expiração da rotina interna (feita na 3.3).
- **Testes:** `webhook idempotente` e `pagamento tardio`.

## Fase 4 · Pedido com chat e painel
**Pronto quando:**
- comprador e vendedora conversam no pedido (a mensagem chega em até 5 s);
- cada passo aparece no chat;
- a Neru marca "Enviado" pelo painel;
- o comprador confirma o recebimento;
- Minhas compras lista os pedidos;
- um pedido pago gera uma mensagem no Discord da Neru.

**4.1 Chat:**
- tabela `messages` e a API do chat (ver Interfaces);
- só o comprador do pedido, a vendedora do pedido e a dona leem e escrevem;
- o texto tem de 1 a 1.000 caracteres;
- limite de 20 mensagens por minuto por usuário (`rate-limit.ts`).
- **Teste:** quem não é do pedido recebe 403 no GET e no POST.
- **Feito na 4.1**, o que as próximas tarefas precisam saber:
  - cada mensagem guarda como quem foi escrita (`author`: `buyer`, `seller`, `owner` ou `system`), porque o papel da conta pode mudar; quem comprou escreve sempre como `buyer`, mesmo sendo a dona;
  - o limite de 20 por minuto é por pessoa, somando todos os pedidos;
  - `lidaPeloOutroEm` (dia 0) não virou coluna: nenhuma tela mostra "lida". Se o painel (4.3) mostrar mensagens não lidas, ela nasce lá;
  - o POST só aceita JSON vindo de uma página deste site (`src/lib/same-origin.ts`): toda rota nova que grava confere isso também;
  - textos dos passos que não estão nas pranchetas [proposta]: "O Pix chegou depois do prazo e o item já tinha esgotado" (`paid_out_of_stock`) e "Pedido cancelado" (`cancelled`). "O prazo para pagar acabou" é da prancheta do Pix.

**4.2 Telas** (pranchetas `Pedido`, `PedidoCelular`, `Compras`, `ComprasCelular`):
- rotas `/pedido/[numero]` e `/minhas-compras`;
- "Confirmar que recebi" leva de `shipped` para `delivered`; sem o clique, a rotina interna faz o mesmo 3 dias depois do envio (decisão 50), com uma mensagem de sistema no chat. **Teste:** `entrega automática` (enviado há 3 dias vira entregue uma vez só; enviado há 2 dias não muda);
- o estado vazio de Minhas compras.
- **Teste:** e2e do comprador mandando uma mensagem e vendo a resposta da vendedora.
- **Feito na 4.2**, o que as próximas tarefas precisam saber:
  - `/pedido/<numero>` serve aos três: comprador, vendedora e dona. Só o comprador vê "Confirmar que recebi". A vendedora e a dona chegam pela lista do painel (4.3, parte A), em `/painel/pedido/<numero>`; o link do aviso no Discord (4.4) pode ir direto para o pedido;
  - "Marcar como enviado" (4.3) é `transitionOrder(id, 'paid', 'shipped')`: o chat e a tela do comprador mudam sozinhos, em até 4 s;
  - pedido esperando o Pix ou vencido continua em `/pedido/<numero>/pix`, e um endereço leva ao outro conforme o estado. O "Pix aprovado" da prancheta do Pix é da 3.4: até lá, um pedido pago vai direto para a própria página;
  - "Avaliar o item" (5.1) entra ao lado de "Item entregue no correio", na `pd-done-row`;
  - envio confiável (pedido do Gabriel, 2026-12-03): a mensagem aparece na hora e, se não for, fica na tela com "Tentar de novo" e "Descartar", mesmo depois de recarregar a página (`components/outbox.ts`). Tentar de novo usa a mesma chave, então nunca repete;
  - o chat junta as mensagens seguidas da mesma pessoa, separa os dias ("Hoje", "Ontem" ou a data), não puxa para o fim quem está lendo acima e deixa o campo acima do teclado do celular (`domain/chat-view.ts`, `components/use-chat-scroll.ts`). O painel (4.3) usa o mesmo `OrderChat`, sem outro chat;
  - ninguém edita, apaga, reage ou cita (decisão 55);
  - `settings` ganhou `opensAtHour` e `closesAtHour` (9 e 23): o texto do horário não servia para o código decidir. A dona edita os números (4.3); desde a 4.3a as frases saem deles;
  - `pnpm seed` cria quatro pedidos do comprador de teste (enviado, pago e dois entregues) e os devolve ao estado inicial quando roda de novo;
  - sem prancheta [proposta]: "Entregue automaticamente, 3 dias depois do envio" no chat, a data por extenso em pedido de outro dia, o lugar do aviso fora do horário, o lado da vendedora, as etiquetas "Aguardando pagamento", "Prazo vencido", "Item esgotado" e "Pedido cancelado", e tudo o que fala de envio: "Enviando…", "Não deu para enviar. Confira a internet e tente de novo.", "Muitas mensagens seguidas. Espere um minuto e tente de novo.", "Tentar de novo" e "Descartar".

**4.5 Print no chat** (decisão 54; pode vir logo depois da 4.2):
- só foto: JPEG, PNG ou WebP. Sem PDF e sem vídeo;
- no computador, cola com Ctrl+V; no celular, escolhe da galeria ou tira na hora;
- privada: abre só para o comprador do pedido, a vendedora dele e a dona (`canSeeOrder`), por uma rota própria que confere o acesso a cada pedido. Nunca pelo endereço público `/imagens`;
- o servidor confere o tipo pelos bytes do arquivo, não pelo nome nem pelo que o navegador diz;
- segue as regras do chat: uma chave por envio (`requestKey`), "Tentar de novo" sem repetir, e nada se edita ou apaga (decisão 55).
- **Teste:** quem não é do pedido recebe 403 na foto; um arquivo que só tem o nome de imagem é recusado.
- **Feito na 4.5**, o que as próximas tarefas precisam saber:
  - o painel (4.3) ganha a foto de graça: ela faz parte do `OrderChat`;
  - até 12 MB e 50 megapixels por foto, 20 fotos a cada 10 minutos por pessoa, uma por mensagem. A foto é regravada em WebP, sem a localização do celular;
  - a foto que falhou sobrevive a recarregar a página, como o texto;
  - **o balde do armazenamento não pode ser público** (itodev e produção): as fotos do chat ficam nele, em `chat/`. `ensureBucket`, que o `pnpm seed` chama, libera só `images/`;
  - **conferir num celular de verdade:** se "Anexar foto" oferece a câmera no Android e se o iPhone manda a foto em JPEG;
  - sem prancheta [proposta]: o botão "Anexar foto"; a prévia "Foto pronta para enviar. Só quem está neste pedido vê." e "Remover a foto"; a foto na bolha e aberta em tela cheia ("Fechar", tocar para ver no tamanho real); e os avisos "Esse arquivo não dá para enviar. Mande uma foto em JPEG, PNG ou WebP.", "Essa foto é muito grande. O limite é 12 MB.", "Essa foto não abriu. Escolha outra.", "Essa foto não abriu. Descarte e mande outra, em JPEG, PNG ou WebP.", "Muitas fotos seguidas. Espere alguns minutos e tente de novo.", "Essa foto não está mais neste aparelho. Descarte e mande de novo." e "Não deu para abrir a foto. Confira a internet e tente de novo.".

**4.3 Painel** (rota `/painel`; **o único painel**, feito à mão; o `(painel)` da Checkpoint Geek serve de referência de tom e de organização; escrito para quem "não entende de tecnologia"):
- **Desenho aprovado** (decisões 56 a 63): `prototipo/painel/`, clicável, com as palavras exatas e o CSS pronto (`painel.css`). O `README.md` de lá diz como abrir cada tela e o que o desenho espera do código;
- a vendedora vê os próprios itens e kits (cria, edita, desativa, envia a foto por `features/media/server/images.ts`) e os pedidos com o chat;
- botão "Marcar como enviado no correio do jogo";
- a dona vê tudo, edita `settings`, escolhe os itens do ranking (decisão 52), dá o papel de vendedor ou dona a um usuário, desativa usuário, cancela ou reembolsa, e vê o alerta de `paid_out_of_stock`.
- **Teste:** a vendedora não vê pedido de outro vendedor (mesmo que a v1 só tenha a Neru).
- **Feito na 4.3a (prazo e horário)**, em `src/features/settings/domain/store-hours.ts`, funções puras que recebem a linha de `settings`:
  - `deliveryTimeText(settings)`, `businessHoursText(settings)`, `offHoursNotice(settings)`: as frases das decisões 48 e 49, escritas a partir dos números. As colunas `deliveryTimeText`, `businessHours` e `offHoursNotice` saíram de `settings`: a tela "Dados da loja" edita só `deliveryMinutes` (de 1 a 1440), `opensAtHour` e `closesAtHour`, e mostra as frases por estas funções;
  - `sendBy(paidAt, settings): Date` ("Enviar até") e `isLate(sendBy, now): boolean` ("atrasado");
  - **decidido:** só contam os minutos com a loja aberta. Pago às 14:02, enviar até 14:32; pago às 3:10 ou às 23:45, até 9:30; pago às 22:50, dez minutos hoje e vinte amanhã, até 9:20 (a decisão 31 não promete nada para a noite);
  - sem prancheta [proposta]: "Entrega em até 30 minutos, a qualquer hora.", só se a loja abrir às 0h e fechar às 24h.
- **Feito na 4.3a (pedidos)**, sem telas. O que as telas chamam:
  - **Ler** (`src/features/orders/server/panel.ts`; `user` é `await getCurrentUser()`; sem login 401, comprador 403):
    - `getPanelCounts(user): Promise<{ toSend, sent, refundDue }>`: os números das abas e do menu (`refundDue` é 0 para a vendedora);
    - `getPanelOrders(user, { view, search?, before? }): Promise<{ orders: PanelOrder[], next: number | null, now }>`. `view` é `'to_send'` (o de prazo mais curto primeiro), `'sent'`, `'refund_due'` (só a dona; a vendedora recebe 403) ou `'all'` (todo pedido que já foi pago, de 50 em 50: `next` vai em `before`; `search` é parte do nick ou o número);
    - `getPanelOrder(user, number): Promise<PanelOrder>`: a carta de um pedido. O chat é o `getOrderPage(user, number)` e o `OrderChat` de sempre;
    - `PanelOrder` traz `sendBy` e `late` (só enquanto espera o envio), `lastMessage`, `hasNewMessage`, `pieces` (para `unitsText`), `kitPieces` e `support`, a caixa "Só a dona vê" (`buyerEmail`, `refundDue`, `refundedAt`, `refundedBy`), que é `null` para a vendedora;
  - **Botões** (`src/features/orders/server/panel-actions.ts`, ações do servidor; o número é o do pedido):
    - `markShipped(number)`: a vendedora do pedido e a dona;
    - só a dona: `markDelivered(number)`, `cancelPaidOrder(number, from, refunded)` (`from` é o estado que estava na tela: `'paid'`, `'shipped'` ou `'paid_out_of_stock'`; `refunded` é a caixa "Já devolvi"), `markRefunded(number)` ("Já devolvi" depois) e `correctNick(number, { nick, nickAgain })`;
    - a resposta é `'done'` (feito, também no segundo clique) ou `'refused'` (o pedido já estava em outro estado). Nos dois casos a página é desenhada de novo. `correctNick` responde `{ answer }` ou `{ errors: { nick?, nickAgain? } }`, com as frases do checkout;
  - **estoque ao cancelar:** volta só de `paid`. Enviado não volta, porque o item está com o comprador; `paid_out_of_stock` nunca tirou;
  - **reembolso:** `paid_out_of_stock` ou `cancelled` sem `refundedAt` é um Pix a devolver. "Já devolvi" grava quem e quando, uma vez, e fecha o pedido que estava `paid_out_of_stock`. A 3.4 decide se o Mercado Pago devolve sozinho;
  - **"Mensagem nova"** é por pessoa (`order_reads`) e some quando ela abre o chat. Conta o que qualquer outra pessoa escreveu, não os passos do pedido. ⚠️ O link para o pedido não pode ter `prefetch={true}`: marcaria como lido sem abrir;
  - o nick corrigido depois do Pix e antes do envio manda um segundo aviso no Discord (decisão 64). O texto é [proposta];
  - ⚠️ um pedido entregue não pode ser cancelado nem reembolsado pelo painel: o diagrama do dia 0 não tem essa seta;
  - sem prancheta [proposta]: as linhas do chat "Pix devolvido" e "Nick corrigido de MestreYury para MestreYuri"; "Todos" não mostra pedido que nunca foi pago.
- **Feito na 4.3b** (só o servidor, sem telas), itens e kits: o que as telas chamam. As regras estão em `docs/ARCHITECTURE.md`, "Items and kits in the panel":
  - ler, em `src/features/catalog/server/panel-items.ts`: `getPanelItems(user): Promise<PanelItem[]>` (a lista, já com os `attributes` de cada item e as `pieces` de cada kit com o estoque de cada uma, para o pergaminho ao lado da bolsa mudar sem outra leitura) · `getPanelItem(user, id): Promise<PanelItemPage>` (editar item ou kit; traz também o preço separado e `inKits`) · `getItemFormOptions(user)` → `{ categories, sellers }` (`sellers` só para a dona) · `getPieceOptions(user, sellerId?)` (o "Trocar" das peças; ao editar um kit, passe o `sellerId` dele);
  - contar, filtrar e buscar enquanto a pessoa digita, em `domain/panel-items.ts` (a lista toda já está na página): `itemState(item)` (`onSale`, `low`, `soldOut`, `hidden`) · `countItems(items)` · `filterItems(items, { state, search })`;
  - gravar, em `server/panel-actions.ts` (ações do servidor; os nomes dos campos estão no comentário de cada uma): `submitItem(anterior, formData)` e `submitKit(anterior, formData)` → `{ saved: { id, slug } }` ou `{ errors, alert }` · `updatePrice(id, digitado)`, `updateStock(id, visto, digitado)` → `{ before, after }` ou `{ error }` · `updateShown(id, naLoja)` → `{ before, after }`;
  - "Desfazer": `updatePrice(id, brlInput(before))`, `updateStock(id, after, String(before))`, `updateShown(id, before)`. Use o `before` da resposta, não o número que estava na tela: pode ter havido uma venda no meio;
  - foto: `POST /api/items/photos` com o arquivo no corpo → 201 `{ key, thumb, full }` (401, 403, 413 acima de 12 MB, 415 não é JPEG, PNG nem WebP, 422 não abre, 429 muitas). A `key` vai no campo `foto` do formulário; vazia, fica a que já tinha;
  - preço digitado: `parseBRL("6,00")` e `brlInput(600)` em `src/lib/money.ts`; os limites de cada campo em `domain/item-form.ts`;
  - desligue o botão enquanto salva: dois envios de um item novo são dois itens;
  - sem desenho [proposta]: kit de 2 ou 3 peças, uma por lugar; preço até R$ 10.000,00 e estoque até 99.999; estoque 0 vale como "não tenho mais nenhum", mesmo que um pedido vencido tenha devolvido unidades; "acabando" a partir de 5, como na loja; o card só risca o preço separado do kit quando ele é maior; a dona escolhe quem vende o item novo; e todas as frases de erro de `domain/item-form.ts`, "Escolha quem vende este item.", "Essa foto não está mais guardada. Escolha de novo." e "Confira 2 campos antes de salvar.";
  - fica para depois: se o preço muda com alguém no checkout, o pedido sai com o preço novo, que a pessoa vê na tela do Pix antes de pagar. Avisar antes, no próprio checkout, entra com a 3.4.
- **Feito na 4.3b, dados da loja, textos, mais vendidos e pessoas** (só o servidor, só para a dona). As regras estão em `docs/ARCHITECTURE.md`, "People", "Store data and best sellers" e "Legal texts":
  - dados da loja, em `src/features/settings/`: `getStoreSettings(user)` (nulo antes do primeiro "Salvar") · `storeFormOf(settings)` (o formulário como abre) · `submitStore(anterior, formData)` → `{ saved: true }` ou `{ errors, alert }` (`server/panel-actions.ts`; os nomes dos campos estão no comentário). As frases de prazo e horário aparecem por `deliveryTimeText`, `businessHoursText` e `offHoursNotice`;
  - textos, em `src/features/legal/server/panel-actions.ts`: `submitText(anterior, formData)` com `pagina` (`terms`, `refund` ou `privacy`), `versao` (a que a página abriu) e `texto` → `{ saved: { version, updatedAt, changed } }` ou `{ error }`. A prévia usa `parseLegalText()` e o `LegalText` da página; a versão e a data vêm de `getStoreSettings`;
  - mais vendidos: `rankingOf(await getPanelItems(user))` → `{ ranked, others }` (`domain/panel-items.ts`; `others` são os que podem entrar) · `updateRanking(ids)` (`catalog/server/panel-actions.ts`) recebe a lista inteira na ordem, até `MAX_RANKING` (8) → `{ before, after }`. Subir, descer, tirar, adicionar e "Desfazer" (`updateRanking(before)`) são a mesma chamada;
  - pessoas, em `src/features/auth/`: `getPeople(user, { search, pages })` → `{ people, total }`, as primeiras `pages` páginas de `PEOPLE_PER_PAGE` (50), donas e vendedoras primeiro (`server/people.ts`) · `ROLE_LABELS` (`domain/people.ts`) · `updateRole(id, role)` e `updateDeactivated(id, desativada)` → `{ before, after }` ou `{ error }` (`server/people-actions.ts`). Na linha com `isYou`, deixe os controles desligados;
  - sem desenho [proposta]: os limites (entrega de 1 a 1.440 minutos, Pix de 5 a 1.440, confirmação de 1 a 30 dias, mínimo de R$ 0 a R$ 10.000,00, texto até 50.000 letras); os links só de WhatsApp e Discord; os itens de quem deixou de vender continuam na loja; "Essa conta foi desativada pela loja."; "Você não pode mudar a sua própria conta. Peça para outra dona."; "Esse texto mudou enquanto você escrevia. Copie o seu, atualize a página e publique de novo."; "Salve primeiro os dados da loja."; e as frases de erro de `settings/domain/store-form.ts` e `legal/domain/publish.ts`;
  - ⚠️ falta para a produção: a primeira dona. Toda conta nova é de comprador, e só uma dona dá o papel de dona. Entra com a preparação da produção;
  - ⚠️ só o texto atual é guardado. O pedido diz qual versão dos termos foi aceita, mas as palavras de uma versão antiga não ficam no banco.
- **Feito na 4.3, parte A (a base do painel e os pedidos).** As regras estão em `docs/ARCHITECTURE.md`, "The panel":
  - telas: `/painel` ("Para enviar", "Enviados", "Todos" com busca e, só para a dona, o cartão do Pix a devolver) e `/painel/pedido/<numero>` (a carta, o chat e, só para a dona, "Só a dona vê"). Os botões são as ações da 4.3a;
  - caminho: "Painel" com o número no menu do site; quem é da loja e entra sem endereço de volta cai em `/painel`; o aviso do Discord abre o pedido no painel;
  - **para as partes B e C**, o que já existe:
    - menu: uma linha nova em `src/features/shell/domain/panel-sections.ts` (`/painel/itens`, `/painel/loja`), junto com a tela. O cabeçalho e a barra do celular saem dali. O ícone novo entra em `src/lib/ui/panel/PanelIcon.tsx`;
    - página: `app/painel/<seção>/page.tsx` dentro de `<main>`, que é do `layout.tsx`. Cada página confere o acesso (`answerAccessError`); o layout não confere. O título da aba é só `title: 'Itens'`;
    - peças prontas em `src/lib/ui/panel/`: `useToast()({ text, undo? })` ("Desfazer"), `PanelDialog` (a pergunta; `data-first` no botão em que o foco começa: use em "Cancelar" ao desativar uma conta), `useSend()` com `SendProblem` (um envio por vez e a frase de quando a internet cai), `KeepFresh`, e `PhoneKeyboard`, que já está no layout;
    - CSS: `panel.css` é a base e `panel-fields.css` os campos, já com as classes `pn-*` do desenho. Cada parte cria o seu arquivo (`panel-items.css`, `panel-store.css`) e acrescenta uma linha no fim de `index.css`;
    - testes: `e2e/panel.spec.ts` (por papel, no computador, iPhone e Android); o campo novo entra em `e2e/focus.spec.ts`, e a tela nova em `e2e/widths.spec.ts`;
    - da lista "Detalhes para resolver na construção" do `README.md` do desenho, ficam para B o nome do pacote em 390 px e para C o foco em "Cancelar";
  - sem desenho [proposta]:
    - avaliação, em "Só a dona vê": "Avaliação", "Aparece na página do item." (ou "do kit.") com "Esconder da loja", e "Escondida. Só o comprador vê." com "Mostrar na loja";
    - listas: "Mostrar mais pedidos"; "Nenhum pedido enviado agora." com "Quando você marcar um pedido como enviado, ele aparece aqui até o comprador confirmar."; "Nenhum pedido ainda."; "Nenhum pedido com esse nick ou número."; e o atraso em dias ("2 dias");
    - pedido: "O pedido 1366 mudou. Confira como ele está agora." e "Rafa_DD mandou uma foto.";
    - pedido cancelado com o Pix ainda por devolver: "O pedido foi cancelado e o Pix ainda não voltou.", "Já devolvi", "Você já devolveu R$ 45,00 para Rafa_DD?", "O comprador recebe o aviso no chat.", "Ainda não" e "Pix do pedido 1366 devolvido.";
    - o e-mail do comprador só aparece quando a conta tem o e-mail confirmado;
    - o texto de exemplo do chat ("Escreva para o comprador") ainda termina em reticências em 320 px; no iPhone SE (375 px) aparece inteiro.
- **Feito na 4.3, parte B (itens e kits).** As regras estão em `docs/ARCHITECTURE.md`, "Items and kits in the panel":
  - telas: `/painel/itens` (a bolsa e o pergaminho), `/painel/itens/novo`, `/painel/itens/novo-kit` e `/painel/itens/<id>` (editar um item ou um kit). A Neru vê e muda só os dela; a dona, os de todos;
  - preço, estoque e "Na loja" mudam no pergaminho, são salvos na hora e têm "Desfazer". A loja mostra na visita seguinte;
  - "Cupons, pacote com 1.000" mantém o "com 1.000" em 390 px: quando o nome não cabe, quem é cortado é o começo;
  - peças novas para a parte C em `src/lib/ui/panel/`: `useToastPlace()` (o que o aviso não pode cobrir), `useNarrow()` e os ícones de olho, lápis, foto, mais, menos e fechar;
  - sem desenho [proposta]:
    - o que "Trocar" abre no kit: "Escolha a roupa" (ou "o chapéu", "a arma"), a busca "Buscar item", a lista com preço e estoque, "Tirar do kit" e "Cancelar". O lugar vazio tem "Escolher". Entram os itens da mesma vendedora que não estão em outro lugar do kit;
    - kit com duas peças: "o estoque das duas baixa junto". Sem desconto, "O comprador economiza" não aparece, como na loja; sem nenhuma peça, o cartão diz "Esgotado";
    - títulos "Novo kit" e "Editar o kit"; "Nome do kit" no cartão enquanto não há nome; "Escolha a categoria" em vez de uma categoria já marcada; item novo com estoque 1 e o atributo "Tipo";
    - só para a dona, com mais de uma vendedora: "Quem vende", "Escolha quem vende" e "Escolha quem vende este item.";
    - foto: "Escolher a foto" quando não há uma, "Enviando a foto", e as frases de erro do chat;
    - depois de salvar, a pessoa fica na página, com "Item salvo." ou "Kit salvo.";
  - ⚠️ esconder um item que é peça não tira o kit da loja (é a regra da 4.3b). O servidor sabe em quais kits ele está (`inKits`), mas o desenho não tem onde dizer isso.
- **Feito na 4.3, parte C (a "Loja", só da dona).** As regras estão em `docs/ARCHITECTURE.md`, "The store's screens":
  - telas: `/painel/loja` (Dados da loja), `/painel/loja/textos`, `/painel/loja/mais-vendidos` e `/painel/loja/pessoas`, com o menu delas ao lado (no celular, em cima). A vendedora não tem a entrada "Loja" e recebe 404 nos quatro endereços;
  - peças que as outras telas podem usar: `PanelSearch` (a busca que vai no endereço), `MoreLink` ("Mostrar mais…", com o foco no primeiro que entrou), `StoreSaveBar` e `panel-save.css` (a barra de salvar, o papel e o botão redondo com ícone);
  - "Desativar a conta" abre com o foco em "Cancelar" (item da lista do desenho);
  - sem desenho [proposta]:
    - mais vendidos: um item escondido aparece como "Pérolas, escondido", ao lado do "esgotado" do desenho; os itens para adicionar estão em ordem alfabética;
    - dados da loja, numa loja que nunca fecha: "Toque num número para mudar. O comprador lê “…a qualquer hora.” na página do item, na hora de comprar e no pedido.";
    - antes do primeiro "Salvar", o formulário abre com 30 minutos, das 9h às 23h, R$ 5,00, 15 minutos e 3 dias, os números do desenho;
    - pessoas: "conta de teste" na linha do e-mail, e só "Pelo Discord" em quem não tem e-mail;
    - textos: "Escreva o texto antes de publicar." e "…atualize a página e publique de novo.", porque o botão é "Publicar". "Negrito" de novo tira o negrito;
    - no computador, "Título", "Negrito" e "Lista" ficam presos embaixo do cabeçalho: os textos de verdade são mais compridos que a tela;
  - ⚠️ o rascunho de um texto vive só na tela: sair de "Textos" sem publicar perde o que foi digitado, como no desenho.

**4.4 Aviso no Discord** (decisão 24):
- quando o pedido vai para `paid`, `notifySeller` manda uma mensagem no canal da Neru pelo webhook `DISCORD_WEBHOOK_PEDIDOS`, com o número do pedido, o item, a quantidade e o link do painel. O texto é [proposta];
- sem o segredo configurado, não envia e não dá erro;
- uma falha do Discord nunca desfaz nem atrasa o "Pix aprovado".
- **Teste:** com o Discord fora do ar, o pedido fica `paid` do mesmo jeito.
- **Feito na 4.4**, o que a 3.4 e a 4.3 precisam saber:
  - só `payOrder()` (`features/orders/server/pay.ts`) leva um pedido a `paid`, e é ela que avisa, depois do commit e uma vez só. O webhook do Mercado Pago chama `payOrder`; o pagamento tardio (`expired` → `paid`) entra no mesmo arquivo;
  - `paid_out_of_stock` não avisa a Neru: quem resolve é a dona;
  - o link vai para `/painel/pedido/<numero>` (desde a 4.3, parte A) e é montado só em `orderLink()` (`features/notifications/domain/paid-notice.ts`), para os dois avisos;
  - uma tentativa só: se o Discord falhar, fica uma linha no log e o aviso daquela venda não é repetido.

## Fase 5 · Avaliações e textos
**Pronto quando:**
- o comprador avalia depois de entregue, e a avaliação aparece na página do item e do Kit com estrelas pequenas;
- termos, reembolso, privacidade e rodapé vêm do painel.

**5.1 Avaliações:**
- tabela `reviews` (uma por pedido, de 1 a 5 estrelas, comentário opcional de até 500 caracteres);
- o "Avaliar o item" no pedido como no protótipo (v77);
- o resumo "★ 5,0 · 21 avaliações" e a lista na página do item e do Kit;
- a dona pode esconder uma avaliação.
- **Teste:** só pedido `delivered` avalia; segunda avaliação do mesmo pedido = 409.
- **Feito na 5.1**, o que as próximas tarefas precisam saber:
  - o comprador também muda a própria avaliação ("Editar avaliação"). A data não muda;
  - **o botão está em "Só a dona vê"** (4.3, parte A). `setReviewVisible(user, número do pedido, true ou false)` já confere que é a dona e tira a avaliação da página, da contagem e da média. O comprador continua vendo a dele, com o aviso de que a loja escondeu;
  - **para o painel (4.3):** o seed cria 355 pedidos entregues de compradores inventados, sem chat, só para as avaliações da demo (`provider = 'demo'`). A lista de pedidos precisa de páginas, e esses não são pedidos para atender;
  - nome em público: o do Discord. Conta com Google mostra o primeiro nome e a inicial ("Maria S."), e nome vazio ou com cara de e-mail vira "Comprador" [proposta];
  - a avaliação de um kit é do kit, não das peças. A página abre com 3 e mostra até as 100 mais novas;
  - na demo, o "Super Cesto de Frutas de Newton" passou de 4,7 para 4,8: cinco avaliações não dão média 4,7. As listas prontas usam "Bia_Lua" no lugar de "Rafa_DD", que é o comprador de teste;
  - "N disponíveis" sozinho (sem vendas da semana) virou uma etiqueta pequena, no lugar da caixa larga;
  - nas larguras entre as pranchetas: as peças do kit ficam uma por linha até 767 px e de 900 a 1179 px, e "Mais itens à venda" mostra 2 por linha de 600 a 767 px e 3 de 768 a 1099 px. A cena do kit acompanha a largura da moldura;
  - para um campo não ficar atrás do teclado do celular, use `useAboveKeyboard()` (`src/lib/ui/use-above-keyboard.ts`);
  - sem prancheta [proposta]: "Ver mais avaliações"; "Este item ainda não tem avaliações. Quem compra avalia depois de receber." (e "Este kit…"); "Editar avaliação", "Salvar avaliação" e "Cancelar"; "464 de 500 caracteres"; "Escolha de 1 a 5 estrelas."; "Não deu para enviar. Confira a internet e tente de novo."; "Muitas tentativas seguidas. Espere alguns minutos e tente de novo."; "Este pedido já tem uma avaliação. Salve para trocar pela nova."; "A loja escondeu esta avaliação. Ela não aparece na página do item."; e o link "Avaliações" no agradecimento.

**5.2 Textos** (pranchetas `Termos`, `Reembolso`, `Privacidade` e as de celular):
- rotas `/termos`, `/reembolso`, `/privacidade`;
- índice "Nesta página";
- conteúdo em Markdown (um campo de texto no painel, com pré-visualização), guardado em `settings`, com versão e data. Sem o Payload não há editor de texto rico [proposta];
- o rodapé mostra os dados legais só quando preenchidos, sem colchetes na tela.
- **Teste:** mudar o texto no painel aparece no site sem novo deploy.
- **Feito (parte pública):** as três páginas leem o Markdown de `settings`, e o rodapé e o checkout apontam para elas (no checkout, em outra aba, para não perder o que foi digitado). Com o texto mudado no banco, a página muda sem novo build (teste `e2e/legal.spec.ts`). Como o texto vira página: `docs/ARCHITECTURE.md`, "Legal texts".
- **Feito (o editor):** "Textos" e "Dados da loja", em `/painel/loja` (4.3, parte C). A prévia é desenhada pelo mesmo `parseLegalText()` e pelo `LegalText` da página. Mudar um texto, o prazo ou os mais vendidos no painel aparece no site na visita seguinte (teste em `e2e/panel.spec.ts`).
- **Propostas a confirmar com o Gabriel:** página sem texto mostra "Este texto ainda não foi publicado."; a data da versão vem do dia em que o texto foi salvo (nos de exemplo, 3 de dezembro de 2026); HTML digitado aparece como texto; Enter quebra a linha; o visual de listas, subtítulos e avisos dentro do texto, que o protótipo não desenha.
- **Frases provisórias do protótipo que não batem com o dia 0** (mantidas; a Café decide no texto final, decisão 38):
  - Termos, "Entrega": "Prazo: [a confirmar]", mas o prazo já foi decidido (decisão 48);
  - Reembolso, "Pix não pago": "Prazo do Pix: [a confirmar]", mas são 15 minutos (decisão 33); e "Você pode gerar um novo Pix" ainda não existe no site (3.4);
  - Termos e Reembolso, nick errado: "avise no chat antes da entrega", mas a regra é antes do envio (decisão 34). O checkout usa a mesma frase;
  - Reembolso, "Item que não chegou": o vendedor "entrega ou devolve o valor", mas só a dona cancela e reembolsa;
  - Privacidade, "Dados que guardamos" e "Senha": "só o nick", mas o login guarda também id, e-mail, nome e avatar do Discord ou Google;
  - Privacidade, "Contato": "[e-mail de contato]", mas o e-mail já existe (decisão 37); WhatsApp e Discord da loja ainda não têm link;
  - nenhum texto diz que o pedido vira "entregue" sozinho 3 dias depois do envio (decisão 50), nem fala da regra do DDTank sobre venda por dinheiro (decisão 47).

## Fase 6 · Demo no itodev
**Pronto quando:**
- o itodev está no ar no Cubeship, com o seed de demo;
- `/api/health` responde 200;
- o e2e completo passa contra o itodev com uma conta por papel;
- o teste de carga rodou e o resultado está no dia 0;
- o `HANDOFF.md` tem o link, o login por papel e o que clicar.

**6.1 Deploy:**
- app, banco Postgres 17 próprio do itodev e armazenamento no Cubeship (o armazenamento ainda não existe lá: criar);
- os segredos;
- a rotina interna de expiração ligada;
- o deploy pelo release-kit (Cubeship).
- **Teste:** health e smoke de checkout no itodev.
- **Feito (2026-12-02, `docs/ITODEV.md`):**
  - no Cubeship: projeto `lojinha-do-cafezin`, ambiente `itodev`, banco `lojinha-itodev-db` (Postgres 17), armazenamento `storage` (RustFS com volume, porque o Cubeship não tem armazenamento gerenciado), app `web` montado do `Dockerfile`, domínio `lojinha-itodev.13-140-33-41.sslip.io` e health `/api/health`;
  - o seed roda quando o servidor sobe (`SEED_ON_BOOT=1`), cria o bucket e é recusado em produção. Rodar o seed de novo = fazer o deploy de novo;
  - ⚠️ cada restart re-semeia: estoque, preços e configurações do itodev voltam aos do seed. A 6.2 precisa contar com isso (ou desligar `SEED_ON_BOOT`).
- **Feito (2026-12-10):** `BETTER_AUTH_SECRET` (aleatório) e `DEMO_PASSWORD` (a do `.env.example`) no app `web`; o workflow Deploy do release-kit instalado; as variáveis `DEPLOY_URL` e `DEPLOY_TEST_APPS` = `lojinha-do-cafezin/itodev/web` no repositório. Cada rc da `release/v0.1` sobe sozinho no itodev (o Gabriel escolheu o deploy automático em 10/12).
- **Smoke de checkout (10/12):** como `comprador@lojinha.test`, no celular (375 px): item com 3 disponíveis → "Comprar agora" → login → "Finalizar compra" → nick duas vezes, LV 20 e termos → "Pagar com Pix" → `/pedido/1360/pix` ("Aguardando pagamento", R$ 18,00, contagem de 15 min); o estoque foi a 2. Depois de 15 min a rotina deu o pedido como "Prazo vencido" e o estoque voltou a 3. O pagamento de verdade fica para a 3.4. Print em `.screenshots/6.1/smoke-pix-375.jpg`.
- **Feito em 10/12, depois do acesso ao repositório:** o primeiro deploy (nº 1033, `bad41b5`); `/api/health` com `db` e `routine` em `ok` (a rotina interna de expiração roda); login da dona, da Neru e do comprador pelo `/entrar`, cada um onde deve cair, e a Neru recebe 404 em `/painel/loja`; prints em `.screenshots/6.1/` (375, 768 e 1440 px).
- **Deploy automático conferido (10/12):** o merge do PR #54 criou o `v0.1.49-rc`, e o Release o subiu no itodev pela chave `github-lojinha-do-cafezin-deploy` (deploy nº 1034, verde, health `ok`). Nenhum push disparou build sozinho no Cubeship.

**6.2 E2E e entrega:**
- Playwright contra o itodev: comprador (entrar, comprar, Pix de teste, chat, confirmar, avaliar), vendedora (painel, enviado) e dona (configuração muda o rodapé);
- o `HANDOFF.md` e o checklist de produção: domínio, Mercado Pago real, URLs de retorno do Discord e do Google, e a decisão 25 (ambiente e banco separados do itodev, backup diário guardado fora do servidor, um teste de restauração feito);
- produção só com o sim do Gabriel.
- **Feito (10/12):** `pnpm e2e:itodev` (`e2e-itodev/roles.spec.ts`, `scripts/e2e-itodev.mjs`, `docs/ITODEV.md` "End-to-end check"), fora do CI. Faz um redeploy do itodev antes de cada aparelho (o seed tem um só pedido pago para a vendedora) e outro no fim, pelo deploy hook do Cubeship (segredo, passado no shell).
  - ✅ desktop (1440 px), iPhone (WebKit) e Android, 3 de 3 em cada: comprador entra, compra uma pérola até a tela do Pix ("Aguardando pagamento", estoque reservado), escreve no chat do pedido enviado do seed, confirma que recebeu e avalia (a avaliação aparece no item); vendedora marca o pedido pago do seed como enviado e o comprador o vê enviado; dona muda a cidade em Painel → Loja e o rodapé mostra.
  - ⏳ pagar o Pix: espera a 3.4 (Mercado Pago).
  - ⚠️ um Pix aberto por conta: cada aparelho espera o Pix do anterior vencer (até 15 min), então a rodada inteira leva uns 45 min. O PC precisa ficar acordado: uma rodada caiu quando ele dormiu no meio da espera.
  - `HANDOFF.md`: o link, o login de cada papel e o que clicar, para a Café; e o checklist da produção (Pix real, ambiente e banco separados, backup diário fora do servidor, teste de restauração, domínio, URLs de retorno do Discord e do Google, segredos, deploy). Só escrito: nada em produção.

**6.3 Teste de carga** (decisão 26):
- 500 pessoas ao mesmo tempo (10 vezes o pico) contra o itodev, com dados do seed: home, catálogo, item, a tela do Pix consultando a cada 4 s e o chat a cada 4 s;
- sem Pix de verdade e sem escrever no Mercado Pago;
- medir contra as metas do dia 0: páginas em menos de 1 s, QR em menos de 3 s, mensagem em até 5 s;
- anotar no dia 0 ("Volume e velocidade") o resultado, o uso de CPU e memória do servidor e o primeiro ponto que cedeu.
- ⚠️ O servidor é dividido com outros projetos: avisar o Gabriel antes de rodar.
- **Feito (10/12, 11h09–11h15, com o sim do Gabriel):** `pnpm load:itodev` (k6 2.4.0), com os vizinhos de produção `crm`, `comanda`, `arenaz` e `checkpoint-geek` de freio. O resultado contra as metas está no dia 0, "Volume e velocidade".
  - Rampa de 50 pessoas por minuto: parada na mão aos 3 min, com cerca de 150 pessoas, no primeiro ponto que cedeu. A home levava de 1,2 a 2,4 s, e o app estava com 1,1 núcleo. Até ali: 3.265 pedidos, 0 erros, nenhum vizinho 2× mais lento.
  - Confirmação com 50 pessoas: o freio parou o teste aos 16 s, com 14 pessoas. O `checkpoint-geek` respondeu em 591 ms; o normal era 295 ms. Na rampa até 150 esse freio não disparou, então pode ser oscilação do próprio vizinho, mas isso não foi provado. Não foi repetida.
  - ⚠️ Achado: cada página da loja é montada a cada visita, sem cache entre visitas (decisão da 1.5, `docs/ARCHITECTURE.md`, "Rendering"). Sem carga, a home já gasta cerca de 0,65 s no servidor e pesa 225 KB. O dia 0 pede "páginas geradas e revalidadas". Guardar as páginas públicas entre visitas é o que leva a loja dos ~100–150 aos 500: tarefa 6.4.

**6.4 Páginas guardadas entre visitas** (decisão 26, achado da 6.3; pedida pelo Gabriel em 10/12):
- a home, o catálogo por filtro, o item e o kit são montados na primeira visita e guardados na memória do servidor (`src/lib/store-cache.ts`; `docs/ARCHITECTURE.md`, "Kept pages"). Muda a decisão da 1.5 ("sem cache entre visitas");
- toda gravação do que essas páginas mostram chama `storeChanged()` depois do commit: item, kit, preço, estoque, mostrar, pedido criado, pago, expirado (a rotina também) ou cancelado, avaliação, dados da loja e "mais vendidos";
- atraso máximo de 60 s, só no que muda sem gravação do site (os 7 dias das "vendas na semana", mudança direto no banco);
- nada muda para quem está logado: pedido, chat, Pix, checkout, login e painel continuam montados a cada visita; o cabeçalho das páginas guardadas pergunta quem está logado em `GET /api/account`;
- medido no PC, build de produção: home de 27–46 para 657 páginas por segundo, item de 104 para 1.078;
- feito quando: `pnpm check` e `pnpm e2e` passam ✅ (e2e: 230 passaram); o PR entra na `release/v0.1`; o teste de carga no itodev, com o sim do Gabriel, mostra páginas abaixo de 1 s no p95 no maior degrau que os freios deixarem; o resultado vai para o dia 0.
- **Feito (10/12):** PR #63 (squash 22414eb) na `release/v0.1`; a rc v0.1.55-rc foi para o itodev sozinha.
  - Teste de carga das 13h39 às 13h52, com o sim do Gabriel: a rampa chegou às 500 pessoas sem nenhum freio. Páginas p95 0,56 s, Pix 2,15 s, chat 2,71 s, 23 erros em 56.108 pedidos, vizinhos p95 393 ms. O app chegou a 1,34 núcleo e 457 MB; o banco, a 14%.
  - Uma primeira rodada parou com 46 pessoas: o k6 não pedia gzip e comparava os vizinhos com uma medida feita com gzip. O script agora pede gzip, como um navegador.
  - Durante o teste, outra sessão fez um deploy do site (13h42) e um build do comanda levou o servidor a 67% (13h46–13h50). Detalhes no dia 0.
