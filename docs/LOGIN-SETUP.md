# Login: o que o Gabriel cria no Discord e no Google

**Em uma frase:** você cria 1 app no Discord e 1 cliente no Google, e copia 5 valores. Leva uns 15 minutos.

- O mesmo app serve para o computador (`http://localhost:3000`) e para o itodev.
- Produção fica para depois: ela vai ter apps e chaves próprios, quando o domínio estiver apontado.
- Nada aqui trava o desenvolvimento: sem as chaves, o botão daquele login não aparece.

Conferido na documentação oficial em 2026-12-02 (links no fim).

## Os 5 valores e para que servem

| Nome                    | Para que serve                                             | De onde vem   | `.env` (seu computador) | Cubeship (itodev) |
| ----------------------- | ---------------------------------------------------------- | ------------- | ----------------------- | ----------------- |
| `DISCORD_CLIENT_ID`     | Diz ao Discord qual site está pedindo o login (é público)  | Passo 1       | ✅                      | ✅                |
| `DISCORD_CLIENT_SECRET` | Prova ao Discord que o pedido veio mesmo do nosso servidor | Passo 1       | ✅                      | ✅                |
| `GOOGLE_CLIENT_ID`      | O mesmo, para o Google (é público)                         | Passo 2       | ✅                      | ✅                |
| `GOOGLE_CLIENT_SECRET`  | O mesmo, para o Google                                     | Passo 2       | ✅                      | ✅                |
| `BETTER_AUTH_SECRET`    | Assina o cookie de quem entrou, para ninguém falsificar    | Você gera (4) | não precisa             | ✅                |

Extra, só para o login de teste do itodev: `DEMO_PASSWORD`, uma senha que você inventa (passo 4).

⚠️ Os `..._SECRET` e a `DEMO_PASSWORD` do itodev são segredos. Não mande em chat, não coloque no GitHub.

## Passo 1 · Discord (uns 5 minutos)

1. Abra <https://discord.com/developers/applications> e entre com a sua conta.
2. Clique em **New Application** (canto de cima, à direita).
3. Nome: `Lojinha do Cafezin (teste)`. É o nome que a pessoa vê na hora de autorizar. Marque o aceite dos termos e clique em **Create**.
4. No menu da esquerda, clique em **OAuth2**.
5. Em **Client Information**, copie o **Client ID**. Esse é o `DISCORD_CLIENT_ID`.
6. Logo ao lado, clique em **Reset Secret**, confirme e copie o valor. Esse é o `DISCORD_CLIENT_SECRET`. ⚠️ Ele aparece uma vez só; se perder, clique em **Reset Secret** de novo.
7. Em **Redirects**, clique em **Add Redirect** e cole:

   ```text
   http://localhost:3000/api/auth/callback/discord
   ```

8. Adicione mais um e cole:

   ```text
   https://lojinha-itodev.13-140-33-41.sslip.io/api/auth/callback/discord
   ```

9. Clique em **Save Changes** (barra que aparece embaixo).

Não precisa criar bot, nem ligar **Public Client**, nem usar o gerador de URL. O site pede sozinho só duas permissões: ver o nome e o avatar (`identify`) e ver o e-mail (`email`).

## Passo 2 · Google (uns 10 minutos)

### 2.1 Criar o projeto

1. Abra <https://console.cloud.google.com/projectcreate> e entre com a sua conta Google.
2. Nome do projeto: `Lojinha do Cafezin teste`. Clique em **Criar** (_Create_).
3. Espere uns segundos e confira, na barra de cima, se esse projeto está selecionado.

### 2.2 Tela de consentimento (o que a pessoa vê ao autorizar)

1. Abra <https://console.cloud.google.com/auth/overview> e clique em **Vamos começar** (_Get started_).
2. **Informações do app:** nome `Lojinha do Cafezin` e, em e-mail para suporte, o seu. Avance.
3. **Público** (_Audience_): escolha **Externo** (_External_). Avance.
4. **Informações de contato:** o seu e-mail. Avance.
5. Aceite a política e clique em **Criar**.

### 2.3 Autorizar o domínio do itodev

1. No menu da esquerda, clique em **Branding**.
2. Em **Domínios autorizados** (_Authorized domains_), clique em **Adicionar domínio** e digite só:

   ```text
   sslip.io
   ```

3. Clique em **Salvar**. `localhost` não entra aqui.

### 2.4 Criar o cliente e copiar as chaves

1. No menu da esquerda, clique em **Clientes** (_Clients_) e em **Criar cliente** (_Create client_).
2. Tipo de aplicativo: **Aplicativo da Web** (_Web application_). Nome: `Lojinha site teste`.
3. Deixe **Origens JavaScript autorizadas** vazio.
4. Em **URIs de redirecionamento autorizados** (_Authorized redirect URIs_), clique em **Adicionar URI** e cole:

   ```text
   http://localhost:3000/api/auth/callback/google
   ```

5. Clique em **Adicionar URI** de novo e cole:

   ```text
   https://lojinha-itodev.13-140-33-41.sslip.io/api/auth/callback/google
   ```

6. Clique em **Criar**.
7. Na janela que abre, copie o **ID do cliente** (`GOOGLE_CLIENT_ID`) e a **chave secreta do cliente** (`GOOGLE_CLIENT_SECRET`). ⚠️ O Google mostra a chave secreta **só nessa hora**.

