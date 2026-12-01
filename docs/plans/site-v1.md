# Site v1 da Lojinha do Cafezin · plano de implementação

> **Para quem executa:** cada fase roda numa sessão nova (regra do Gabriel). Ao abrir a fase, leia este plano, o `docs/dia-0.md` e o código citado da Checkpoint Geek. Use `superpowers:writing-plans` para detalhar as tarefas da fase em `docs/plans/site-v1-fase-N.md`, com teste antes do código. Depois execute com `superpowers:subagent-driven-development`. Ao terminar cada tarefa, atualize a linha de status abaixo.

**Objetivo:** pôr no ar a loja da Café (Neru). O comprador entra com Discord ou Google, compra um item ou kit, paga no Pix e acompanha a entrega no correio do jogo pelo chat do pedido.

**Arquitetura (fechada em 2026-12-01, decisões 19 a 26 do dia 0):** um app Next.js só, começado limpo neste repositório. **Sem Payload.**
- Um app `apps/web` com a loja, o painel e a API juntos (decisão 19).
- Postgres 17 com Drizzle; login com Better Auth (Discord e Google); um painel só, feito à mão em `/painel` (decisão 20).
- Pix pelo Mercado Pago com webhook, atrás de uma peça trocável em `lib/pagamentos/` (decisão 23); imagens em armazenamento S3 compatível.
- O visual sai das pranchetas aprovadas do protótipo e do design system.
- **A Checkpoint Geek é referência, não base** (decisão 21; `C:\Users\gabri\Documents\projects\checkpoint-geek`, repo `Kaina-Ribeiro/geek-store`). Portamos, reescrevendo com Drizzle e sem importar nada do Payload: `mercadopago.ts`, a rota do webhook, `stock.ts`, `order-moves.ts`, a rota de cron, `rate-limit.ts` e `env.ts`.
- **Sem API automática:** nenhuma rota de dados nasce sozinha. Toda rota e toda ação do servidor conferem o acesso com `lib/acesso.ts`.

**Tecnologias:** Next 16.3, React 19.2, Node 22+, pnpm 12, Postgres 17, vitest e Playwright (as mesmas versões da Checkpoint Geek), mais Drizzle (com drizzle-kit para as migrações) e Better Auth, cada um na última versão estável no dia da fase 1. ⚠️ A pesquisa de 2026-12-01 achou páginas da documentação 1.8 do Better Auth ainda em beta: use a estável.

**Estrutura** [proposta de quem escreveu o plano]: workspace pnpm com um app só, `apps/web`. Sem turbo e sem `packages/ui` enquanto não existir um segundo pacote.

**Spec:** `docs/dia-0.md` (aprovado em 2026-12-01) e `docs/SPEC-telas-comprador.md`.

**Visual (fonte da verdade):**
- Protótipo: https://claude.ai/artifact/LbSoS1tPm8U91nd676Uisf. Cada tela tem uma prancheta `.dc.html`; baixe com a ação `read` do Artifact e `path` = `project/<Tela>.dc.html`.
- Design system: https://claude.ai/artifact/Q45QcRaVFWcDEiRK7Cm4vW (`project/tokens.json`, `project/components/bundle.css`).

## Status
**Fase 1 liberada:** a arquitetura foi fechada em 2026-12-01 (decisões 19 a 26 do dia 0).

