# itodev (demo environment on Cubeship)

itodev is the playground: deploy, change, wipe and reimport data there freely. Production does
not exist yet and needs Gabriel's yes (plan task 6.2).

⏳ **Status (2026-12-03):** everything below exists on Cubeship, but the site has never been deployed,
so the URL does not answer yet. See [Passo a passo do Gabriel](#passo-a-passo-do-gabriel-antes-do-primeiro-deploy).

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

Not set yet, see [Passo a passo do Gabriel](#passo-a-passo-do-gabriel-antes-do-primeiro-deploy): `BETTER_AUTH_SECRET`, `DEMO_PASSWORD`.

`S3_PUBLIC_URL` is not set: nothing reads it since task 1.5. Migrations run on boot
(`RUN_MIGRATIONS_ON_BOOT=1` is baked into the image).

`storage`: `RUSTFS_ACCESS_KEY`, `RUSTFS_SECRET_KEY` (random values, generated once).

## Passo a passo do Gabriel (antes do primeiro deploy)

**Mudou desde 02/12:** em vez de criar um token do GitHub, você só libera este repositório no GitHub App que o Cubeship já usa. O Cubeship mostra a URL do repositório a quem abre o app, e o token ficaria visível nela.

**Em uma frase:** você cola 2 senhas no Cubeship, libera 1 repositório no GitHub e clica em **Deploy**. Leva uns 10 minutos e é uma vez só.

O Cubeship é o painel que coloca os sites no ar no nosso servidor. Os nomes dos botões estão em inglês porque a tela é em inglês.

| O que                | Para que serve                                                                     | Onde criar                   | Onde colar                      |
| -------------------- | ---------------------------------------------------------------------------------- | ---------------------------- | ------------------------------- |
| `BETTER_AUTH_SECRET` | Assina o cookie de quem entrou, para ninguém falsificar. Sem ele o site não sobe   | No seu computador (A)        | Cubeship, app `web` (B)         |
| `DEMO_PASSWORD`      | É a senha das 3 contas de teste (dona, Neru e comprador). Sem ela, elas não entram | Você inventa (A)             | Cubeship, app `web` (B)         |
| Acesso ao GitHub     | Deixa o Cubeship ler o código deste repositório, que é privado. Só leitura         | Já existe, falta liberar (C) | Em lugar nenhum: são só cliques |

⚠️ As duas senhas são segredos: não mande em chat e não coloque no GitHub. Guarde a `DEMO_PASSWORD`, porque você vai usá-la para testar o site.

### A · Criar as duas senhas

1. No Windows, abra o menu Iniciar, digite `PowerShell` e aperte Enter.
2. Cole este comando e aperte Enter. O texto embaralhado que aparecer é o `BETTER_AUTH_SECRET`:

   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
   ```

3. Invente a `DEMO_PASSWORD`, com 12 letras ou mais. Não use uma senha sua de outro lugar.

### B · Colar no Cubeship

1. Abra <https://13-140-33-41.sslip.io> e entre com o seu usuário.
2. No menu da esquerda, clique em **Projects**, depois em `lojinha-do-cafezin`, no ambiente `itodev` e no app `web`. ⚠️ Não é o ambiente `production`, que está vazio.
3. Clique na aba **Environment** e em **Add variable**.
4. Em **Name**, escreva `BETTER_AUTH_SECRET`. Em **Value**, cole o texto embaralhado. Clique em **Save**.
5. Clique de novo em **Add variable**: em **Name**, `DEMO_PASSWORD`; em **Value**, a senha que você inventou. Clique em **Save**.

### C · Liberar o repositório para o Cubeship

O Cubeship já tem um GitHub App, que você criou em 28/10. **Não crie outro:** trocar o App derruba a conexão que existe hoje.

1. No menu da esquerda do Cubeship, clique em **Git Providers**.
2. Na linha **GitHub**, clique em **Configure on GitHub**. Se aparecer **Connect GitHub** no lugar, a conexão caiu: clique nele. Se o GitHub pedir para **criar** um App, pare e me avise.
3. Se o GitHub perguntar a conta, escolha `Kaina-Ribeiro`.
4. Em **Repository access**, deixe marcado **Only select repositories**, clique em **Select repositories** e escolha `lojinha-do-cafezin`. Se já houver outros na lista, não tire nenhum.

   > ⚠️ **Nunca marque "All repositories".** Com ela, uma mudança na `main` do `geek-store` vai sozinha para a produção do checkpoint-geek.

5. Confira em **Permissions** que aparece só leitura: **Read access to code and metadata**. Se pedir algo além disso, pare e me avise.
6. Clique em **Save** (ou **Install**, se a conexão tinha caído).
7. **Confira depois:** abra <https://github.com/settings/installations>, clique em **Configure** no app do Cubeship e veja se está em **Only select repositories**, com `lojinha-do-cafezin` na lista.

### D · Colocar no ar

1. Volte em **Projects** → `lojinha-do-cafezin` → `itodev` → `web` e clique em **Deploy**. A primeira vez leva alguns minutos.
2. Abra <https://lojinha-itodev.13-140-33-41.sslip.io>. Deve aparecer a loja, com os itens e as imagens.
3. Entre em <https://lojinha-itodev.13-140-33-41.sslip.io/entrar> com `comprador@lojinha.test` e a `DEMO_PASSWORD`.

| Se aparecer                                          | O que é                                                                    |
| ---------------------------------------------------- | -------------------------------------------------------------------------- |
| O deploy falha com "Repository not found"            | O passo C não terminou, ou faltou escolher o `lojinha-do-cafezin`          |
| O log do `web` diz "BETTER_AUTH_SECRET: is required" | Faltou o passo B.4, ou o nome foi escrito diferente                        |
| A conta de teste não entra                           | Faltou a `DEMO_PASSWORD` (B.5), ou ela mudou sem um novo **Deploy** depois |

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
- ✅ **Permissions.** The App is created with `contents: read` and `metadata: read`, plus the `push` event. Step C.5 confirms it on the real one.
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
- **Deploy on push is off**, on purpose: many PRs land every day, each build weighs on a server that also
  runs other projects' production, and every deploy re-seeds. The app has `ignore_paths: ["**"]`, so Cubeship
  skips every push (the deployment list says `skipped`: "no watched path changed"). A manual deploy ignores
  it. To turn it on, send `ignore_paths: []` with `update_app`. ⚠️ Cubeship does not return this field, so
  check the first push after step C: it must be `skipped`.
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