### 2.5 Quem consegue entrar

Deixe o app em **Teste** (_Testing_): não clique em **Publicar app**.

- Qualquer conta Google consegue entrar, mesmo em Teste. O Google só exige lista de usuários de teste quando o site pede mais do que nome, e-mail e foto, e nós pedimos só isso.
- Se algum dia aparecer "Acesso bloqueado" para alguém: menu **Público** → **Usuários de teste** → **Adicionar usuários** → o e-mail da pessoa.
- Mudanças no Google podem levar de 5 minutos a algumas horas para valer.

## Passo 3 · Colocar no seu computador

1. Abra o arquivo `.env` da raiz do projeto (se não existir, copie o `.env.example`).
2. Preencha as quatro linhas, sem aspas e sem espaço:

   ```text
   DISCORD_CLIENT_ID=
   DISCORD_CLIENT_SECRET=
   GOOGLE_CLIENT_ID=
   GOOGLE_CLIENT_SECRET=
   ```

3. Pare e rode de novo o `pnpm dev`.
4. Abra <http://localhost:3000/entrar>: os dois botões aparecem. Use `localhost`, não `127.0.0.1`, porque o endereço precisa ser igual ao cadastrado.

## Passo 4 · Colocar no itodev (Cubeship)

1. Gere o `BETTER_AUTH_SECRET` (um texto aleatório longo) com este comando e copie o resultado:

   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
   ```

2. No Cubeship, abra o projeto `lojinha-do-cafezin` → ambiente `itodev` → app `web` → variáveis de ambiente.
3. Crie as 5 variáveis da tabela do começo.
4. Crie também `DEMO_PASSWORD`, com uma senha inventada de 12 letras ou mais. É a senha das três contas de teste (dona, Neru e comprador) e só funciona com `DEMO_MODE=1`.
5. Faça um novo deploy do `web`: as variáveis só valem depois dele.

⚠️ Sem o `BETTER_AUTH_SECRET`, o site do itodev **não sobe** (é de propósito). As chaves do Discord e do Google são opcionais no itodev.

## Como saber se deu certo

| Teste                                          | Resultado esperado                                          |
| ---------------------------------------------- | ----------------------------------------------------------- |
| `/entrar` → **Entrar com Discord** → autorizar | Volta para a página de onde você veio, com seu nome no topo |
| `/entrar` → **Entrar com Google** → autorizar  | O mesmo                                                     |
| Os dois com o mesmo e-mail verificado          | É a mesma conta, não duas                                   |

| Se aparecer                                        | O que é                                                                               |
| -------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Discord: "Invalid OAuth2 redirect_uri"             | O endereço do passo 1 (itens 7 e 8) está diferente, nem que seja por uma barra no fim |
| Google: "Erro 400: redirect_uri_mismatch"          | O mesmo, no passo 2.4; ou a mudança ainda não valeu (espere alguns minutos)           |
| O botão não aparece em `/entrar`                   | Faltam as chaves daquele login, ou o servidor não foi reiniciado                      |
| O site não sobe e o log diz "must be set together" | Só o ID ou só o SECRET daquele login foi preenchido                                   |

## Depois, em produção (não faça agora)

Quando `lojinhadocafezin.com.br` estiver apontado:

- um app do Discord e um projeto do Google **separados** dos de teste;
- os endereços `https://lojinhadocafezin.com.br/api/auth/callback/discord` e `https://lojinhadocafezin.com.br/api/auth/callback/google`;
- outro `BETTER_AUTH_SECRET`;
- no Google, aí sim: o domínio verificado e **Publicar app**.

Em produção, os cinco valores são obrigatórios: sem eles o site não sobe.

## O que foi conferido na documentação

- **Better Auth 1.7 (estável, 1.7.29):** Discord e Google vêm prontos, com retorno em `/api/auth/callback/discord` e `/api/auth/callback/google`: [Discord](https://better-auth.com/docs/authentication/discord), [Google](https://better-auth.com/docs/authentication/google).
- **O endereço do itodev segue as regras do Google:** pelas [regras de redirecionamento](https://developers.google.com/identity/protocols/oauth2/web-server#uri-validation), precisa ser `https`, não pode ser um IP puro e o final do domínio tem de estar na lista pública de sufixos. `lojinha-itodev.13-140-33-41.sslip.io` é um nome (não um IP) e `.io` está na lista. ⏳ Só a tela do Google confirma de vez. Se ela recusar `sslip.io`, o itodev continua com o Discord e o login de teste, e o Google fica para um subdomínio próprio.
- **Modo Teste sem lista de usuários:** a [página do Google sobre público](https://support.google.com/cloud/answer/15549945) abre essa exceção para quem pede só nome, e-mail e perfil.
- **A chave secreta do Google aparece uma vez:** [página sobre clientes OAuth](https://support.google.com/cloud/answer/15549257).
- **Discord:** permissões `identify` e `email` na [documentação de OAuth2](https://docs.discord.com/developers/topics/oauth2).
- ⚠️ Os nomes dos botões do Discord, do Google e do Cubeship podem mudar um pouco: ninguém abriu essas telas logado para conferir.