| Fase | Tarefa | Status |
|---|---|---|
| 1 | 1.1 Projeto limpo (Next.js + Drizzle), Postgres e armazenamento no Docker, CI | ⏳ |
| 1 | 1.2 Tabelas `usuarios`, `servidores`, `vendedores`, `categorias`, `items`, `configuracoes` e o envio de imagens | ⏳ |
| 1 | 1.3 Seed: Neru, 9 categorias, os 24 itens e o Kit Bakufu do protótipo, uma conta por papel | ⏳ |
| 1 | 1.4 Tokens, tema claro/escuro, cabeçalho e rodapé | ⏳ |
| 1 | 1.5 Home (desktop responsiva + celular) | ⏳ |
| 1 | 1.6 Página do item, página do Kit, catálogo com filtros | ⏳ |
| 2 | 2.1 Checklist do Gabriel: app do Discord e cliente OAuth do Google (dev e itodev) | ⏳ |
| 2 | 2.2 Login Discord e Google (Better Auth), sessão, tela Entrar, cabeçalho logado | ⏳ |
| 2 | 2.3 Papéis e acesso (`exigirPapel`, `lib/acesso.ts`), testes da matriz "Quem vê o quê" | ⏳ |
| 3 | 3.1 Checklist do Gabriel: termos do Mercado Pago lidos e conta sandbox | ⏳ |
| 3 | 3.2 Tabela `pedidos`, estados e `transicionar` | ⏳ |
| 3 | 3.3 Checkout (nick 2×, nível 20, termos, quantidade) e reserva de estoque | ⏳ |
| 3 | 3.4 Pix do Mercado Pago, tela do Pix, webhook idempotente, expiração | ⏳ |
| 4 | 4.1 Tabela `mensagens`, API do chat e mensagens de sistema | ⏳ |
| 4 | 4.2 Tela do Pedido com chat e "Confirmar que recebi"; Minhas compras | ⏳ |
| 4 | 4.3 Painel da vendedora e da dona (um painel só) | ⏳ |
| 4 | 4.4 Aviso no Discord da Neru quando o pedido fica pago | ⏳ |
| 5 | 5.1 Avaliações: avaliar no pedido, estrelas na página do item | ⏳ |
| 5 | 5.2 Textos editáveis: termos, reembolso, privacidade, rodapé, prazos | ⏳ |
| 6 | 6.1 Deploy no itodev (Cubeship): app, banco, armazenamento, segredos, health | ⏳ |
| 6 | 6.2 E2E de ponta a ponta por papel no itodev e HANDOFF.md | ⏳ |
| 6 | 6.3 Teste de carga: 500 pessoas ao mesmo tempo no itodev | ⏳ |

## Regras para todas as fases
- **Dinheiro:**
  - inteiro em centavos (`precoCentavos`, `totalCentavos`); total = preço × quantidade;
  - na tela, "R$ 18,00", sempre por `formatarReais(centavos)`.
- **Datas:** UTC no banco, `America/Sao_Paulo` na tela ("Hoje, 14:02").
- **Textos:**
  - pt-BR, falando com "você", com as palavras exatas do protótipo;
  - o que não está no protótipo é marcado como [proposta] no PR e vai na lista do relatório.
- **Sem verificado:** nada de "vendedor verificado", selo ✓ ou nota do vendedor. Avaliações discretas: "★ 5,0 · 21 avaliações" e estrelas pequenas.
- **Checkout:**
  - o texto da caixa é exatamente "Estou ciente que meu personagem é LV 20";
  - o nick é digitado duas vezes;
  - é um item ou kit por pedido, com quantidade (sem carrinho).
- **Pagamento:** só Pix. Só `lib/pagamentos/mercadopago.ts` e a rota do webhook falam com o Mercado Pago; o resto do código usa `lib/pagamentos` (decisão 23).
- **Acesso:** não existe API automática. Toda rota e toda ação do servidor chamam `exigirPapel` ou uma função de `lib/acesso.ts` antes de ler ou gravar.
- **Servidor do jogo** (decisão 27):
  - todo item e todo pedido tem um servidor do jogo (tabela `servidores`; na v1, só o DD Clássico);
  - toda consulta de itens filtra por `getServidorAtual()`: nunca liste itens sem ele;
  - a v1 **não** tem tela de troca nem mostra o nome do servidor: nada muda no visual aprovado.
- **Itens pendentes com a Café** (prazo, mínimo, prazo do Pix, horário, rodapé, termos):
  - leia de `getConfiguracoes()`, nunca fixe no código;
  - o padrão do seed: prazo do Pix 30 min, valor mínimo R$ 5,00 (500 centavos), "Prazo de entrega: até 2 horas", horário "todos os dias, das 9h às 23h", rodapé sem CNPJ até ser preenchido.
