# itodev (demo environment on Cubeship)

itodev is the playground: deploy, change, wipe and reimport data there freely. Production does
not exist yet and needs Gabriel's yes (its checklist: [HANDOFF.md](../HANDOFF.md), part 2).

✅ **Status (2026-12-10):** the site is up, and every rc of `release/v0.1` deploys there by itself
(first one: `v0.1.49-rc`, deploy 1034). Health, database and the internal routine answer `ok`; the three
demo logins land where they should (buyer on `/`, owner on `/painel` with Loja, seller on `/painel`
without it).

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
| `BETTER_AUTH_SECRET`                       | random, generated once (2026-12-10); changing it signs everyone out                      |
| `DEMO_PASSWORD`                            | the same as `.env.example`, so the demo login is the same locally and on itodev          |
| `APP_VERSION`                              | written by the release-kit before each deploy (the tag it runs)                          |

`S3_PUBLIC_URL` is not set: nothing reads it since task 1.5. Migrations run on boot
(`RUN_MIGRATIONS_ON_BOOT=1` is baked into the image).

`storage`: `RUSTFS_ACCESS_KEY`, `RUSTFS_SECRET_KEY` (random values, generated once).

## Passo a passo do Gabriel (antes do primeiro deploy)

**Em uma frase:** você libera 1 repositório no GitHub, cria 1 chave no Cubeship e cola essa chave no GitHub. Leva uns 10 minutos e é uma vez só. As duas senhas do app (`BETTER_AUTH_SECRET` e `DEMO_PASSWORD`) já foram colocadas em 10/12.

O Cubeship é o painel que coloca os sites no ar no nosso servidor. Os nomes dos botões estão em inglês porque a tela é em inglês.

| O que            | Para que serve                                                             | Onde criar                   | Onde colar                      |
| ---------------- | -------------------------------------------------------------------------- | ---------------------------- | ------------------------------- |
| Acesso ao GitHub | Deixa o Cubeship ler o código deste repositório, que é privado. Só leitura | Já existe, falta liberar (A) | Em lugar nenhum: são só cliques |
| `DEPLOY_TOKEN`   | Deixa o GitHub mandar o Cubeship pôr cada versão nova no itodev, sozinho   | Cubeship (B)                 | Segredo do repositório (B)      |

⚠️ A chave é um segredo: não mande em chat. Ela só aparece uma vez, na hora em que é criada.

### A · Liberar o repositório para o Cubeship

O Cubeship já tem um GitHub App, que você criou em 28/10. **Não crie outro:** trocar o App derruba a conexão que existe hoje.

1. No menu da esquerda do Cubeship, clique em **Git Providers**.
2. Na linha **GitHub**, clique em **Configure on GitHub**. Se aparecer **Connect GitHub** no lugar, a conexão caiu: clique nele. Se o GitHub pedir para **criar** um App, pare e me avise.
3. Se o GitHub perguntar a conta, escolha `Kaina-Ribeiro`.
4. Em **Repository access**, deixe marcado **Only select repositories**, clique em **Select repositories** e escolha `lojinha-do-cafezin`. Se já houver outros na lista, não tire nenhum.

   > ⚠️ **Nunca marque "All repositories".** Com ela, uma mudança na `main` do `geek-store` vai sozinha para a produção do checkpoint-geek.

5. Confira em **Permissions** que aparece só leitura: **Read access to code and metadata**. Se pedir algo além disso, pare e me avise.
6. Clique em **Save** (ou **Install**, se a conexão tinha caído).
7. **Confira depois:** abra <https://github.com/settings/installations>, clique em **Configure** no app do Cubeship e veja se está em **Only select repositories**, com `lojinha-do-cafezin` na lista.

### B · Criar a chave de deploy e colar no GitHub

1. Abra <https://13-140-33-41.sslip.io/account> (tela **Your settings**), desça até **API keys** e clique em **New key**:
   - **Name:** `github-lojinha-do-cafezin-deploy` (o mesmo padrão das chaves do npac e do comanda);
   - **Access:** `Deploy`. ⚠️ Nunca "All your access", que dá à chave todo o poder de admin.
   - Clique em **Create**.
2. Copie a chave que aparecer. Ela só aparece essa vez.
3. No PowerShell, dentro da pasta do projeto, rode o comando abaixo. Ele pede a chave: cole e aperte Enter.

   ```powershell
   gh secret set DEPLOY_TOKEN --repo Kaina-Ribeiro/lojinha-do-cafezin
   ```

4. Pronto. O GitHub guarda a chave escondida, e ninguém mais consegue lê-la.

### C · Colocar no ar

Me avise que A e B terminaram: eu rodo o primeiro deploy e confiro o site, o health e o login de cada papel. Se preferir fazer você mesmo:

