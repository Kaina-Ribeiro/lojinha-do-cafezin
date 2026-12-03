# Phase 1 · Part 1: Project Foundation (task 1.1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A clean Next.js project at the repository root that boots against an empty Postgres, answers `/api/health`, and enforces the folder, security and naming rules of the design with lint and tests.

**Architecture:** One package, source in `src/`. Routes in `src/app` stay thin; business code lives in `src/features/<feature>/{components,domain,server}`; `src/db` holds the Drizzle client, schema and migrations; `src/lib` holds only what several features share. The rules are executable: ESLint blocks forbidden imports and a vitest file proves it.

**Tech Stack:** Node 24, pnpm 12.14.0, Next.js 16.4.6, React 19.3.1, TypeScript 6.0.3, Drizzle 0.45.4 + drizzle-kit 0.31.11, pg 8.23.1, Zod 4.6.7, vitest 5.1.2, Playwright 1.65.1, ESLint 10.16.0, Prettier 3.10.1, Postgres 17 in Docker.

**Spec:** `docs/specs/2026-12-01-foundation-design.md` (approved 2026-12-01). Product spec: `docs/dia-0.md`. Master plan: `docs/plans/site-v1.md`.

**Scope:** task 1.1 only. Tasks 1.2 to 1.6 get their own sections in this file when their turn comes (1.2 and 1.3 need the data model of the dia 0; 1.4 to 1.6 need the prototype boards read first).

**Moved out of 1.1, on purpose:**

- The local S3-compatible storage container → task 1.2, where `features/media` is its first user.
- `error.tsx` and `not-found.tsx` in Portuguese → task 1.4, where the header, footer and approved texts exist.
- `pnpm seed` → task 1.3.

## Status

| Task                                           | Status |
| ---------------------------------------------- | ------ |
| 1 Skeleton, tooling and `formatBRL`            | ✅     |
| 2 Architecture rules as lint + tests           | ✅     |
| 3 Environment validation                       | ✅     |
| 4 Database, migrations and rate limit          | ✅     |
| 5 Health, security headers, boot and e2e smoke | ✅     |
| 6 Docker image and CI                          | ✅     |
| 7 Documentation and PR                         | ✅     |

## Global Constraints

- **English** for identifiers, files, tables, columns, enum values, comments, docs, commits. Screen text and page URLs are Portuguese (design D1).
- The word **"server" alone** means the machine or the Next.js server side. The DDTank server is always `gameServer` / `game_servers` (design D11).
- Versions are **exact** (no `^` or `~`), as listed in Tech Stack and in Task 1.
- `snake_case` in Postgres, `camelCase` in TypeScript (Drizzle `casing: 'snake_case'`).
- Import rules of design D3; no barrel `index.ts` files, except `src/db/schema/index.ts` (Drizzle needs one schema object).
- Only `src/lib/env.ts` reads `process.env` inside `src/`. Config files at the root may read it.
- Every exported function and type has a TSDoc comment (what it is for, why); every module starts with a header comment saying its role.
- Real Postgres in tests. Never SQLite, never a mocked database.
- Prettier options, same as Checkpoint Geek: `singleQuote: true`, `trailingComma: "all"`, `printWidth: 100`, `semi: false`.
- Git: one branch `feat/foundation` from `release/v0.1`, one commit per task (Conventional Commits), one PR into `release/v0.1`, squash merge.
- Never touch `prototipo/`, `RELEASING.md`, `.github/workflows/pr-checks.yml`, `.github/workflows/release.yml`, `.github/rulesets/`.
- Before deciding a Next.js detail, read the docs shipped with the installed version: `node_modules/next/dist/docs/`.

## Review Focus

Failure modes the design implies and that are easy to miss. Each has a test in the task that owns the code.

1. **Postgres is down while the app runs.** `/api/health` must answer 503 `{ ok: false, db: false }` in about 2 s, not hang. → Task 5.
2. **Two copies of the app boot at the same time.** Both run migrations; exactly one applies them, neither crashes. → Task 4.
3. **Environment values with stray spaces, an empty string or a trailing slash.** Trimmed; empty counts as unset; `https://x.com/` becomes `https://x.com`. → Task 3.
4. **Rate limit under parallel requests and a forged `X-Forwarded-For`.** Ten parallel hits with `max: 5` allow exactly five; the client cannot choose its own IP. → Task 4.
5. **Money that is not a whole, non-negative number of cents.** `formatBRL(18.5)`, `formatBRL(-1)` and `formatBRL(NaN)` throw instead of printing a wrong price. → Task 1.

---

### Task 1: Skeleton, tooling and `formatBRL`

**Files:**

- Create: `package.json`, `pnpm-workspace.yaml`, `.node-version`, `.gitignore`, `.gitattributes`, `.editorconfig`, `.prettierrc.json`, `.prettierignore`, `eslint.config.mjs`, `tsconfig.json`, `next.config.ts`, `vitest.config.ts`
- Create: `src/app/layout.tsx`, `src/app/page.tsx`, `src/test/empty.ts`
- Create: `src/lib/money.ts` · Test: `src/lib/money.test.ts`

**Interfaces:**

- Produces: `formatBRL(cents: number): string` in `src/lib/money.ts`; the scripts `dev`, `build`, `start`, `lint`, `typecheck`, `format`, `format:check`, `test`, `test:unit`, `check`; the alias `@/` → `src/`.

- [ ] **Step 1: Create the branch.** `git switch release/v0.1 && git pull && git switch -c feat/foundation`

- [ ] **Step 2: Write `package.json` by hand** (no `create-next-app`). `"private": true`, `"type": "module"`, `"packageManager": "pnpm@12.14.0"`, `"engines": { "node": ">=24" }`. Exact versions:
  - dependencies: `next 16.4.6`, `react 19.3.1`, `react-dom 19.3.1`, `server-only 0.0.1`, `zod 4.6.7`
  - devDependencies: `typescript 6.0.3`, `eslint 10.16.0`, `eslint-config-next 16.4.6`, `prettier 3.10.1`, `vitest 5.1.2`, `tsx 4.23.15`, `babel-plugin-react-compiler 1.0.0`, `@types/react 19.3.3`, plus the latest `@types/node` 24.x and `@types/react-dom` 19.x (`npm view <pkg>@<major> version`)
  - scripts:
    ```json
    "dev": "next dev",
    "build": "next build && node scripts/copy-standalone-assets.mjs",
    "start": "node --env-file-if-exists=.env .next/standalone/server.js",
    "lint": "eslint .",
    "typecheck": "next typegen && tsc --noEmit",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "test": "vitest run",
    "test:unit": "vitest run --project unit",
    "check": "pnpm lint && pnpm typecheck && pnpm format:check && pnpm test"
    ```
    (`scripts/copy-standalone-assets.mjs` is created in Task 5; until then `build` is only `next build`.)

- [ ] **Step 3: Supply-chain settings in `pnpm-workspace.yaml`** (settings only, no `packages:`): `minimumReleaseAge: 1440`. Run `pnpm install`. If pnpm 12 rejects the setting, remove it and say so in the PR. If a pinned version is younger than one day, pin the previous patch and say so in the PR. Then run `pnpm ignored-builds`: allow (`onlyBuiltDependencies`) only packages that fail without their build script, one comment each.