- **Tema:** abre claro; o sol/lua troca `data-theme`. Nada de corpo todo escuro no claro, site marrom, neon, cara de bet ou visual infantil.
- **Kit:** a animação aprovada do Kit não muda.
- **Responsivo:** conferir 375, 768, 1024 e 1440 nos dois temas, sem rolagem lateral, com foco visível e "reduzir movimento" respeitado.
- **Git:**
  - branch por tarefa, PR para `release/v0.1`;
  - CI verde, squash-merge, apagar a branch;
  - produção, mudanças nas configurações do repositório (rulesets, segredos) e a troca da branch padrão `master` → `main` só com o sim do Gabriel.
- **Comandos:**
  - `pnpm db:up`, `pnpm dev`, `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm seed`, `pnpm e2e`;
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
   - se ainda há estoque, reserva de novo e marca `pago`;
   - se não há, o pedido fica `pago_sem_estoque` (só a dona vê) e aparece um aviso no painel para reembolsar.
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
Os nomes que as outras fases usam são estes; não mude sem atualizar o plano.

| Onde | Nome | O que é |
|---|---|---|
| `apps/web/src/db/schema.ts` · `apps/web/src/lib/db.ts` | as tabelas do Drizzle · `db` (a conexão) | o banco; as migrações saem do drizzle-kit |
| `apps/web/src/lib/dinheiro.ts` | `formatarReais(centavos: number): string` | "R$ 18,00" |
| `apps/web/src/lib/configuracoes.ts` | `getConfiguracoes(): Promise<Configuracoes>` | lê a linha única da tabela `configuracoes`, com cache |
| `apps/web/src/lib/servidor.ts` | `getServidorAtual(): Promise<Servidor>` | o servidor do jogo em uso; na v1 devolve o único ativo. É o único ponto que muda quando existir a tela de troca |
| `apps/web/src/lib/auth.ts` | `getUsuarioAtual(): Promise<Usuario \| null>` · `exigirPapel(u: Usuario \| null, papeis: Papel[]): Usuario` (lança 401/403) | sessão do comprador, da vendedora e da dona (Better Auth por baixo) |
| `apps/web/src/lib/acesso.ts` | `souDona(u)`, `souVendedorDoItem(u, item)`, `souVendedorDoPedido(u, pedido)`, `souCompradorDoPedido(u, pedido)` | funções puras de acesso, usadas por toda rota e ação do servidor |
| `apps/web/src/lib/imagens.ts` | `salvarImagem(arquivo): Promise<{ chave, largura, altura }>` · `urlDaImagem(chave, tamanho)` | envia para o armazenamento S3 e gera as miniaturas com sharp |
| `apps/web/src/lib/pedido-estados.ts` | `type StatusPedido = 'aguardando_pagamento' \| 'pago' \| 'pago_sem_estoque' \| 'enviado' \| 'entregue' \| 'expirado' \| 'cancelado'` · `transicionar(pedidoId: number, de: StatusPedido, para: StatusPedido, extra?: Partial<Pedido>): Promise<boolean>` (UPDATE condicional; `true` se mudou; cria a mensagem de sistema) | base de `order-moves.ts` da Checkpoint Geek |
| `apps/web/src/lib/estoque.ts` | `reservar(itemId: number, qtd: number): Promise<boolean>` · `devolver(itemId: number, qtd: number): Promise<void>` | UPDATE `estoque = estoque - qtd WHERE estoque >= qtd`; base de `stock.ts` |
| `apps/web/src/lib/pagamentos/index.ts` | `criarPix(pedido): Promise<{ provedor, idNoProvedor, qrCode, copiaECola, expiraEm }>` · `buscarPagamento(idNoProvedor)` | a peça trocável do Pix (decisão 23). A única implementação na v1 é `pagamentos/mercadopago.ts`, portada da Checkpoint Geek |
| `apps/web/src/lib/avisos.ts` | `avisarVendedor(pedido): Promise<void>` | manda a mensagem no Discord da Neru (`DISCORD_WEBHOOK_PEDIDOS`); uma falha aqui nunca desfaz o pagamento |
| `apps/web/src/app/api/pedidos/[numero]/mensagens/route.ts` | `GET ?depois=<ISO>` → mensagens novas · `POST { texto }` | o chat consulta a cada 4 s com a página aberta |
| `apps/web/src/app/api/cron/route.ts` | `POST` com `Authorization: Bearer <CRON_SECRET>` | expira Pix vencidos; também roda por uma rotina interna a cada 60 s (`instrumentation.ts`), segura em mais de uma cópia do app |
| `apps/web/src/app/api/health/route.ts` | `GET` → 200 `{ ok, db }` | "no ar e saudável" |

