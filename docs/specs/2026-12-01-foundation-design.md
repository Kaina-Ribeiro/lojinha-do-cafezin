# Foundation design · Lojinha do Cafezin

Date: 2026-12-01 · Status: **approved by Gabriel on 2026-12-01** · Covers: task 1.1 of
`docs/plans/site-v1.md` and the conventions every later phase builds on.

Product spec and decisions 1 to 27 stay in `docs/dia-0.md` (Portuguese, approved). This document
does not reopen them. It decides **how the code is laid out, named, checked and documented**.

## Intent

Gabriel works alone on this store and will change the code himself. The foundation must be:

- **easy to understand**: open one folder and see everything about one subject;
- **secure by default**: the safe way is the only obvious way to read or write data;
- **fast**: public pages under 1 s (target from the dia 0);
- **modern but stable**: latest stable versions only, nothing beta or experimental;
- **well documented, in English**.

Why now: folders, names and language are the most expensive things to change once six phases sit
on top of them.

## Goals, non-goals, anti-goals

**Goals**

1. A clean Next.js project that boots with an empty database and answers `/api/health`.
2. One written set of rules for folders, imports, naming, security and tests, enforced by lint
   where possible.
3. One command per job (`pnpm dev`, `pnpm check`, `pnpm seed`…).
4. Documentation a newcomer can follow: `README.md`, `docs/ARCHITECTURE.md`, `CLAUDE.md`.

**Non-goals** (not built now)

- Any screen, table of the data model or seed: those are tasks 1.2 to 1.6.
- Tailwind, Turborepo, a `packages/` folder, tRPC, a state library, Storybook, an i18n library,
  a repository/ORM abstraction layer, feature flags, Dependabot.

**Anti-goals** (would make this a failure even if it works)

- An "enterprise" layout where changing one label means reading ten files.
- A `lib/` folder that becomes a drawer for everything (Checkpoint Geek has 20 loose files).
- Portuguese and English mixed in identifiers.
- Any data route that exists without an access check.

## Constraints

- Stack fixed by the dia 0: Next.js, Postgres 17, Drizzle, Better Auth, Mercado Pago Pix,
  S3-compatible storage, Docker on Cubeship.
- Release flow fixed by `RELEASING.md` (release-kit): branch `type/short-name`, PR into
  `release/v0.1`, Conventional Commits title, squash merge.
- Checkpoint Geek (`C:\Users\gabri\Documents\projects\checkpoint-geek`) is a reference, never
  copied in bulk (decision 21).
- Dev equals prod: real Postgres in Docker, never SQLite, never a mocked database.
- Screen text and visuals come from the approved prototype, in Portuguese.

## Approaches considered

|       | Layout                                                                                     | Trade-off                                                | Result                                        |
| ----- | ------------------------------------------------------------------------------------------ | -------------------------------------------------------- | --------------------------------------------- |
| A     | By type: `src/lib/*.ts`, `src/components`, `src/app` (the original plan)                   | Simple at first; `lib` grows into a drawer               | Rejected                                      |
| **B** | **By feature: `src/features/<feature>/` with its own data, actions, components and tests** | One folder per subject; needs a lint rule for boundaries | **Chosen by Gabriel, 2026-12-01**             |
| C     | Separate packages + Turborepo                                                              | Maximum separation; heavy for a solo developer           | Rejected (the plan had already dropped turbo) |

B also matches the layout Gabriel already uses in `comanda_app/apps/menu-web`
(`features/<x>/components` + `features/<x>/domain`) and the official Next.js data security guide
(a server-only data layer that checks access and returns minimal data).

## Decisions

### D1 · Language (decided by Gabriel: "everything in English")