- [ ] **Step 4: Config files.**
  - `.node-version`: `24`. `.gitattributes`: `* text=auto eol=lf`. `.gitignore`: `node_modules`, `.next`, `.env`, `.env.*` except `.env.example`, `test-results`, `playwright-report`, `*.tsbuildinfo`, `next-env.d.ts`.
  - `tsconfig.json`: Next.js defaults plus `"strict": true`, `"noUncheckedIndexedAccess": true`, `"target": "ES2022"`, `"moduleResolution": "bundler"`, `"paths": { "@/*": ["./src/*"] }`; exclude `prototipo` and `node_modules`.
  - `.prettierrc.json`: the options in Global Constraints. `.prettierignore`: `prototipo/`, `.next/`, `pnpm-lock.yaml`, `src/db/migrations/`, `RELEASING.md`, `.github/`, `docs/dia-0.md`, `docs/SPEC-telas-comprador.md`, `docs/mensagem-cafe-pendencias.md`, `docs/plans/site-v1.md`.
  - `eslint.config.mjs`: flat config with `eslint-config-next/core-web-vitals` and its TypeScript config, as shown in `node_modules/next/dist/docs/01-app/03-api-reference/05-config/03-eslint.md`; `globalIgnores`: `.next/**`, `prototipo/**`, `src/db/migrations/**`, `next-env.d.ts`.
  - `next.config.ts`: `output: 'standalone'`, `poweredByHeader: false`, `reactCompiler: true`, `typedRoutes: true`. Check both option names in the shipped docs; if `reactCompiler` or `next typegen` is still experimental in 16.4.6, leave that option out (and use `"typecheck": "tsc --noEmit"`), with a comment saying why.
  - `vitest.config.ts`: alias `@` → `src`, alias `server-only` → `src/test/empty.ts` (tests import server modules directly), `environment: 'node'`, two projects: `unit` (`src/**/*.test.ts` and `tests/**/*.test.ts`, excluding `**/*.int.test.ts`) and `integration` (`src/**/*.int.test.ts`; configured in Task 4).

- [ ] **Step 5: Placeholder app.** `src/app/layout.tsx` with `<html lang="pt-BR">` and metadata title `Lojinha do Cafezin`; `src/app/page.tsx` rendering only `<h1>Lojinha do Cafezin</h1>` (replaced in task 1.5).

- [ ] **Step 6: Write the failing test** `src/lib/money.test.ts`:

  ```ts
  const nbsp = ' ' // Intl puts a non-breaking space after "R$": the price never wraps
  it.each([
    [1800, `R$${nbsp}18,00`],
    [6999, `R$${nbsp}69,99`],
    [0, `R$${nbsp}0,00`],
    [100000, `R$${nbsp}1.000,00`],
    [123456789, `R$${nbsp}1.234.567,89`],
  ])('formats %i cents as %s', (cents, text) => expect(formatBRL(cents)).toBe(text))
  it.each([18.5, -1, NaN, Infinity])('rejects %s', (bad) =>
    expect(() => formatBRL(bad)).toThrow(RangeError),
  )
  ```

- [ ] **Step 7: Run it.** `pnpm test:unit` → FAIL, `formatBRL` not found.

- [ ] **Step 8: Implement `formatBRL(cents: number): string`** in `src/lib/money.ts` with one module-level `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`. Throws `RangeError` unless `Number.isSafeInteger(cents) && cents >= 0`.

- [ ] **Step 9: Verify.** `pnpm test:unit` → PASS (9 tests). `pnpm lint && pnpm typecheck && pnpm format:check` → no errors. `pnpm dev` → `http://localhost:3000` shows "Lojinha do Cafezin".

- [ ] **Step 10: Commit.** `git add -A && git commit -m "feat: add project skeleton, tooling and formatBRL"`

---

### Task 2: Architecture rules as lint + tests

**Files:**

- Modify: `eslint.config.mjs`
- Test: `tests/architecture.test.ts`

**Interfaces:**

- Produces: ESLint errors for every forbidden import of design D3 and for `process.env` outside `src/lib/env.ts`; a test that every server-only module starts with `import 'server-only'`.

Convention the rules rely on: **inside a feature, import siblings with relative paths; `@/features/<other>/…` is only for another feature.**

- [ ] **Step 1: Write the failing tests** in `tests/architecture.test.ts`. Use the ESLint Node API (`new ESLint().lintText(code, { filePath })`) with virtual file paths, and assert on `ruleId`:

  | File path                                    | Code                                                        | Expect                     |
  | -------------------------------------------- | ----------------------------------------------------------- | -------------------------- |
  | `src/app/page.tsx`                           | `import { db } from '@/db/client'`                          | `no-restricted-imports`    |
  | `src/features/catalog/components/Card.tsx`   | `import { db } from '@/db/client'`                          | `no-restricted-imports`    |
  | `src/features/catalog/domain/filters.ts`     | `import { db } from '@/db/client'`                          | `no-restricted-imports`    |
  | `src/features/catalog/domain/filters.ts`     | `import { headers } from 'next/headers'`                    | `no-restricted-imports`    |
  | `src/features/catalog/domain/filters.ts`     | `import { x } from '@/features/orders/server/queries'`      | `no-restricted-imports`    |
  | `src/features/orders/server/actions.ts`      | `import { Card } from '@/features/catalog/components/Card'` | `no-restricted-imports`    |
  | `src/lib/money.ts`                           | `import { x } from '@/features/catalog/domain/filters'`     | `no-restricted-imports`    |
  | `src/lib/money.ts`                           | `import { db } from '@/db/client'`                          | `no-restricted-imports`    |
  | `src/features/catalog/domain/filters.ts`     | `export const x = process.env.X`                            | `no-restricted-properties` |
  | `src/features/catalog/server/queries.ts`     | `import { db } from '@/db/client'`                          | no error                   |
  | `src/features/orders/server/actions.ts`      | `import { x } from '@/features/catalog/server/stock'`       | no error                   |
  | `src/features/orders/domain/order-status.ts` | `import { x } from '@/features/catalog/domain/filters'`     | no error                   |
  | `src/lib/rate-limit.ts`, `src/lib/health.ts` | `import { db } from '@/db/client'`                          | no error                   |
  | `src/lib/env.ts`                             | `export const x = process.env.X`                            | no error                   |

  Plus one file-system test: every existing file matching `src/features/*/server/**/*.ts` (not `*.test.ts`), and `src/lib/env.ts`, `src/lib/rate-limit.ts`, `src/lib/health.ts`, `src/db/client.ts`, `src/db/migrate.ts` when they exist, has `import 'server-only'` as its first import.

- [ ] **Step 2: Run.** `pnpm test:unit` → the "expect error" rows FAIL.

- [ ] **Step 3: Add the rules to `eslint.config.mjs`** with core rules only (`no-restricted-imports` with `patterns`, `no-restricted-properties` for `process.env`), in per-folder config blocks. Each block has a comment naming the D3 rule it enforces and a `message` that tells the developer where the code belongs.

- [ ] **Step 4: Verify.** `pnpm test:unit` → PASS. `pnpm lint` → no errors.

- [ ] **Step 5: Commit.** `git commit -am "feat: enforce architecture rules with lint and tests"` (add the new test file).

---

### Task 3: Environment validation

**Files:**

- Create: `src/lib/env.ts`, `.env.example` · Test: `src/lib/env.test.ts`

**Interfaces:**

- Produces:
  ```ts
  export type AppEnv = 'local' | 'itodev' | 'production'
  export type Env = {
    appEnv: AppEnv
    demoMode: boolean
    siteUrl: string // no trailing slash
    databaseUrl: string
    runMigrationsOnBoot: boolean
  }
  export function parseEnv(source: Record<string, string | undefined>): Env
  export const env: Env // parseEnv(process.env), evaluated on import
  ```

Variables: `DATABASE_URL` (required, `postgres://` or `postgresql://`), `APP_ENV` (required since the fix after task 1.2; it first defaulted to `local`), `DEMO_MODE` (`0` or `1`, default `0`), `NEXT_PUBLIC_SITE_URL` (default `http://localhost:3000`), `RUN_MIGRATIONS_ON_BOOT` (`0` or `1`, default `0`). Later phases add their own variables to the same schema.

