# itodev (demo environment on Cubeship)

itodev is the playground: deploy, change, wipe and reimport data there freely. Production does
not exist yet and needs Gabriel's yes (plan task 6.2).

⏳ **Status (2026-12-03):** everything below exists on Cubeship, but the site has never been deployed,
so the URL does not answer yet. See "Before the first deploy".

- **URL:** https://lojinha-itodev.13-140-33-41.sslip.io (health: `/api/health`)
- **Server:** the shared Cubeship instance (13.140.33.41). Never touch other projects' apps or
  datastores there.

## What runs there

| Cubeship resource | Name                                | Notes                                                                                                                  |
| ----------------- | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Project           | `lojinha-do-cafezin`                | Cubeship creates an empty `production` environment with every project; nothing runs in it.                             |
| Environment       | `itodev`                            |                                                                                                                        |
| App (site)        | `lojinha-do-cafezin/itodev/web`     | `source: dockerfile`, built from this repo's `Dockerfile`; port 3000; health check `/api/health`                       |
| App (images)      | `lojinha-do-cafezin/itodev/storage` | RustFS `rustfs/rustfs:1.0.7` (`source: external`), volume `/data`, port 9000, health `/health/ready`, no public domain |
| Datastore         | `lojinha-itodev-db`                 | Postgres 17, database and user `lojinha`, attached to `web` (injects `DATABASE_URL`)                                   |

Cubeship has no managed object store on this instance, so the image storage is a RustFS app with a
volume, the same server `pnpm db:up` runs locally. The site reaches it on the internal network
(`http://cubeship-lojinha-do-cafezin-itodev-storage:9000`); pages load images from
`/imagens/<id>/<size>.webp` on the site itself, so the storage needs no public address.

## Variables (names only; values live in Cubeship)

`web`:

| Name                                       | Value / origin                                                                           |
| ------------------------------------------ | ---------------------------------------------------------------------------------------- |
| `APP_ENV`                                  | `itodev`                                                                                 |
| `DEMO_MODE`                                | `1`                                                                                      |
| `SEED_ON_BOOT`                             | `1` (see below)                                                                          |
| `NEXT_PUBLIC_SITE_URL`                     | the URL above; also a **build arg** of the app, because Next.js inlines it at build time |
| `DATABASE_URL` (+ `DATABASE_*`)            | injected by the attached datastore                                                       |
| `S3_ENDPOINT`                              | `http://cubeship-lojinha-do-cafezin-itodev-storage:9000`                                 |
| `S3_BUCKET`                                | `lojinha-images` (the seed creates it)                                                   |
| `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | must equal the storage app's keys                                                        |
| `S3_FORCE_PATH_STYLE`                      | `1`                                                                                      |

Not set yet, see "Before the first deploy": `BETTER_AUTH_SECRET`, `DEMO_PASSWORD`.

`S3_PUBLIC_URL` is not set: nothing reads it since task 1.5. Migrations run on boot
(`RUN_MIGRATIONS_ON_BOOT=1` is baked into the image).

`storage`: `RUSTFS_ACCESS_KEY`, `RUSTFS_SECRET_KEY` (random values, generated once).

## Before the first deploy

1. Cubeship needs read access to this private repository: a read-only token that Gabriel puts in the
   app's repository URL. Never print that URL in logs, docs or PRs.
2. `BETTER_AUTH_SECRET` on `web`: 32 random characters or more. Without it the site does not start.
3. `DEMO_PASSWORD` on `web`: the password of the three demo accounts. Without it they cannot log in.

Discord and Google keys are optional on itodev ([LOGIN-SETUP.md](LOGIN-SETUP.md)).

## The image bucket is not public

The seed makes the bucket through `ensureBucket()` (`src/features/media/server/storage.ts`), the same
function as `pnpm db:up`. Its policy lets anyone read `images/*` (the item art) and nothing else: the
photos of the order chat are in the same bucket, under `chat/`, and only the site serves them, after
checking who asks. Never open the whole bucket by hand, and never give the storage a public domain.
Every boot with `SEED_ON_BOOT=1` writes this policy again.

## Demo seed: `SEED_ON_BOOT=1`

The image has no `tsx` and no `pnpm`, so `pnpm seed` cannot run inside it. Instead, with
`SEED_ON_BOOT=1` the server writes the demo seed when it starts (`src/instrumentation-node.ts`),
after the migrations. The seed creates the image bucket when it is missing.

**Re-seed itodev (one command):** redeploy the site, from Cubeship (`deploy_app
lojinha-do-cafezin/itodev/web`) or the dashboard's Deploy button.

⚠️ **Every start re-seeds.** The seed upserts, so it is safe to run again, but each restart or
deploy puts the demo values back: stock, prices, store settings, the demo accounts' password and the
four demo orders (state, dates and chat) changed on itodev return to the seed's. Fine for the demo
now; task 6.2 (e2e by role on itodev) must count on it, and turn `SEED_ON_BOOT` off (`0`) once itodev
needs data that survives a deploy.

`SEED_ON_BOOT=1` is refused when `APP_ENV=production`, twice: by the environment check at boot
(`src/lib/env.ts`) and by the seed itself (`assertCanSeed`).

## Deploy

- **Today (manual):** `deploy_app lojinha-do-cafezin/itodev/web` builds the app's stored `ref`
  (`release/v0.1`) and swaps the container after `/api/health` passes.
- **Later (release-kit):** wiring the automatic deploy needs Gabriel's yes (API key, repo
  variables and secret); the steps are in the 6.1 entry of `docs/plans/site-v1.md`.

## Local check of the image

The same image runs locally against `pnpm db:up` (a fresh database and bucket prove the first boot):

```sh
docker build -t lojinha:itodev-test --build-arg NEXT_PUBLIC_SITE_URL=https://lojinha-itodev.13-140-33-41.sslip.io .
docker run --rm -p 3999:3000 -e APP_ENV=itodev -e DEMO_MODE=1 -e SEED_ON_BOOT=1 \
  -e NEXT_PUBLIC_SITE_URL=https://lojinha-itodev.13-140-33-41.sslip.io \
  -e DATABASE_URL=postgres://lojinha:lojinha@host.docker.internal:5435/<fresh database> \
  -e S3_ENDPOINT=http://host.docker.internal:9435 -e S3_BUCKET=<fresh bucket> \
  -e BETTER_AUTH_SECRET=<32 characters or more> -e DEMO_PASSWORD=cafezin-teste \
  -e S3_ACCESS_KEY_ID=lojinha -e S3_SECRET_ACCESS_KEY=lojinha-secret -e S3_FORCE_PATH_STYLE=1 \
  lojinha:itodev-test
```

The log shows `[boot] demo seed is in place: 10 categories, 25 items, 1 kit, 3 accounts`.