1. No GitHub, abra **Actions** → **Deploy** → **Run workflow**. Em **Use workflow from**, escolha `release/v0.1`; em **stage**, `test`; deixe **tag** vazio. Clique em **Run workflow**. A primeira vez leva alguns minutos.
2. Abra <https://lojinha-itodev.13-140-33-41.sslip.io>. Deve aparecer a loja, com os itens e as imagens.
3. Entre em <https://lojinha-itodev.13-140-33-41.sslip.io/entrar> com `comprador@lojinha.test` e a `DEMO_PASSWORD` (a do `.env.example`).

| Se aparecer                                          | O que é                                                            |
| ---------------------------------------------------- | ------------------------------------------------------------------ |
| O deploy falha com "Repository not found"            | O passo A não terminou, ou faltou escolher o `lojinha-do-cafezin`  |
| O Deploy do GitHub diz "set the DEPLOY_TOKEN secret" | Faltou o passo B.3, ou o nome foi escrito diferente                |
| O Deploy do GitHub diz 401 ou 403                    | A chave do passo B foi copiada errada, ou não tem o papel `Deploy` |

Os logins do Discord e do Google são opcionais no itodev e ficam para depois: [LOGIN-SETUP.md](LOGIN-SETUP.md).

<details>
<summary>Alternativa: token na URL do repositório (não recomendado)</summary>

⚠️ **O token fica visível** para qualquer pessoa ou sessão de IA que abra ou liste os apps deste Cubeship, que é dividido com outros projetos. Ninguém testou este caminho.

1. Em <https://github.com/settings/personal-access-tokens/new>, crie um token com **Only select repositories** → `lojinha-do-cafezin` e, em **Repository permissions**, **Contents: Read-only**. Nada além disso.
2. No app `web`, na aba **Build**, troque a URL do repositório por `https://x-access-token:SEU_TOKEN@github.com/Kaina-Ribeiro/lojinha-do-cafezin`.
3. Anote a data em que o token vence: depois dela, o deploy para de funcionar.

</details>

### What was checked, and what was not

Read on 2026-12-03 in Cubeship's audit log and public source (`cubeshipd/cubeship`, which can be newer than the installed version):

- ✅ **A GitHub App exists.** It was registered and connected from the dashboard on 2026-10-28, still answered on 2026-11-10, and the log shows no disconnection.
- ✅ **Permissions.** The App is created with `contents: read` and `metadata: read`, plus the `push` event. Step A.5 confirms it on the real one.
- ✅ **Other apps.** Adding a repository to the same App changes nothing for npac, comanda and checkpoint-geek. Registering a **new** App breaks the existing connection.
- ⏳ **Not confirmed:** which account it is connected to and which repositories it has today (no read-only tool shows it), and the button names, which nobody checked logged in.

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

**Re-seed itodev (one command):** redeploy the site: GitHub → Actions → Deploy (stage `test`), or
`deploy_app lojinha-do-cafezin/itodev/web` from a session.

⚠️ **Every start re-seeds.** The seed upserts, so it is safe to run again, but each restart or
deploy puts the demo values back: stock, prices, store settings, the demo accounts' password and the
four demo orders (state, dates and chat) changed on itodev return to the seed's. Fine for the demo
now, and the end-to-end check below counts on it; turn `SEED_ON_BOOT` off (`0`) once itodev needs data that
survives a deploy.

`SEED_ON_BOOT=1` is refused when `APP_ENV=production`, twice: by the environment check at boot
(`src/lib/env.ts`) and by the seed itself (`assertCanSeed`).

## Deploy

- **Automatic (release-kit, since 2026-12-10):** every PR merged into `release/v0.1` makes a new rc tag
  (`v0.1.N-rc`), and the Release workflow deploys that tag to `DEPLOY_TEST_APPS` =
  `lojinha-do-cafezin/itodev/web`. The kit points the app's `ref` at the tag, deploys it, and is green only
  if the container stays up for 60 s. A newer rc cancels the deploy of an older one still building, so
  several merges close together cost one build, not one each (RELEASING.md, "Deploys").
- **Manual:** GitHub → Actions → **Deploy** → stage `test` (tag empty = the line's last rc), or a tag to roll
  back to. From a session: `deploy_app lojinha-do-cafezin/itodev/web` builds the app's stored `ref` (the last
  tag deployed) again; it re-seeds too.