- [ ] **Step 1: Write the failing tests** (`parseEnv` only; never touch `process.env` in tests). `ok` is `{ DATABASE_URL: 'postgres://u:p@localhost:5435/lojinha' }`:
  - `parseEnv(ok)` → `{ appEnv: 'local', demoMode: false, siteUrl: 'http://localhost:3000', databaseUrl: ok.DATABASE_URL, runMigrationsOnBoot: false }`
  - `parseEnv({})` throws; the message contains `DATABASE_URL`
  - `{ ...ok, DATABASE_URL: 'mysql://x' }` throws
  - `{ ...ok, APP_ENV: 'staging' }` throws; the message contains `APP_ENV`
  - `{ ...ok, APP_ENV: 'production', DEMO_MODE: '1', NEXT_PUBLIC_SITE_URL: 'https://x.com' }` throws; the message contains `DEMO_MODE=1 is not allowed when APP_ENV=production`
  - `{ ...ok, APP_ENV: 'itodev', DEMO_MODE: '1', NEXT_PUBLIC_SITE_URL: 'https://x.com' }` → `demoMode: true`
  - `{ ...ok, APP_ENV: 'itodev' }` (site URL defaults to http) throws; the message contains `NEXT_PUBLIC_SITE_URL` and `https`
  - `{ ...ok, NEXT_PUBLIC_SITE_URL: ' https://x.com/ ', APP_ENV: ' itodev ' }` → `siteUrl: 'https://x.com'`, `appEnv: 'itodev'`
  - `{ ...ok, DEMO_MODE: '' }` → `demoMode: false`; `{ ...ok, DEMO_MODE: 'yes' }` throws
  - `parseEnv({ APP_ENV: 'staging' })` throws one error whose message lists **both** `DATABASE_URL` and `APP_ENV`

- [ ] **Step 2: Run.** `pnpm test:unit` → FAIL.

- [ ] **Step 3: Implement** with one Zod schema. Trim every value first and treat `''` as unset. On failure throw an `Error` whose message starts with `Invalid environment:` followed by one `- NAME: reason` line per problem. First line of the file: `import 'server-only'`.

- [ ] **Step 4: Write `.env.example`** with the five variables, one comment line each, local defaults (`DATABASE_URL=postgres://lojinha:lojinha@127.0.0.1:5435/lojinha`), no real secret.

- [ ] **Step 5: Verify.** `pnpm check` → PASS.

- [ ] **Step 6: Commit.** `git add -A && git commit -m "feat: validate environment variables at boot"`

---

### Task 4: Database, migrations and rate limit

**Files:**

- Create: `docker-compose.yml`, `drizzle.config.ts`, `scripts/migrate.ts`
- Create: `src/db/client.ts`, `src/db/migrate.ts`, `src/db/schema/index.ts`, `src/db/schema/rate-limits.ts`, `src/db/migrations/` (generated)
- Create: `src/lib/rate-limit.ts`, `src/test/integration-setup.ts`
- Modify: `vitest.config.ts`, `package.json` (add `drizzle-orm 0.45.4`, `pg 8.23.1`; dev `drizzle-kit 0.31.11`, `@types/pg 8.23.1`; scripts below)
- Test: `src/db/migrate.int.test.ts`, `src/lib/rate-limit.int.test.ts`

**Interfaces:**

- Consumes: `env.databaseUrl` (Task 3).
- Produces:
  ```ts
  // src/db/client.ts
  export const pool: Pool // one shared pg Pool (max 10), reused across dev hot reloads
  export const db // drizzle(pool, { schema, casing: 'snake_case' })
  // src/db/migrate.ts
  export function runMigrations(databaseUrl: string): Promise<void>
  // src/lib/rate-limit.ts
  export type RateLimit = { name: string; max: number; windowSec: number }
  export function hit(limit: RateLimit, who: string): Promise<boolean> // true = allowed
  export function clientIpFrom(headers: Headers): string
  export function clientIp(): Promise<string> // clientIpFrom(await headers())
  export function pruneRateLimits(): Promise<number> // rows deleted
  ```
- Scripts: `"db:up": "docker compose up -d --wait"`, `"db:down": "docker compose down"`, `"db:generate": "drizzle-kit generate"`, `"db:migrate": "tsx --env-file-if-exists=.env --conditions=react-server scripts/migrate.ts"`.

Reference to port (read, do not copy): `checkpoint-geek/apps/web/src/lib/rate-limit.ts`.

- [ ] **Step 1: `docker-compose.yml`.** One service `postgres`: image `postgres:17-alpine`, user, password and database `lojinha`, port `127.0.0.1:5435:5432`, a named volume, healthcheck `pg_isready -U lojinha`. Run `pnpm db:up` → healthy.

- [ ] **Step 2: Integration test lane.** `src/test/integration-setup.ts` is the vitest `globalSetup` of the `integration` project: connect to the `postgres` database on the same host, `DROP DATABASE IF EXISTS lojinha_test` / `CREATE DATABASE lojinha_test`, run `runMigrations` on it, and set `process.env.DATABASE_URL` to it (default host `postgres://lojinha:lojinha@127.0.0.1:5435`, overridable with `DATABASE_URL_ADMIN`). `fileParallelism: false` for this project.

- [ ] **Step 3: Write the failing tests.**
  - `src/db/migrate.int.test.ts`
    - create an empty database `lojinha_migrate_test`; `await Promise.all([runMigrations(url), runMigrations(url)])` resolves (Review Focus 2); afterwards the table `rate_limits` exists and the migrations journal table has each migration exactly once; a third `runMigrations(url)` is a no-op.
  - `src/lib/rate-limit.int.test.ts`
    - `const limit = { name: 'test', max: 2, windowSec: 60 }` → `hit` returns `true, true, false` for the same `who`, and `true` for another `who`
    - after setting that row's `reset_at` to the past, `hit` returns `true` again and `hits` is back to 1
    - ten parallel `hit({ name: 'burst', max: 5, windowSec: 60 }, 'a')` → exactly five `true` (Review Focus 4)
    - `pruneRateLimits()` deletes a row whose `reset_at` is two days old, keeps a fresh one, and returns `1`
    - `clientIpFrom(new Headers({ 'x-real-ip': ' 1.1.1.1 ' }))` → `'1.1.1.1'`
    - `clientIpFrom(new Headers({ 'x-forwarded-for': '9.9.9.9, 2.2.2.2' }))` → `'2.2.2.2'` (the last hop is ours; earlier ones can be forged)
    - both headers present → the `x-real-ip` value; no header → `'local'`

- [ ] **Step 4: Run.** `pnpm test` → FAIL (modules missing).

- [ ] **Step 5: Schema and migration.** `src/db/schema/rate-limits.ts`: table `rate_limits` with `key` (text, primary key), `hits` (integer, not null), `resetAt` and `updatedAt` (timestamp with time zone, not null). `src/db/schema/index.ts` re-exports every schema file. Schema files import nothing from `src/lib` and no `server-only` (drizzle-kit loads them outside Next.js). `drizzle.config.ts`: `dialect: 'postgresql'`, `schema: './src/db/schema/index.ts'`, `out: './src/db/migrations'`, `casing: 'snake_case'`, URL from `process.env.DATABASE_URL` after `process.loadEnvFile?.('.env')` guarded by a file-exists check. Run `pnpm db:generate` and commit the generated SQL as is.

- [ ] **Step 6: Implement `src/db/client.ts` and `src/db/migrate.ts`.** `runMigrations` opens its own short-lived connection, takes a session-level `pg_advisory_lock` with a fixed key, runs Drizzle's node-postgres migrator on `path.join(process.cwd(), 'src/db/migrations')`, then unlocks and closes in a `finally`. `scripts/migrate.ts` calls it with `env.databaseUrl` and exits non-zero on failure.

