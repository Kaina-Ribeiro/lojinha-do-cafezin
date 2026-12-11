# Lojinha do Cafezin

Online store for DDTank game items: Discord or Google login, Pix payment, delivery by in-game
mail and a chat per order. One Next.js app holds the store, the admin panel and the API.

## Requirements

- Node.js 24 (`.node-version`)
- pnpm 12 (`corepack enable` picks the exact version from `package.json`)
- Docker (Postgres 17 and the S3-compatible image storage run in containers)

## Quickstart

```bash
pnpm install
cp .env.example .env   # local defaults, no secrets
pnpm db:up             # Postgres on 127.0.0.1:5435, image storage on 127.0.0.1:9435
pnpm db:migrate
pnpm seed              # demo data of the prototype (safe to run again)
pnpm dev               # http://localhost:3000 (the home, with the demo items)
```

To see the home ranking, the cards and the item pages with the prototype's made-up reviews and
weekly sales, set `DEMO_MODE=1` in `.env` and restart `pnpm dev`. With `0` (the default, and the only
value production accepts) they are hidden.

The same `DEMO_MODE=1` opens the demo login at `/entrar`: `dona@lojinha.test`, `neru@lojinha.test` or
`comprador@lojinha.test`, with the `DEMO_PASSWORD` of `.env`. Discord and Google need their own keys:
[docs/LOGIN-SETUP.md](docs/LOGIN-SETUP.md).

`http://localhost:3000/api/health` answers `{"ok":true,"db":true}` when everything is up.

## Commands

| Command                             | Does                                                                                                                             |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm db:up` / `pnpm db:down`       | Start / stop Postgres (5435) and the image storage (9435, bucket created)                                                        |
| `pnpm storage:setup`                | Create the local image bucket (part of db:up); pages load images via /imagens                                                    |
| `pnpm db:generate`                  | Create a SQL migration in `src/db/migrations` from `src/db/schema`                                                               |
| `pnpm db:migrate`                   | Apply pending migrations to `DATABASE_URL`                                                                                       |
| `pnpm dev`                          | Development server with hot reload                                                                                               |
| `pnpm build`                        | Production build into `.next/standalone` (static files and migrations copied)                                                    |
| `pnpm start`                        | Run the production build (`node .next/standalone/server.js`)                                                                     |
| `pnpm lint` · `pnpm typecheck`      | ESLint (with the architecture rules) · route types + TypeScript                                                                  |
| `pnpm test` · `pnpm test:unit`      | Unit and integration tests (needs `pnpm db:up`) · unit tests only                                                                |
| `pnpm e2e`                          | Build, boot on an empty database, seed it, Playwright tests at 375 and 1440 px and on an Android (the iPhone: `pnpm e2e:itodev`) |
| `pnpm check`                        | lint + typecheck + format check + tests: run it before every push                                                                |
| `pnpm format` · `pnpm format:check` | Prettier: fix · check                                                                                                            |
| `pnpm seed`                         | Demo data of the prototype; safe to run again, refused in production                                                             |
| `pnpm tokens`                       | Regenerate `src/styles/tokens.css` from `prototipo/design-system/tokens.json`                                                    |

The first `pnpm e2e` needs the browsers once: `pnpm exec playwright install chromium webkit` (WebKit is the
engine of every browser of the iPhone).

## Docs

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): folders, import rules, how to add a feature, security
  checklist, glossary.
- [docs/dia-0.md](docs/dia-0.md): product spec and decisions (Portuguese, approved with the client).
- [docs/plans/site-v1.md](docs/plans/site-v1.md): the master plan, phase by phase.
- [RELEASING.md](RELEASING.md): branches, pull requests and releases (release-kit).
- [CLAUDE.md](CLAUDE.md): short rules for AI coding sessions.