- **Repository settings:** variables `DEPLOY_URL` (`https://13-140-33-41.sslip.io/api`, the Cubeship API) and `DEPLOY_TEST_APPS`; secret
  `DEPLOY_TOKEN`, a Cubeship API key with the `Deploy` role (`github-lojinha-do-cafezin-deploy`).
  `DEPLOY_PROD_APPS` stays empty until production exists (plan task 6.2 and Gabriel's yes).
  ⚠️ The `Deploy` role manages every app on the shared Cubeship, not only this project's: never paste the
  key anywhere but the repository secret.
- **Deploy on push stays off** in Cubeship itself: the app has `ignore_paths: ["**"]`, so a plain push to
  the branch is `skipped` ("no watched path changed"); only the kit's tag deploys and manual ones build.
  Cubeship does not return this field, so check the first push after step A: it must be `skipped`.
- Every deploy re-seeds itodev (see above).

## End-to-end check: `pnpm e2e:itodev`

Each role on itodev, as a person does it (`e2e-itodev/roles.spec.ts`, `playwright.itodev.config.ts`), on a
desktop (1440 px), an iPhone (WebKit) and an Android:

- buyer: signs in, buys a pearl up to the Pix page ("Aguardando pagamento", the stock held), writes in the
  shipped demo order, confirms it ("Confirmar que recebi") and reviews it;
- seller: sends the paid demo order from the panel, and the buyer sees it shipped;
- owner: changes the city in Painel → Loja, and the footer shows it.

Paying the Pix waits for task 3.4. It writes to the shared server, so it is not part of `pnpm e2e` nor of the CI.

```sh
ITODEV_URL=https://lojinha-itodev.13-140-33-41.sslip.io ITODEV_PASSWORD=<DEMO_PASSWORD of .env.example> ITODEV_DEPLOY_HOOK=<deploy hook of the app web> pnpm e2e:itodev          # or: pnpm e2e:itodev iphone
```

- **Each device needs a fresh seed:** the seed has one paid order for the seller and one shipped order for the
  buyer. With `ITODEV_DEPLOY_HOOK` the script redeploys itodev before each device and once more at the end, so the
  demo is left as the seed has it. The hook is a secret (whoever has it deploys the app): Cubeship → app `web` →
  deploy hook, or `get_app_deploy_hook` from a session; pass it in the shell, never in a file of the repo.
  Without it, redeploy by hand and name one device. A run on a site not seeded since the last run stops at once
  (the city of the footer still has the owner's "teste e2e").
- **One Pix waiting per account:** the seed does not remove the buyer's order of the run before, so each device
  waits until that Pix is over (up to 15 minutes). The whole run takes about 45 minutes, nearly all of it waiting.
- Keep the computer awake for the whole run: a computer that sleeps during the wait comes back without network,
  and the buyer's test fails (seen on 2026-12-10).
- Never run it while a deploy is going on (an rc merged into `release/v0.1` deploys by itself).
- On a failure, the trace and the screenshot are in `test-results/itodev/`.

## Load test: `pnpm load:itodev`

Up to 500 people at once (plan task 6.3, decision 26), in k6 inside Docker (`load/itodev.k6.js`,
`scripts/load-itodev.mjs`): 70% browse the home, the catalog and the items; 15% keep the buyer's Pix page open
(asked again every 4 s); 15% keep an order's chat open (messages asked for every 4 s). It writes nothing. The
demo buyer logs in once and every person of the test shares that login (the site takes 20 password logins in 5
minutes).

```sh
ITODEV_URL=https://lojinha-itodev.13-140-33-41.sslip.io ITODEV_PASSWORD=<DEMO_PASSWORD of .env.example> \
NEIGHBOURS=https://crm.13-140-33-41.sslip.io/api/health,https://comanda.13-140-33-41.sslip.io/,https://arenaz.13-140-33-41.sslip.io/,https://checkpoint-geek.13-140-33-41.sslip.io/ \
pnpm load:itodev
```

⚠️ **The server is shared with other projects' production.** Only with Gabriel's yes, at an hour he picks (not
the lunch of the comanda's pastry shop nor NPAC's office hours). The brakes:

- people come 50 at a time (`STEP_SIZE`), one step a minute (`STEP`), up to `PEAK` (500);
- `NEIGHBOURS` is required: the script measures each one before the test (median of 10 reads), and k6 stops at
  once when one fails or the median of its last three reads is twice that;
- k6 also stops when one request of the site in five fails;
- whoever runs it watches the server in Cubeship (`instance_containers` once a minute; `list_servers` for the
  whole machine) and stops it when the server passes 80% of CPU, the site's container passes 2 cores or 2 GB, or
  the pages pass the goals (stop at the first point that gives). Cubeship's tools here do not set an app's limits,
  so these are stop rules, not caps.
- stop it with `docker kill --signal=SIGINT lojinha-load`: k6 stops as with Ctrl+C and still writes its summary.

The summary goes to `test-results/load/summary.json`. The times include the internet between the computer that
runs it and the server. k6 asks for gzip, as a browser does: without it the home is 225 KB instead of 27 KB, and the
test measures that computer's internet. Other projects deploy by themselves: Cubeship's audit log
(`list_audit_events`) says who deployed during a run. k6 prints only the totals, so the times per step come from probes during the test (`curl`
a page) and the CPU from Cubeship.

Last run (2026-12-10, after task 6.4 kept the public pages): it reached 500 people with no brake. Pages p95 0.56 s,
Pix 2.15 s, chat 2.71 s, 23 errors in 56,108 requests, neighbours p95 393 ms; the app peaked at 1.34 cores and
457 MB, the database at 14%. Numbers per step: `docs/dia-0.md`, "Volume e velocidade". Before task 6.4 the site gave
100 to 150 people. The `checkpoint-geek` home is a noisy neighbour: it stopped runs twice (14 and 46 people).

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