---

## Fase 1 · Base, catálogo e páginas públicas
**Pronto quando:**
- `pnpm db:up && pnpm seed && pnpm dev` mostra a home, o catálogo, o item e o Kit iguais às pranchetas do protótipo em 375, 768, 1024 e 1440, nos dois temas;
- o catálogo filtra por categoria, qualidade e texto, e ordena;
- `pnpm test`, `pnpm typecheck` e `pnpm lint` passam;
- o CI está verde no PR para `release/v0.1`.

**1.1 Projeto limpo** (decisão 21: nada é copiado em bloco da Checkpoint Geek).
- Crie `apps/web` com Next.js (saída `standalone`), `pnpm-workspace.yaml`, vitest e Playwright.
- Banco: Drizzle + drizzle-kit, `src/db/schema.ts` e `src/lib/db.ts`.
- `docker-compose.yml` com Postgres 17 na porta 5435 e um armazenamento S3 compatível local (ex.: MinIO) [proposta], para o dev ficar igual à produção.
- `Dockerfile` e o script de checagem do CI (typecheck, lint, testes e um build com Postgres de serviço).
- Porte da Checkpoint Geek, reescrevendo sem o Payload: `env.ts` e `rate-limit.ts` (a tabela de limites vira uma tabela do Drizzle).
- O release-kit e a branch `release/v0.1` já existem (PRs #1 e #2): não reinstale.
- **Teste:** CI verde com um teste "smoke": o app sobe com o banco vazio e `/api/health` responde 200.

**1.2 Tabelas** conforme a tabela "Modelo de dados" do dia 0, com estes nomes exatos:
- `usuarios`, `servidores` (os servidores do jogo, decisão 27), `vendedores`, `categorias`, `items` (inclui `tipo: 'item' | 'kit'`), as peças do kit numa tabela filha de `items`, e `configuracoes` (uma linha só);
- todo item tem `servidor`, e o `slug` é único dentro do servidor;
- `qualidade` é uma lista fixa: `comum`, `raro`, `excelente`, `epico`.
- Escreva a migração com o drizzle-kit.
- `lib/imagens.ts`: envio para o armazenamento S3 com miniaturas (sharp). ⚠️ O Cubeship ainda não tem armazenamento configurado: criar o do itodev entra na fase 6.
- **Teste:** criar um item e um kit pelo Drizzle; o kit expõe `precoSeparadoCentavos` como a soma das peças. Dois itens com o mesmo `slug` convivem em servidores diferentes e, no mesmo servidor, o segundo é recusado.

**1.3 Seed** (`pnpm seed`, roda de novo sem duplicar):
- o servidor do jogo "DD Clássico", a vendedora Neru e as 9 categorias com os ícones do protótipo;
- os 24 itens da vitrine e o Kit Bakufu Feminino Completo (R$ 69,99, separado R$ 90,00, resta 1), com os dados das pranchetas (imagens em `local/blobs` do protótipo ou baixadas do canvas);
- a linha de `configuracoes` com os padrões das Regras para todas as fases;
- as contas `dona@lojinha.test`, `neru@lojinha.test` e `comprador@lojinha.test`, com as senhas no `.env.example` e um login de teste por e-mail e senha que só liga com `DEMO_MODE=1` (local e itodev), nunca em produção.

**1.4 Visual base:**
- tokens do `tokens.json` como variáveis CSS, claro e escuro;
- as classes do `bundle.css`;
- a fonte Plus Jakarta Sans;
- o cabeçalho e o rodapé da home, com o menu de três linhas abaixo de 1100 (telas internas) e de 999 (home);
- o botão sol/lua.

**1.5 Home:**
- a seção `Main.dc.html` com as regras responsivas aprovadas (até 1199, até 999, até 767) e a `HomeCelular.dc.html` para até 430;
- os dados vêm do banco: ranking pelos `items` mais vendidos e vitrine;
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
- cria ou acha o usuário pela conta do Discord ou do Google; `usuarios` guarda o papel;
- liga as contas por e-mail só se o e-mail for verificado nos dois (ver Pontos de atenção, 5);
- sessão em cookie httpOnly, guardada no Postgres;
- telas `Entrar` e `EntrarCelular`;
- voltar para a página de onde a pessoa veio (`?voltar=`).
- **Teste:** `ligar contas` e o callback com `state` inválido (recusado, sem criar sessão).

**2.3 Papéis:**
- `comprador` é o padrão;
- `vendedor` e `dona` são dados pelo seed até a fase 4; depois, pela dona no painel;
- regras de acesso em `src/lib/acesso.ts`, chamadas em toda rota e ação do servidor (não há API automática).
- **Teste:** uma linha de "Quem vê o quê" por teste (visitante não cria pedido; comprador não lê pedido de outro; vendedora não vê `configuracoes`).

## Fase 3 · Checkout e Pix
**Pronto quando:**
- com o sandbox do Mercado Pago, um Pix pago no simulador vira "Pix aprovado" sozinho;
- um Pix vencido expira e devolve o estoque;
- os testes de corrida passam.

**3.1 Checklist do Gabriel:**
- ⚠️ **Antes de começar a fase:** ler nos termos do Mercado Pago se a conta aceita venda de itens virtuais de jogo (decisão 23). Se não aceitar, a fase já nasce com outro provedor (Asaas ou Efí) em `lib/pagamentos/`, e este checklist muda;
- conta de teste no Mercado Pago, credenciais de teste e o webhook apontando para o itodev;
- segredos `MP_ACCESS_TOKEN` e `MP_WEBHOOK_SECRET`.

**3.2 Pedidos:**
- tabela `pedidos` (campos do dia 0, com a cópia do nome, preço e imagem do item, o `servidor` copiado do item, e `provedor` + `idNoProvedor` no pagamento) e número sequencial a partir de 1001;
- `pedido-estados.ts` com o diagrama do dia 0, mais `pago_sem_estoque`.
- **Teste:** cada transição válida muda; cada transição inválida devolve `false` sem mudar.

**3.3 Checkout** (pranchetas `Checkout` e `CheckoutCelular`, rota `/comprar/[slug]`, exige login):
- valida o valor mínimo pela configuração, os dois nicks, a caixa do nível 20 e os termos (guarda a versão);
- reserva o estoque e cria o pedido `aguardando_pagamento` na mesma transação;
- guarda o último nick do comprador naquele servidor do jogo (`ultimos_nicks`) e preenche o campo com ele na próxima compra no mesmo servidor.
- **Testes:** `nicks`, `reserva concorrente` (2 pedidos paralelos para estoque 1: um sucesso, um "Esse item acabou de esgotar") e `valor mínimo`.

**3.4 Pix** (pranchetas `Pix` e `PixCelular`, rota `/pedido/[numero]/pix`):
- QR Code e copia e cola com "Copiar código";
- contagem até `expiraEm`, com a página consultando o status a cada 4 s;
- `lib/pagamentos/index.ts` com `criarPix` e `buscarPagamento`, e `pagamentos/mercadopago.ts` como única implementação (portada da Checkpoint Geek). Nenhum outro arquivo fala com o Mercado Pago, fora a rota do webhook;
- webhook `/api/webhooks/mercadopago` com assinatura conferida, que busca o pagamento pelo `buscarPagamento` (nunca confia só no corpo) e chama `transicionar`;
- expiração pela rotina interna (60 s, em `instrumentation.ts`) e por `/api/cron`.
- **Testes:** `webhook idempotente`, `pagamento tardio` e `expira e devolve estoque uma vez`.

## Fase 4 · Pedido com chat e painel
**Pronto quando:**
- comprador e vendedora conversam no pedido (a mensagem chega em até 5 s);
- cada passo aparece no chat;
- a Neru marca "Enviado" pelo painel;
- o comprador confirma o recebimento;
- Minhas compras lista os pedidos;
- um pedido pago gera uma mensagem no Discord da Neru.

**4.1 Chat:**
- tabela `mensagens` e a API do chat (ver Interfaces);
- só o comprador do pedido, a vendedora do pedido e a dona leem e escrevem;
- o texto tem de 1 a 1.000 caracteres;
- limite de 20 mensagens por minuto por usuário (`rate-limit.ts`).
- **Teste:** quem não é do pedido recebe 403 no GET e no POST.

**4.2 Telas** (pranchetas `Pedido`, `PedidoCelular`, `Compras`, `ComprasCelular`):
- rotas `/pedido/[numero]` e `/minhas-compras`;
- "Confirmar que recebi" leva de `enviado` para `entregue`;
- o estado vazio de Minhas compras.
- **Teste:** e2e do comprador mandando uma mensagem e vendo a resposta da vendedora.

**4.3 Painel** (rota `/painel`; **o único painel**, feito à mão; o `(painel)` da Checkpoint Geek serve de referência de tom e de organização; escrito para quem "não entende de tecnologia"):
- a vendedora vê os próprios itens e kits (cria, edita, desativa, envia a foto por `lib/imagens.ts`) e os pedidos com o chat;
- botão "Marcar como enviado no correio do jogo";
- a dona vê tudo, edita `configuracoes`, dá o papel de vendedor ou dona a um usuário, desativa usuário, cancela ou reembolsa, e vê o alerta de `pago_sem_estoque`.
- **Teste:** a vendedora não vê pedido de outro vendedor (mesmo que a v1 só tenha a Neru).

**4.4 Aviso no Discord** (decisão 24):
- quando o pedido vai para `pago`, `avisarVendedor` manda uma mensagem no canal da Neru pelo webhook `DISCORD_WEBHOOK_PEDIDOS`, com o número do pedido, o item, a quantidade e o link do painel. O texto é [proposta];
- sem o segredo configurado, não envia e não dá erro;
- uma falha do Discord nunca desfaz nem atrasa o "Pix aprovado".
- **Teste:** com o Discord fora do ar, o pedido fica `pago` do mesmo jeito.

## Fase 5 · Avaliações e textos
**Pronto quando:**
- o comprador avalia depois de entregue, e a avaliação aparece na página do item e do Kit com estrelas pequenas;
- termos, reembolso, privacidade e rodapé vêm do painel.

**5.1 Avaliações:**
- tabela `avaliacoes` (uma por pedido, de 1 a 5 estrelas, comentário opcional de até 500 caracteres);
- o "Avaliar o item" no pedido como no protótipo (v77);
- o resumo "★ 5,0 · 21 avaliações" e a lista na página do item e do Kit;
- a dona pode esconder uma avaliação.
- **Teste:** só pedido `entregue` avalia; segunda avaliação do mesmo pedido = 409.

**5.2 Textos** (pranchetas `Termos`, `Reembolso`, `Privacidade` e as de celular):
- rotas `/termos`, `/reembolso`, `/privacidade`;
- índice "Nesta página";
- conteúdo em Markdown (um campo de texto no painel, com pré-visualização), guardado em `configuracoes`, com versão e data. Sem o Payload não há editor de texto rico [proposta];
- o rodapé mostra os dados legais só quando preenchidos, sem colchetes na tela.
- **Teste:** mudar o texto no painel aparece no site sem novo deploy.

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

**6.2 E2E e entrega:**
- Playwright contra o itodev: comprador (entrar, comprar, Pix de teste, chat, confirmar, avaliar), vendedora (painel, enviado) e dona (configuração muda o rodapé);
- o `HANDOFF.md` e o checklist de produção: domínio, Mercado Pago real, URLs de retorno do Discord e do Google, e a decisão 25 (ambiente e banco separados do itodev, backup diário guardado fora do servidor, um teste de restauração feito);
- produção só com o sim do Gabriel.

**6.3 Teste de carga** (decisão 26):
- 500 pessoas ao mesmo tempo (10 vezes o pico) contra o itodev, com dados do seed: home, catálogo, item, a tela do Pix consultando a cada 4 s e o chat a cada 4 s;
- sem Pix de verdade e sem escrever no Mercado Pago;
- medir contra as metas do dia 0: páginas em menos de 1 s, QR em menos de 3 s, mensagem em até 5 s;
- anotar no dia 0 ("Volume e velocidade") o resultado, o uso de CPU e memória do servidor e o primeiro ponto que cedeu.
- ⚠️ O servidor é dividido com outros projetos: avisar o Gabriel antes de rodar.