- [ ] **Step 7: Implement `src/lib/rate-limit.ts`**: fixed window, one atomic `INSERT … ON CONFLICT (key) DO UPDATE … RETURNING hits` per attempt (key = `` `${limit.name}:${who}` ``), same SQL shape as the reference. No limit values are defined here: each feature declares its own `RateLimit` constants.

- [ ] **Step 8: Verify.** `pnpm db:migrate` → applies one migration; a second run applies none. `pnpm check` → PASS, including `tests/architecture.test.ts` (the new files start with `import 'server-only'`).

- [ ] **Step 9: Commit.** `git add -A && git commit -m "feat: add Postgres, migrations and rate limit"`

---

### Task 5: Health, security headers, boot and e2e smoke

**Files:**

- Create: `src/lib/health.ts`, `src/lib/security-headers.ts`, `src/app/api/health/route.ts`, `src/instrumentation.ts`, `scripts/copy-standalone-assets.mjs`, `playwright.config.ts`, `e2e/global-setup.ts`, `e2e/smoke.spec.ts`
- Modify: `next.config.ts`, `package.json` (dev `@playwright/test 1.65.1`; `"e2e": "playwright test"`; the full `build` script of Task 1), `.gitignore`
- Test: `src/lib/health.int.test.ts`, `src/lib/security-headers.test.ts`, `e2e/smoke.spec.ts`

**Interfaces:**

- Consumes: `pool`, `runMigrations`, `env`, `AppEnv`.
- Produces:
  ```ts
  // src/lib/health.ts
  export function checkDatabase(target?: Pool, timeoutMs?: number): Promise<boolean> // defaults: shared pool, 2000
  // src/lib/security-headers.ts  (pure: imported by next.config.ts, so no 'server-only' and no '@/' alias)
  export function buildSecurityHeaders(opts: {
    appEnv: AppEnv
    dev: boolean
  }): { key: string; value: string }[]
  ```
- `GET /api/health` → 200 `{ "ok": true, "db": true }` or 503 `{ "ok": false, "db": false }`, always `Cache-Control: no-store`.

- [ ] **Step 1: Decide the CSP mechanism.** Read `node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md`. If it documents a hash- or SRI-based policy that keeps static rendering **and** is not marked experimental, use it. Otherwise use the static policy below. Never a per-request nonce (it would make every page dynamic, against design D7). Write the choice and the reason in a comment above the policy.

  ```
  default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';
  img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none';
  base-uri 'self'; form-action 'self'; frame-ancestors 'none'
  ```

  With `dev: true`, add `'unsafe-eval'` to `script-src` and `ws:` to `connect-src`.