| In English                                                                                           | In Portuguese                                                                                                                                                                              |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Code identifiers, file and folder names                                                              | Text shown on screen (the prototype's exact words)                                                                                                                                         |
| Database tables, columns and enum values                                                             | Page URLs the buyer sees: `/itens`, `/item/[slug]`, `/kit/[slug]`, `/comprar/[slug]`, `/pedido/[numero]`, `/minhas-compras`, `/painel`, `/entrar`, `/termos`, `/reembolso`, `/privacidade` |
| Comments, TSDoc, README, new docs, commit and PR titles                                              | URL filter values: `?categoria=perolas&qualidade=epico&ordem=menor-preco`                                                                                                                  |
| API routes: `/api/health`, `/api/cron`, `/api/orders/[number]/messages`, `/api/webhooks/mercadopago` | `docs/dia-0.md`, `docs/SPEC-telas-comprador.md` and `docs/plans/site-v1.md` (approved with the client)                                                                                     |

[My proposal, not objected to] Page URLs and filter values stay Portuguese because the buyer reads
them. When a second game server opens, the dia 0 proposes a prefix (`/classico/itens`); because
pages are thin (D3), that is moving route folders, not rewriting features. The catalog feature maps URL values to the English enums in one place
(`features/catalog/domain/filters.ts`).

Postgres names are `snake_case`; TypeScript names are `camelCase` (Drizzle `casing: 'snake_case'`).

### D2 · Project shape

- **One package at the repository root.** No `apps/web`, no workspace packages. [My call: the plan
  marked `apps/web` as a proposal; one `package.json` is easier to read, and moving into a
  workspace later is one `git mv`.]
- Source in `src/`, import alias `@/` → `src/`.

```
.
├─ src/
│  ├─ app/                    # ROUTES ONLY. Thin pages, layouts and route handlers.
│  │  ├─ (store)/             #   public store pages (Portuguese URL segments)
│  │  ├─ painel/              #   admin panel (phase 4)
│  │  └─ api/                 #   health, cron, webhooks, chat
│  ├─ features/               # ONE FOLDER PER SUBJECT
│  │  └─ <feature>/
│  │     ├─ components/       #   React components (+ CSS Modules when needed)
│  │     ├─ domain/           #   pure rules and types: no database, no Next.js imports
│  │     └─ server/           #   server-only: queries.ts (reads), actions.ts (writes)
│  ├─ db/                     # Drizzle client, schema, migrations
│  ├─ lib/                    # SHARED AND SMALL: env, money, dates, rate-limit
│  ├─ styles/                 # design tokens and global CSS from the design system
│  └─ instrumentation.ts      # boot checks; the Pix expiry routine from phase 3
├─ e2e/                       # Playwright tests
├─ scripts/                   # seed, migrate, CI helpers
├─ docs/                      # ARCHITECTURE.md, specs, plans, dia 0
├─ prototipo/                 # approved prototype (read-only reference)
├─ docker-compose.yml  Dockerfile  .env.example
└─ README.md  CLAUDE.md  RELEASING.md
```

**Features planned** (each created by the phase that needs it, not now):
`game-servers` (the DDTank servers the store sells on, D11), `catalog` (items, kits, categories,
stock), `media` (image upload and URLs), `settings`,
`auth` (session, roles, access rules), `orders`, `payments`, `chat`, `notifications`, `reviews`,
`admin` (panel screens).

### D3 · Import rules (enforced by ESLint)

1. `app/` may import from `features/` and `lib/`. It holds no business rule and no database call.
2. Only server-only modules import `@/db`: `features/*/server/**`, plus two infrastructure
   modules, `lib/rate-limit.ts` and `lib/health.ts` (used by `/api/health`), and `scripts/`.
   Each of them starts with `import 'server-only'`. Components and `domain/` never touch the
   database.
3. `features/*/domain/**` is pure: it imports only other `domain/` folders and `lib/`.
4. A feature may use another feature only through its `domain/` and `server/` folders, never its
   `components/`.
5. `lib/` imports from no feature. It holds only what several features share: `env`, `money`,
   `dates`, `rate-limit`, `health`. Anything about one subject goes to that feature.
6. Only `lib/env.ts` reads `process.env`.

No barrel `index.ts` files: they blur the server/client boundary in Next.js. Import the file.

### D4 · Names other phases rely on

This replaces the "Interfaces entre fases" table of the plan. Portuguese name → English name.

| Was (plan)                                                                                                         | Now                                                                                                                  | Where                                                       |
| ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `usuarios` · `papel` (`comprador`/`vendedor`/`dona`)                                                               | `users` · `role` (`buyer`/`seller`/`owner`)                                                                          | `src/db/schema`                                             |
| `servidores` (servidor do jogo) · `ultimos_nicks`                                                                  | `game_servers` · `last_nicks` (one nick per user per game server)                                                    | `src/db/schema`                                             |
| `getServidorAtual()`                                                                                               | `getCurrentGameServer()`                                                                                             | `features/game-servers/server/queries.ts`                   |
| `vendedores`, `categorias`, `items` (`tipo`, `servidor`), peças do kit                                             | `sellers`, `categories`, `items` (`kind`: `item`/`kit`, `gameServerId`; `slug` unique per game server), `kit_pieces` | `src/db/schema`                                             |
| `qualidade`: `comum`, `raro`, `excelente`, `epico`                                                                 | `quality`: `common`, `rare`, `excellent`, `epic`                                                                     | `src/db/schema`                                             |
| `precoCentavos`, `totalCentavos`, `estoque`, `ativo`, `precoSeparadoCentavos`                                      | `priceCents`, `totalCents`, `stock`, `active`, `separatePriceCents`                                                  | `src/db/schema`                                             |
| `configuracoes` · `getConfiguracoes()`                                                                             | `settings` · `getSettings()`                                                                                         | `features/settings/server/queries.ts`                       |
| `pedidos` (`servidor` copiado do item), `mensagens`, `avaliacoes`                                                  | `orders` (`gameServerId` copied from the item), `messages`, `reviews`                                                | `src/db/schema`                                             |
| `StatusPedido`: `aguardando_pagamento`, `pago`, `pago_sem_estoque`, `enviado`, `entregue`, `expirado`, `cancelado` | `OrderStatus`: `awaiting_payment`, `paid`, `paid_out_of_stock`, `shipped`, `delivered`, `expired`, `cancelled`       | `features/orders/domain/order-status.ts`                    |
| `transicionar(...)`                                                                                                | `transitionOrder(...)`                                                                                               | `features/orders/server/transition.ts`                      |
| `db` (`lib/db.ts`)                                                                                                 | `db`                                                                                                                 | `src/db/client.ts`                                          |
| `formatarReais(centavos)`                                                                                          | `formatBRL(cents)` → `"R$ 18,00"`                                                                                    | `src/lib/money.ts`                                          |
| `getUsuarioAtual()` · `exigirPapel(u, papeis)`                                                                     | `getCurrentUser()` · `requireRole(user, roles)`                                                                      | `features/auth/server/session.ts`                           |
| `souDona`, `souVendedorDoItem`, `souVendedorDoPedido`, `souCompradorDoPedido`                                      | `isOwner`, `isSellerOfItem`, `isSellerOfOrder`, `isBuyerOfOrder`                                                     | `features/auth/domain/access.ts`                            |
| `salvarImagem(arquivo)` · `urlDaImagem(chave, tamanho)`                                                            | `saveImage(file)` · `imageUrl(key, size)`                                                                            | `features/media/server/images.ts`                           |
| `reservar(itemId, qtd)` · `devolver(itemId, qtd)`                                                                  | `reserveStock(itemId, qty)` · `releaseStock(itemId, qty)`                                                            | `features/catalog/server/stock.ts`                          |
| `criarPix(pedido)` · `buscarPagamento(id)` · `provedor` + `idNoProvedor`                                           | `createPixCharge(order)` · `fetchPayment(id)` · `provider` + `providerPaymentId`                                     | `features/payments/server/` (`index.ts` + `mercadopago.ts`) |
| `avisarVendedor(pedido)`                                                                                           | `notifySeller(order)`                                                                                                | `features/notifications/server/notify-seller.ts`            |

Environment variable names from the dia 0 are already English and do not change.

### D5 · Versions (exact, pinned; latest stable on 2026-12-01)

| Package                                | Version                       | Note                                                                                                |
| -------------------------------------- | ----------------------------- | --------------------------------------------------------------------------------------------------- |
| Node.js                                | 24 (LTS)                      | `.node-version` + `engines`; same major in Docker and CI                                            |
| pnpm                                   | 12.14.0                       | `packageManager` field                                                                              |
| next · react · react-dom               | 16.4.6 · 19.3.1               | The plan said 16.3; 16.4.6 is the current stable                                                    |
| typescript                             | **6.0.3**                     | Not 7.0.2: with TypeScript 7 `next build` type-checks only through an experimental option           |
| drizzle-orm · drizzle-kit              | 0.45.4 · 0.31.11              | 1.0 is still a release candidate; it changes the migrations folder format, a one-time upgrade later |
| pg                                     | 8.23.1                        | [My call] node-postgres driver with one shared pool                                                 |
| zod                                    | 4.6.7                         | Input and environment validation                                                                    |
| vitest · @playwright/test              | 5.1.2 · 1.65.1                |                                                                                                     |
| eslint · eslint-config-next · prettier | 10.16.0 · 16.4.6 · latest 3.x | Official Next.js lint path; ESLint also enforces D3                                                 |
| better-auth                            | 1.7.29 (phase 2)              | 1.8 is beta: do not use                                                                             |

`sharp` and `@aws-sdk/client-s3` arrive with task 1.2.

### D6 · Security baseline

1. **Environment** (`src/lib/env.ts`): one Zod schema, validated when the server boots. A missing
   or malformed variable stops the boot with a readable message. Integration keys stay optional
   in development, as in Checkpoint Geek. `APP_ENV` is `local`, `itodev` or `production`; the
   schema **refuses `DEMO_MODE=1` when `APP_ENV=production`**.
2. **Data layer**: all reads and writes live in `features/*/server/`. Each exported function
   checks access first, validates input with Zod, and returns only the columns the caller needs
   (never a whole row carrying an e-mail).
3. **Server actions and route handlers are public endpoints**: each one authenticates, authorizes
   and validates on its own. `proxy.ts` may redirect, but is never the only check.
4. **HTTP headers** in `next.config.ts`: `X-Content-Type-Options`, `Referrer-Policy`,
   `Permissions-Policy`, `Strict-Transport-Security`, `frame-ancestors 'none'`, and
   `poweredByHeader: false`.
5. **Content Security Policy**: enforced from day one (the store loads no third-party script). A
   static policy in the headers, not a per-request nonce, because a nonce forces every page to
   render on each request and breaks the cached catalog pages (D7). ⚠️ Not verified against the
   Next.js 16.4 CSP guide: the builder reads it first and uses hash/SRI-based CSP if it is stable
   there; otherwise `script-src 'self' 'unsafe-inline'` with the reason written in a comment.
6. **Rate limit** (`src/lib/rate-limit.ts`): fixed window in a Postgres table `rate_limits`,
   ported from Checkpoint Geek (one atomic upsert, safe across app copies; client IP from
   `X-Real-IP`, set by Cubeship's proxy).
7. **Dependencies**: exact versions, `--frozen-lockfile` in CI and Docker, `pnpm audit --prod`
   in CI, build scripts allowed only for a named list, and a release-age delay for new versions
   if pnpm 12 supports it (verify in the pnpm docs).
8. **Docker**: multi-stage build, Next.js `standalone` output, non-root user, healthcheck on
   `/api/health`.
9. **Secrets**: `.env` is git-ignored; `.env.example` lists every variable with a one-line
   comment and no real value.
10. **Errors**: no stack trace reaches the browser; `error.tsx` and `not-found.tsx` in Portuguese.

### D7 · Performance baseline

- Server Components by default. A Client Component only where the user interacts (theme button,
  filters, the Kit animation).
- Home, catalog, item and Kit data are cached and revalidated by tag when an item changes
  (dia 0: "páginas geradas e revalidadas quando o item muda"). Cache keys and tags carry the
  game server id (D11), so a second game server never serves the first one's cached list. ⚠️ Use the caching API that is
  **stable** in 16.4 (verify `use cache` + tags in the docs; fall back to time-based revalidation).
- React Compiler on, if stable in 16.4 (verify).
- Plus Jakarta Sans through `next/font` (self-hosted, no layout shift).
- Images through `next/image`; thumbnails are generated at upload (task 1.2).
- The theme is applied before first paint by a tiny inline script (no flash); it is covered by
  the CSP through its hash.
- One database pool for the app; queries select explicit columns and use joins, never a query
  inside a loop. Indexes are designed with each table in task 1.2.

### D8 · Tests and checks

- **Unit** (`*.test.ts`, next to the file): `domain/` and `lib/`. No database.
- **Integration** (`*.int.test.ts`, next to the file): `server/` functions against the real
  Postgres from `docker-compose.yml` (a separate `lojinha_test` database).
- **End to end** (`e2e/`): Playwright, with projects at 375 and 1440 px.
- **Smoke** (task 1.1's test): the app boots with an empty database, migrations apply, and
  `GET /api/health` returns 200 `{ ok: true, db: true }`.
- Tests are written before the code (plan rule).
- **CI**: the release-kit job `pr-checks` already runs `lint` and `typecheck`. A second workflow
  `.github/workflows/ci.yml` runs tests, the build and the smoke test with a Postgres service.
  Every job has `timeout-minutes`. Making it a _required_ check changes a ruleset, so that step
  waits for Gabriel's yes.

### D9 · Commands

| Command                                                   | Does                                                      |
| --------------------------------------------------------- | --------------------------------------------------------- |
| `pnpm db:up` / `pnpm db:down`                             | Start / stop Postgres (port 5435) and the local storage   |
| `pnpm db:generate` / `pnpm db:migrate`                    | Create a migration from the schema / apply migrations     |
| `pnpm dev` · `pnpm build` · `pnpm start`                  | Next.js                                                   |
| `pnpm lint` · `pnpm typecheck` · `pnpm test` · `pnpm e2e` | Each check alone                                          |
| `pnpm check`                                              | lint + typecheck + test in one go (run before every push) |
| `pnpm format`                                             | Prettier                                                  |
| `pnpm seed`                                               | Demo data (task 1.3)                                      |

Migrations run when the container starts, before the server (a failed migration stops the
deploy, which the release-kit health check detects).

### D10 · Documentation

- `README.md`: what the project is, a three-command quickstart, the commands table, links.
- `docs/ARCHITECTURE.md`: the folder map, the import rules, how a request flows
  (`page → feature server function → access check → database`), **"How to add a feature" step
  by step**, the Portuguese → English glossary, and the security checklist for a new action.
- `CLAUDE.md`: commands, conventions and the language rule, for AI sessions.
- Every exported function and type has a TSDoc comment saying what it is for and why. Every
  module starts with a short header comment explaining its role.
- `docs/dia-0.md` gets decisions 28 (code in English), 29 (folders by feature) and 30 (app at
  the root), and its glossary column "No código" switches to the English names.
  `docs/plans/site-v1.md` gets the new paths and the D4 table. Both stay in Portuguese.

### D11 · Game server (decision 27 of the dia 0, added 2026-12-01)

The store is not tied to one DDTank server: every item and every order belongs to a game server,
and the last nick is kept per game server. v1 ships with one ("DD Clássico") and no switch screen.
What that means for the foundation:

1. **The word "server" alone is reserved for the machine and for Next.js** (`server/` folders,
   `server-only`, Server Components). The DDTank server is **always** `gameServer` /
   `game_servers` / "game server" in code, comments and docs. Never `server`, `servers` or
   `serverId` for the entity. This is the English version of the dia 0 rule ("sempre servidor do
   jogo").
2. **Item queries cannot forget the game server.** Every function in
   `features/catalog/server/` that lists or finds items takes `gameServerId` as a required
   argument. Pages get it from `getCurrentGameServer()`. Listing items without it does not
   compile, which turns the plan rule "nunca liste itens sem ele" into a type error.
3. `getCurrentGameServer()` is the **only** place that decides which game server is in use. In
   v1 it returns the single active one. With a switch screen, only it, the header and the route
   folders change.
4. A slug identifies an item only together with its game server: lookups are always
   `(gameServerId, slug)`.
5. Settings stay global. The client confirmed on 2026-12-01 that the new game server follows the
   same rules as DD Clássico (dia 0, decision 46). If that ever changes, they move from `settings`
   to `game_servers`; `getSettings()` callers are few and all in `server/` folders.

## Left to the builder

- The ESLint mechanism for D3 (`no-restricted-imports` patterns or a boundaries plugin).
- Whether `src/db/schema` is one file or one file per feature.
- The local S3-compatible image for `docker-compose.yml` (the plan suggests MinIO; check that it
  still publishes maintained images, otherwise pick another).
- Pool size, log format, Prettier options, exact CSP string.
- For task 1.2: shape `users` so Better Auth (phase 2) can use it directly instead of needing a
  migration (check Better Auth 1.7's core `user` fields).

## Done when (task 1.1)

- `pnpm install && pnpm db:up && pnpm db:migrate && pnpm dev` opens a placeholder page.
- `GET /api/health` returns 200 `{ ok: true, db: true }`.
- `pnpm check` passes; an import that breaks D3 fails `pnpm lint` (shown with one example).
- Booting with `DEMO_MODE=1` and `APP_ENV=production` fails with a clear message (test).
- `docker build` produces an image that runs as non-root and passes its healthcheck.
- CI is green on the PR into `release/v0.1`.
- `README.md`, `docs/ARCHITECTURE.md` and `CLAUDE.md` exist; dia 0 and the plan are updated.

## Sources (read 2026-12-01)

- Next.js project structure: https://nextjs.org/docs/app/getting-started/project-structure
- Next.js data security guide: https://www.nextjs.org/docs/app/guides/data-security
- OWASP Next.js cheat sheet: https://cheatsheetseries.owasp.org/cheatsheets/Nextjs_Security_Cheat_Sheet.html
- Next.js ESLint config: https://nextjs.org/docs/app/api-reference/config/eslint
- Next.js and TypeScript 7: https://nextjs.org/docs/app/api-reference/config/next-config-js/useTypeScriptCli
- Drizzle releases: https://orm.drizzle.team/docs/latest-releases
- Versions: `npm view <package> version` on 2026-12-01