- [ ] **Step 2: Write the failing tests.**
  - `src/lib/security-headers.test.ts` (for `{ appEnv: 'production', dev: false }` unless said otherwise)
    - keys include `Content-Security-Policy`, `X-Content-Type-Options` (`nosniff`), `Referrer-Policy` (`strict-origin-when-cross-origin`), `Permissions-Policy` (`camera=(), microphone=(), geolocation=()`), `Strict-Transport-Security` (`max-age=31536000; includeSubDomains`)
    - the CSP contains `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'` and does **not** contain `unsafe-eval`
    - `{ appEnv: 'local', dev: false }` has no `Strict-Transport-Security`
    - `{ appEnv: 'local', dev: true }` CSP contains `'unsafe-eval'`
  - `src/lib/health.int.test.ts`
    - `checkDatabase()` → `true`
    - `checkDatabase(new Pool({ connectionString: 'postgres://x:x@127.0.0.1:1/x' }), 2000)` → `false`, and the call takes less than 3000 ms (Review Focus 1)
  - `e2e/smoke.spec.ts` (Playwright projects `mobile` 375×812 and `desktop` 1440×900)
    - `GET /api/health` → status 200, body `{ ok: true, db: true }`, header `cache-control` contains `no-store`
    - `GET /nao-existe` → status 404 (Checkpoint Geek's audit, M5: unknown pages answered 200)
    - `GET /` → status 200; header `content-security-policy` present; header `x-powered-by` absent; the page shows the heading "Lojinha do Cafezin"; `document.documentElement.scrollWidth <= window.innerWidth`; `<html lang>` is `pt-BR`

- [ ] **Step 3: Run.** `pnpm test` → FAIL.

- [ ] **Step 4: Implement** `buildSecurityHeaders` and `checkDatabase` (`SELECT 1` raced against a timeout; any error or timeout → `false`), the route handler (`export const dynamic = 'force-dynamic'`), and wire `headers()` in `next.config.ts` for `/:path*` using `process.env.APP_ENV ?? 'local'` and `process.env.NODE_ENV !== 'production'`.

- [ ] **Step 5: Boot.** `src/instrumentation.ts` `register()`, only when `process.env.NEXT_RUNTIME === 'nodejs'`: import `env` (a bad environment stops the boot with the `Invalid environment:` message), then, when `env.runMigrationsOnBoot`, `await runMigrations(env.databaseUrl)`. On any failure: log the error and `process.exit(1)` (a broken deploy must crash, so the release-kit health check sees it). If `import 'server-only'` throws inside the instrumentation runtime, remove that import from `src/lib/env.ts` and `src/db/migrate.ts` only, drop them from the list in `tests/architecture.test.ts`, and note it in `docs/ARCHITECTURE.md`.

- [ ] **Step 6: Standalone assets.** `scripts/copy-standalone-assets.mjs` copies `public/` (if it exists), `.next/static/` and `src/db/migrations/` into `.next/standalone/` at the same relative paths, with `fs.cpSync`. Local, CI and Docker all start the app the same way: `node .next/standalone/server.js`.

- [ ] **Step 7: Playwright.** `playwright.config.ts`: `webServer.command` = `pnpm build && pnpm start`, port 3100, `reuseExistingServer: false`, env `PORT=3100`, `HOSTNAME=127.0.0.1`, `APP_ENV=local`, `RUN_MIGRATIONS_ON_BOOT=1`, `DATABASE_URL=…/lojinha_e2e`. `e2e/global-setup.ts` drops and recreates the **empty** database `lojinha_e2e` before the server starts, so every run proves "boots with an empty database". Run `pnpm exec playwright install chromium` once.

- [ ] **Step 8: Verify.** `pnpm check` → PASS. `pnpm e2e` → PASS (6 tests). Manual: `pnpm db:down`, then `curl -i http://localhost:3000/api/health` against `pnpm dev` → 503 `{"ok":false,"db":false}` within about 2 s; `pnpm db:up` again.

- [ ] **Step 9: Commit.** `git add -A && git commit -m "feat: add health check, security headers and boot checks"`

---

### Task 6: Docker image and CI

**Files:**

- Create: `Dockerfile`, `.dockerignore`, `.github/workflows/ci.yml`

**Interfaces:**

- Consumes: `pnpm build` (standalone output with assets and migrations), `/api/health`.
- Produces: an image that runs as a non-root user, migrates on boot and reports healthy; a CI workflow `CI` with jobs `test` and `docker`.

- [ ] **Step 1: `Dockerfile`**, three stages on `node:24-bookworm-slim`:
  - `deps`: `corepack enable`, copy `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `pnpm install --frozen-lockfile`.
  - `build`: copy the source, `ENV NEXT_TELEMETRY_DISABLED=1`, `ARG NEXT_PUBLIC_SITE_URL`, and a placeholder `ENV DATABASE_URL=postgres://build:build@127.0.0.1:5432/build` (never connected: no page reads the database at build time), then `pnpm build`.
  - `runner`: `ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0 RUN_MIGRATIONS_ON_BOOT=1`, copy `.next/standalone` only, `USER node`, `EXPOSE 3000`, `HEALTHCHECK` that fetches `http://127.0.0.1:3000/api/health` with `node -e`, `CMD ["node", "server.js"]`.
  - `.dockerignore`: `.git`, `node_modules`, `.next`, `.env*`, `prototipo`, `docs`, `e2e`, `test-results`.

- [ ] **Step 2: Verify the image locally** (this is the task's test):

  ```bash
  docker build -t lojinha:local --build-arg NEXT_PUBLIC_SITE_URL=http://localhost:3000 .
  docker run -d --name lojinha-smoke --network host -e APP_ENV=local \
    -e DATABASE_URL=postgres://lojinha:lojinha@127.0.0.1:5435/lojinha lojinha:local
  docker exec lojinha-smoke whoami          # expected: node
  docker inspect -f '{{.State.Health.Status}}' lojinha-smoke   # expected within 60 s: healthy
  docker run --rm -e APP_ENV=production -e DEMO_MODE=1 -e NEXT_PUBLIC_SITE_URL=https://x.com \
    -e DATABASE_URL=postgres://x:x@127.0.0.1:5435/x lojinha:local
  # expected: exits non-zero, log contains "DEMO_MODE=1 is not allowed when APP_ENV=production"
  docker rm -f lojinha-smoke
  ```

  On Windows, `--network host` needs Docker Desktop's host networking; otherwise use `host.docker.internal` in `DATABASE_URL`. Record the build time and `docker stats --no-stream` memory of the idle container: Task 7 writes them into the dia 0.

- [ ] **Step 3: `.github/workflows/ci.yml`.** `on: pull_request`, `permissions: contents: read`, `concurrency` cancelling older runs of the same ref. Use the current major of `actions/checkout`, `pnpm/action-setup` and `actions/setup-node` (`node-version-file: .node-version`, `cache: pnpm`).
  - Job `test` (`timeout-minutes: 15`): service `postgres:17-alpine` with user, password and database `lojinha`, mapped to **5435** so every default URL in the repo works unchanged. Steps: `pnpm install --frozen-lockfile`, `pnpm audit --prod --audit-level=high`, `pnpm format:check`, `pnpm test`, `pnpm exec playwright install --with-deps chromium`, `pnpm e2e`. (`lint` and `typecheck` already run in the release-kit job `pr-checks`.)
  - Job `docker` (`timeout-minutes: 15`): the same Postgres service, then the commands of Step 2 as a script that fails when the container is not `healthy` within 60 s, when `whoami` prints `root`, or when the `DEMO_MODE` run exits 0.

- [ ] **Step 4: Commit.** `git add -A && git commit -m "ci: add Docker image and CI workflow"`

---

### Task 7: Documentation and PR

**Files:**

- Create: `docs/ARCHITECTURE.md`, `CLAUDE.md`
- Modify: `README.md`, `docs/dia-0.md`, `docs/plans/site-v1.md`, this file (status table)

- [ ] **Step 1: `README.md`** (English): what the project is (two lines), requirements (Node 24, pnpm 12, Docker), quickstart (`pnpm install`, `pnpm db:up`, `pnpm db:migrate`, `pnpm dev`), the commands table of design D9 as implemented, links to `docs/ARCHITECTURE.md`, `docs/dia-0.md`, `RELEASING.md`.

- [ ] **Step 2: `docs/ARCHITECTURE.md`** (English), with these sections: the folder map; the six import rules with one allowed and one forbidden example each; the request flow `page → feature server function → access check → database`; **"How to add a feature"** as numbered steps (create the three folders, where a query goes, where an action goes, where the test goes, which lint rule will complain if you get it wrong); naming (`gameServer`, never `server`; snake_case vs camelCase); the Portuguese → English glossary (design D4); "Checklist for a new server action or route" (authenticate, authorize, validate with Zod, rate limit if public, return only needed columns); how tests are organized; how environment variables are added.

- [ ] **Step 3: `CLAUDE.md`** (English, short): commands, the language rule, the import rules in six lines, "read `node_modules/next/dist/docs/` before deciding a Next.js detail", pointers to the three docs above and to the master plan.

- [ ] **Step 4: Update the Portuguese docs.** `docs/plans/site-v1.md`: mark 1.1 ✅. `docs/dia-0.md`: in "A confirmar", replace the row "Tempo de build e memória do app sem o Payload" with the measured numbers from Task 6, and update the matching line in "Custo para manter".

- [ ] **Step 5: Verify from a clean clone** (the task's test): clone the branch into a new empty folder, follow the README quickstart literally, and `curl http://localhost:3000/api/health` → `{"ok":true,"db":true}`. Every command in the README table runs. Every relative link in the three docs resolves.

- [ ] **Step 6: Commit and open the PR.** `git add -A && git commit -m "docs: add README, architecture guide and CLAUDE.md"`, `git push -u origin feat/foundation`, PR into `release/v0.1` titled `feat: add project foundation (task 1.1)`. The PR body lists: what was verified with the command output, every choice the plan left open and how it was decided (CSP mechanism, React Compiler, typed routes, release-age setting, allowed build scripts), and the items moved to 1.2 and 1.4.

- [ ] **Step 7: After CI is green,** squash-merge, delete the branch, and set this file's status table to ✅.

## Notes for later tasks

- **Task 1.2** adds the local S3-compatible storage to `docker-compose.yml` (check which image is still maintained before choosing), `sharp` and `@aws-sdk/client-s3`, and shapes `users` so Better Auth 1.7 can use it without a migration.
- **Task 1.5**: pages that read the database must not be pre-rendered at build time (the Docker build has no database). Use the caching API that is stable in 16.4, with cache tags that carry the game server id.
- Making the `CI` workflow a **required** check changes a ruleset: ask Gabriel first.

---

# Phase 1 · Part 2: Catalog tables and image storage (task 1.2)

**Goal:** the catalog tables of the dia 0 data model, a local S3-compatible storage in Docker,
and `saveImage` / `imageUrl` with thumbnails, so the seed (1.3) and the screens (1.4 to 1.6)
have something to read.

**Decided (brief of 2026-12-01):** one file per table in `src/db/schema/`; `items.kind`
`item`/`kit`; `quality` fixed list; kit pieces are normal items of the same game server and the
kit has no stock of its own (decision 45): its stock is the lowest piece stock and
`separatePriceCents` the sum of the piece prices, both computed, never stored; `users` stays
minimal until Better Auth (phase 2); no `orders`, `messages` or `reviews`.

**Storage image:** MinIO stopped publishing community images in October 2025 and its repository
is archived, so dev and CI use **RustFS** (`rustfs/rustfs:1.0.7`, Apache-2.0, S3-compatible, no
command arguments needed, so it also runs as a GitHub Actions service).

## Status

| Step                                                                                                     | Status |
| -------------------------------------------------------------------------------------------------------- | ------ |
| 1 Storage container (compose + CI service) and `S3_*` variables in `env.ts`                              | ✅     |
| 2 Tables `users`, `game_servers`, `sellers`, `categories`, `items`, `kit_pieces`, `settings` + migration | ✅     |
| 3 Catalog query `findItemBySlug(gameServerId, slug)` with computed kit stock and price                   | ✅     |
| 4 `saveImage` / `imageUrl` (sharp thumbnails, type and size checks) + bucket setup                       | ✅     |
| 5 `pnpm check`, `pnpm e2e`, migrate on an empty database                                                 | ✅     |
| 6 Docs (README, ARCHITECTURE, CLAUDE.md, plan status) and PR                                             | ✅     |

## Tests (written first)

- (a) create an item and a kit through Drizzle; (b) the kit stock is the lowest piece stock and
  0 when one piece is at 0; (c) `separatePriceCents` is the sum of the piece prices; (d) the same
  `slug` lives in two game servers and is refused twice in one; (e) an uploaded image comes back
  with its thumbnail from the local storage.
- Database guards: a kit cannot hold stock, a kit piece must be an `item` of the kit's game
  server, `settings` holds one row only.
- Upload guards: a file over the size limit, a non-image (or SVG) file and a corrupt image are
  refused; keys are generated, never taken from the caller; `imageUrl` refuses a malformed key.

## Notes for later tasks

- **1.4 to 1.6:** the CSP has `img-src 'self' data: blob:`. Images served from the storage URL
  need either that origin in `img-src` (per request in `src/proxy.ts`, since `next.config.ts`
  headers are frozen at build) or a same-origin route that streams them. Decide when the first
  image is rendered.
- **6.1:** Cubeship has no object storage yet; set the `S3_*` variables on itodev before that
  deploy (outside `local` they are required).

---

# Phase 1 · Part 3: Seed (task 1.3)

**Goal:** one command, `pnpm seed`, that fills an empty migrated database with the demo data of
the approved prototype and can run again without duplicating anything, so the screens of 1.4 to
1.6 have the prototype's items to show.

**Decided (brief of 2026-12-02):**

- The data lives in typed files in `src/features/demo/domain/` (pure, no database), so later
  tasks and tests read the same list; `src/features/demo/server/seed.ts` writes it and
  `scripts/seed.ts` runs it.
- Every row is an upsert on its natural key (game server slug, category slug, item slug inside
  the game server, kit + piece, e-mail, `settings.id = 1`): re-running restores the demo values
  and never adds a row. An image is uploaded through `saveImage` only when its row has none yet,
  so re-running does not fill the storage with copies.
- The seed refuses to run when `APP_ENV=production`.
- No login yet: the three accounts are `users` rows with their role only. The e-mail-and-password
  demo login needs Better Auth and moves to task 2.2.
- **Correction of the plan (answer A, 2026-12-02):** the prototype shows 24 cards ("24 itens à
  venda") and one of them is the kit, so the seed has 23 active items + the kit. The kit's Arma is
  the showcase item "Super Faca do Bakufu" (R$ 30,00, Resta 1), which is sold alone with the same
  stock (decision 45); only the Roupa and the Chapéu are new inactive items (R$ 30,00, stock 1,
  category "Roupas"). The kit still shows "Separado R$ 90,00" and "Resta 1".

## Status

| Step                                                                                   | Status |
| -------------------------------------------------------------------------------------- | ------ |
| 1 Demo data files (game server, seller, 10 categories, 23 items, kit, settings, users) | ✅     |
| 2 Integration test: counts, kit stock and price, settings, users, run twice            | ✅     |
| 3 `seedDemo()` with upserts and images, production guard, `pnpm seed`                  | ✅     |
| 4 `pnpm check`, `pnpm e2e`, `pnpm seed` twice on an empty database                     | ✅     |
| 5 Docs (README, ARCHITECTURE, CLAUDE.md, plan and dia 0) and PR                        | ✅     |

## Tests (written first)

- Unit (`demo-data.test.ts`): slugs are unique and URL-safe; every item points at an existing
  category and image; the kit pieces exist; `assertCanSeed('production')` throws.
- Integration (`seed.int.test.ts`, real Postgres and storage): on an empty database the seed
  writes 1 game server, 1 seller linked to Neru's account, 10 categories (9 with an icon), 23
  active items + 1 kit + 2 inactive pieces, 3 kit pieces, 1 `settings` row with the agreed values
  and 3 users with one role each; `findItemBySlug` for the kit returns `availableStock` 1 and
  `separatePriceCents` 9000; selling the Super Faca alone (stock 0) leaves the kit sold out;
  running the seed twice leaves every row count and every image key unchanged.

## Notes for later tasks

- **2.2:** add the e-mail-and-password demo login (only with `DEMO_MODE=1`, never in production)
  for the three seed accounts, with the passwords in `.env.example`.
- **6.1:** the seed reads the item art from `prototipo/imagens/`, which the Docker image does not
  carry. Seeding itodev needs either those files in the image or a run from a checkout.

---

# Phase 1 · Part 4: Visual base (task 1.4)

**Goal:** the design tokens as CSS variables (light and dark), the prototype's classes, Plus
Jakarta Sans, the site header and footer of the home artboard and the sun/moon theme button, so
tasks 1.5 and 1.6 only fill the page bodies.

**Decided (brief of 2026-12-02):**

- Visual source: `Main.dc.html` / `MainEscuro.dc.html` (home, 431 px and up), `HomeCelular.dc.html`
  (home up to 430 px) and the inner artboards (`Catalogo.dc.html` and the others share the same
  `it-hd` / `it-ft` header and footer). Screen text is copied word for word.
- Header and footer live in the root layout, logged-out state only (login is phase 2).
- The theme opens light; the sun/moon button switches `data-theme` on `<html>`, remembers the
  choice in `localStorage` and does not flash: an inline script in `<head>` applies the saved
  theme before the first paint (the "Themes" recipe of
  `node_modules/next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md`).
- Footer values (business name, CNPJ, city, e-mail, WhatsApp and Discord links) come from the
  `settings` row through `getSettings()`; a link that is empty in `settings` is not rendered, and
  only `https://` (or `http://`) links are ever rendered.
- No CSP change: the font is self-hosted by `next/font` (`font-src 'self'`), the header and footer
  use inline SVG only, and the theme script is covered by the `'unsafe-inline'` that the policy
  already keeps for Next.js. The `img-src` question (storage images) stays open for task 1.5,
  where the first storage image is rendered.

**How the CSS is organized** (`src/styles/`, imported once by `src/app/layout.tsx`):

| File           | What                                                                                                                                                                                                          |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tokens.css`   | **Generated** by `pnpm tokens` from `prototipo/design-system/tokens.json`: light values on `:root`, dark values on `[data-theme='dark']`. Never edit by hand; a unit test fails when it drifts from the JSON. |
| `base.css`     | Reset, body, links, focus rings, `color-scheme`, "reduce motion".                                                                                                                                             |
| `motion.css`   | Shared keyframes and the entrance and spotlight effects (`rise1..4`, `s-spot`, `s-bw`).                                                                                                                       |
| `buttons.css`  | `btn`, `btn-cta`, `btn-light`, `btn-line`, `btn-theme`, `chip`, `lnk`, `sec-title`, `sec-lead`.                                                                                                               |
| `item.css`     | Item slot and price parts: `islot`, `medal`, `pr`, `old`, `stk`, `mv`, `ell`, `meta`, `star`, `card`.                                                                                                         |
| `ranking.css`  | Ranking table: `thead`, `trow`, `rk`, `wk`, `pc`, `row-go`.                                                                                                                                                   |
| `kit.css`      | Kit window and its animation (`kit1`, `k-*`), the leather frame `kwin` and the parchment categories (`kparch`, `catb`, `ctab`). The approved animation is copied unchanged.                                   |
| `showcase.css` | Showcase: quality variables `q-*`, `vchip`, `vgrid`, `vempty`, `icard`, `itip`, `vr*`, `vhead`, `vpill`, `vmore`.                                                                                             |
| `shell.css`    | Site header (`it-hd`, plus the home variant) and footer (`it-ft`), with the breakpoints of the artboards.                                                                                                     |

Class names are the prototype's, so a rule can be found in the artboard by name. `bundle.css`
rules are copied in their original order inside each file; its Google Fonts `@import` is dropped
(the font comes from `next/font`). Page-only rules of the artboards (`rs-*`, `hm-*`, the inner
pages' `it-*` body parts) belong to the task that builds that page.

**Header breakpoints** (from the artboards):

- Home (`/`), `Main.dc.html`: full header from 1200 px; tighter gaps below 1200 and 1100 px; below
  1000 px the nav goes into a dropdown behind the three-line button; below 768 px "Minhas compras"
  and "Entrar com Discord" also move into the dropdown. Up to 430 px the header is the one of
  `HomeCelular.dc.html` (64 px, the menu opens as a list under the header).
- Inner screens (`it-hd`): full header from 1100 px; below that, the three-line button with the
  list under the header; 64 px high below 900 px.
- On the home artboard the header lies transparent over the hero. Until the hero exists (task
  1.5) the header keeps its own night background (`it-hd`); the hero section marks itself with
  `data-hero` and `shell.css` then makes the home header transparent over it.

**Links to pages that do not exist yet** (login, "Minhas compras", the legal pages, the two
"Segurança" links that point at `#` in the artboards): rendered as placeholder links, an `<a>`
without `href` (HTML's "placeholder for where a link might otherwise have been placed"). They look
the same, are not focusable and lead nowhere, and `typedRoutes` refuses a link to a route that
does not exist, so each one turns into a real link in the task that creates its page. The home
anchors (`/#mais`, `/#cats`, `/#como`) are real links: their sections arrive in task 1.5.

## Status

| Step                                                                                           | Status |
| ---------------------------------------------------------------------------------------------- | ------ |
| 1 Token generator (`pnpm tokens`) and drift test, `src/styles/` from `bundle.css`, the font    | ✅     |
| 2 Theme: boot script and persistence (unit test first), sun/moon button                        | ✅     |
| 3 `getSettings()` (integration test first) and the footer data rules (unit test first)         | ✅     |
| 4 Header (both variants, menu) and footer in the root layout                                   | ✅     |
| 5 E2E at 375 and 1440: menu, theme button with the keyboard, reload keeps the theme            | ✅     |
| 6 Visual check against the artboards (375, 768, 1024, 1440, both themes), fix every difference | ✅     |
| 7 `pnpm check`, `pnpm e2e`, docs (README, ARCHITECTURE, CLAUDE.md, plan) and PR                | ✅     |

## Tests (written first)

- Unit (`tests/design-tokens.test.ts`): the committed `src/styles/tokens.css` equals what the
  generator makes from `tokens.json`; every token has a value on `:root`; every token with a dark
  value appears under `[data-theme='dark']`; `--font-sans` starts with the `next/font` variable.
- Unit (`features/shell/domain/theme.test.ts`): a missing, unknown or broken stored value means
  light; the boot script, run against a fake `document` and `localStorage`, sets `data-theme` to
  the saved theme and never throws when storage is blocked; `otherTheme` flips.
- Unit (`features/shell/domain/footer.test.ts`): the legal line joins only the filled values
  ("… · CNPJ … · … · …") and is empty when none is filled; a contact link is kept only when it is
  an `http(s)` URL (empty, `javascript:` and malformed values are dropped).
- Integration (`features/settings/server/queries.int.test.ts`): `getSettings()` returns `null` on
  a database without the row and the stored values once the row exists.
- E2E (`e2e/shell.spec.ts`, 375 and 1440): the header links are visible at 1440 and behind the
  three-line button at 375 (opens, closes with Escape); the theme button works with the keyboard,
  flips the label and `data-theme`, and the choice survives a reload; no horizontal scroll.

## Notes for later tasks

- **1.5:** give the hero section `data-hero` so the home header turns transparent over it (see
  `shell.css`), and give the FAQ section `id="perguntas"` (the footer's "Perguntas frequentes"
  links to `/#perguntas`). Decide `img-src` for storage images. Decide the cross-request cache of
  `getSettings()` together with the catalog caching (today it is memoized per request with React
  `cache()`, and the root layout renders on each request because it reads the database).
- **2.2:** turn "Entrar com Discord" into a real link to the login page; logged-in header.
- **4.2:** turn "Minhas compras" into a real link. **5.2:** the legal pages' links.
- `error.tsx` and `not-found.tsx` in Portuguese (moved here from 1.1) still have no approved text
  in the prototype: proposed texts go in the PR of 1.4, to be built once approved.

---

# Phase 1 · Part 5: Home (task 1.5)

**Goal:** the home page (`/`) matching `Main.dc.html` / `MainEscuro.dc.html` from 431 px up and
`HomeCelular.dc.html` up to 430 px, in both themes, with the ranking, the kit, the categories and
the showcase read from the database of the current game server.

**Decided (brief of 2026-12-02):**

- Every section of the artboard, in its order and with its exact words: hero, trust strip,
  ranking (`#mais`), kit window with the categories (`#cats`), showcase ("Itens à venda",
  `#vitrine`), "Por que comprar aqui" with "Como funciona" (`#como`), FAQ (`#perguntas`). The
  hero carries `data-hero`, so the header turns transparent over it.
- Data through `features/catalog/server/home.ts` (`getHomeShowcase`, `getHomeCategories`,
  `getHomeRanking`, `getHomeKit`), each taking the game server id from `getCurrentGameServer()`
  (`features/game-servers/server/queries.ts`). Prices through `formatBRL`; the big prices split
  "R$ / 18 / ,00" with `brlParts`, built on `formatBRL`.
- Numbers without a source are not invented: ratings (`reviews`, phase 5), "vendas na semana" and
  the up/down marker (`orders`, phase 3) come back as `null` and their parts are not rendered. In
  phase 1 the ranking is the owner's picks (`items.rankingPosition`, decision 52).
- Categories: only those with at least one active item of the game server ("Roupas" stays
  hidden). Clicking one filters the showcase on the home, without leaving the page.
- Links to pages that do not exist yet (item, kit, catalog, search) are `<a>` without `href`, as
  in task 1.4. The FAQ's WhatsApp and Discord buttons appear only when `settings` holds the link.
- Storage images are served from this site (`/imagens/<id>/<size>.webp`, a route that streams the
  object from the storage), so the CSP keeps `img-src 'self' data: blob:`.
- No cross-request cache yet: the home renders on each request (the root layout already calls
  `connection()`, so nothing is pre-rendered at build time) and React `cache()` removes repeated
  reads inside one request. Reason: there is no write path to invalidate a cache yet (the panel is
  task 4.3), and a cache without invalidation would show stale prices and stock.
- Hero badge "Servidor <name>": kept as drawn, with the name read from `getCurrentGameServer()`
  (coordinator, 2026-12-02; decision 27 only rules out the switch screen in v1).
- Error pages, added to this task on 2026-12-02: the owner approved their texts that day.
  `src/app/not-found.tsx`: "Página não encontrada" / "Esse endereço não existe ou mudou." /
  "Voltar para a loja" (to the home). `src/app/error.tsx`: "Algo deu errado" / "Tente de novo em
  alguns instantes." / "Tentar de novo" (`retry()`). No artboard: centered, existing classes and
  tokens only, no error detail on screen.

## Status

| Step                                                                                           | Status |
| ---------------------------------------------------------------------------------------------- | ------ |
| 1 `brlParts` (unit test first) and `getCurrentGameServer()` (integration test first)           | ✅     |
| 2 Home queries: showcase, categories, ranking, kit (integration tests first, real Postgres)    | ✅     |
| 3 Image route `/imagens/<id>/<size>.webp` (integration test first)                             | ✅     |
| 4 Home sections and CSS (`src/styles/home.css`), category filter, kit animation, FAQ           | ✅     |
| 5 E2E at 375 and 1440: no horizontal scroll, "Pérolas" filters the showcase, theme still works | ✅     |
| 6 Visual check against the artboards (375, 768, 1024, 1440, both themes), fix every difference | ✅     |
| 7 `pnpm check`, `pnpm e2e`, Docker smoke, docs (README, ARCHITECTURE, CLAUDE.md, plan) and PR  | ✅     |
| 8 Error pages `not-found.tsx` and `error.tsx` (texts approved 2026-12-02), e2e 404 check       | ✅     |

## Tests (written first)

- Unit (`src/lib/money.test.ts`): `brlParts(1800)` is `{ currency: 'R$', whole: '18', cents: ',00' }`
  and agrees with `formatBRL` for 0, 4, 250, 6999 and 123456 cents.
- Integration (`features/game-servers/server/queries.int.test.ts`): the active game server is
  returned; with none active it returns `null` (a fresh database before `pnpm seed`).
- Integration (`features/catalog/server/home.int.test.ts`, seeded demo data): the showcase has 24
  entries (23 items and the kit), only active ones of the game server, kit with `availableStock`
  1 and `separatePriceCents` 9000; ratings and weekly sales are `null`; categories are the 9 of
  the row in their order ("Roupas" hidden); the ranking is the 8 picks in `rankingPosition` order;
  the kit has its 3 pieces in order; items of another game server never appear; a changed price
  shows on the next read.
- Integration (`src/app/imagens/.../route.int.test.ts` or the media feature): a stored image is
  served as `image/webp` with a one-year immutable cache; a malformed id or size answers 404.
- E2E (`e2e/home.spec.ts`, 375 and 1440, seeded): no horizontal scroll; the sections are present;
  "Pérolas" filters the showcase to the pearls and the pill clears it; the theme button still
  works on the home.

---

# Phase 1 · Part 6: Item, kit and catalog (task 1.6)

**Goal:** `/item/[slug]`, `/kit/[slug]` and `/itens` matching `Item.dc.html`, `Kit.dc.html`,
`Catalogo.dc.html` and their phone versions in both themes, read from the database, and the
placeholder links of the home that point at them turned into real ones. Closes phase 1.

**Decided (brief of 2026-12-02):**

- Filters live in the address: `/itens?categoria=perolas&qualidade=epico&q=&ordem=menor-preco`.
  `parseFilters` (`features/catalog/domain/filters.ts`) reads it and ignores any unknown value;
  `catalogHref` writes it, leaving out what is at its default. Filter, search and order run in SQL
  (`server/catalog.ts`), scoped by game server, active items only. Every control is a real link or
  form; with JavaScript the list changes without a reload and back/forward restore it. One history
  entry per search, not one per letter.
- The search ignores accents and capitals, looks for every word in the name and the category, and
  takes `%` and `_` as plain characters.
- The catalog lists what can be bought (stock above zero), like the home. A sold-out item keeps its
  own page, with "Esgotado" in place of the buy button. A kit has the stock of its scarcest piece.
- Unknown slug, inactive item, or an item on the kit's route (and the other way round): 404 with
  the existing page.
- Not rendered, because they have no source yet or left v1: "Avaliações" (phase 5), "Perguntas"
  (decision 17), attributes marked "[a confirmar]". Ratings and "vendas na semana" show only in demo
  mode (below). The last step of "Como você recebe" shows `settings.deliveryTimeText`.
- The kit's scene is one component (`KitScene`) for the home and the kit page; the approved
  animation did not change. Pieces the home and the catalog both draw (price, slot, stock, frame,
  kit stage) moved to `src/lib/ui/`; a feature still never imports another one's `components/`, so
  `app/page.tsx` passes the cards and the scene to the home as nodes.
- **Theme on 404 and error pages (bug found here):** a page that throws or calls `notFound()` is
  drawn by React in the browser, where the inline theme script does not run, so a dark visitor saw
  it light. `ThemeButton` now applies the saved theme in those documents; e2e covers both.
- **Demo numbers (Gabriel, 2026-12-02; added after the pages):** with `DEMO_MODE=1` the home ranking
  matches the artboard (subtitle, "Mais vendido da semana", weekly sales, ratings, up/down/"Novo"
  markers, "Atualizado toda segunda-feira…"), and the same ratings show on every card and as the
  rating line of the item and kit pages. Their numbers box shows the same "vendas na semana" next to
  the units left. With `0`, and so always in production, everything stays hidden. Written reviews and reviewer names stay hidden in both until phase 5.
  - The numbers are typed data by item slug (`features/demo/domain/demo-numbers.ts`), read only by
    `itemNumbers()` (`features/catalog/server/numbers.ts`). No table, no column.
  - An item the prototype gives no number to (a kit's outfit and hat) shows none. Only the 8 ranked
    ones have weekly sales: the others keep the single box of units left.
  - The rating line is plain text until "Avaliações" exists to link to.

## Status

| Step                                                                                                 | Status |
| ---------------------------------------------------------------------------------------------------- | ------ |
| 1 Filters and page texts (unit tests first)                                                          | ✅     |
| 2 `getCatalog`, `getItemPage`, `getMoreItems` (integration tests first, real Postgres)               | ✅     |
| 3 Shared pieces in `src/lib/ui/`, catalog components, the three routes with title and description    | ✅     |
| 4 Real links on the home: search, "Mais buscados", ranking, showcase, kit                            | ✅     |
| 5 Visual check against the artboards (375, 768, 1024, 1440, both themes); the home compared with 1.5 | ✅     |
| 6 Theme on 404 and error pages: reproduced on the production build, fixed, e2e                       | ✅     |
| 7 `pnpm check`, `pnpm e2e`, Docker smoke, docs and PR                                                | ✅     |
| 8 Demo numbers: data, the one gated read, ranking, cards, rating lines; both modes checked           | ✅     |

## Tests (written first)

- Unit (`domain/filters.test.ts`, `domain/item-page.test.ts`): each address value and its inverse,
  unknown and repeated values, control characters and long searches; the rows of "Atributos", the
  quality line, the row titles, the description.
- Integration (`server/catalog.int.test.ts`): filters combined, the three orders, search with and
  without accents, `%` and `_`, other game servers, inactive and sold-out items left out.
- Integration (`server/item-page.int.test.ts`): item and kit with their pieces, the wrong kind,
  unknown and inactive slugs, sold out, the row of other items.
- E2E (`e2e/catalog.spec.ts`, 375 and 1440): home → search → item → category; filters combined,
  back and forward; shared address; typing; empty list; quantity up to the stock; sold out; kit;
  404 addresses; the error page; no horizontal scroll in both themes. `e2e/seed-database.ts` adds
  three items without stock for the states the demo data does not have.
- Demo numbers: unit (`catalog/domain/numbers.test.ts`, `demo/domain/demo-numbers.test.ts`,
  `home/components/RankingSection.test.ts`, `catalog/components/detail-parts.test.ts`: the words on
  screen in both modes), integration
  (`home.int.test.ts`, `item-page.int.test.ts`: demo mode on and off), and e2e for the mode its
  server runs in (`DEMO_MODE=0`: no rating or weekly sale on any of the four pages).

## Notes for later tasks

- **Phase 2 and 3:** the buy buttons of the item and kit pages are `<a>` without `href`
  (`features/catalog/components/detail-parts.tsx`). The quantity lives in `QuantityProvider`
  (client); the checkout link must carry it.
- **3.2:** `bestSellersFirst` (`server/catalog.ts`) is the one place that orders by
  `rankingPosition` and starts counting paid orders. The week's sales (ranking, item and kit pages)
  and the marker of the ranking come from `itemNumbers()` (`server/numbers.ts`): replace its `week`.
  It answers one slug at a time; the real one should read all of them in one
  query.
- **3.3:** the minimum order (`settings.minOrderCents`) is not applied on the pages yet, and some
  items cost R$ 0,02: the checkout has to say what happens below the minimum.
- **5.1 (done):** the ratings are in the table `reviews`, the "Avaliações" section exists and the rating line
  (`RatingLine`) links to it. `itemNumbers()` became `weekNumbers()`, only the weekly sales.
