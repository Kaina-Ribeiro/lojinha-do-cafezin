# Aviso de venda no Discord: o que a Café cria

**Em uma frase:** a Café cria um "webhook" em um canal do Discord dela, copia o endereço e manda para o Gabriel. Leva uns 3 minutos.

Webhook é um endereço secreto de um canal: quem tem esse endereço consegue escrever ali. O site usa ele para avisar cada venda.

- Sem o endereço, o site funciona igual, só não avisa.
- Não precisa criar bot nem instalar nada no servidor.

## O que a Neru recebe

Quando o Pix é aprovado, chega no canal:

```text
☕ Oba, venda nova! Pedido 1187: 2 × Espada do Trovão

O Pix foi aprovado. Envie no correio do jogo para o nick Rafa_DD.
Abrir o pedido 1187
```

"Abrir o pedido 1187" leva para o pedido no site, e a imagem do item aparece do lado. O e-mail de quem comprou nunca vai na mensagem, e ninguém é marcado (`@`).

Se a Café corrigir o nick de um pedido pago e ainda não enviado, chega um segundo aviso:

```text
✏️ Nick corrigido no pedido 1187: agora é Rafa_DD2

Envie para o nick Rafa_DD2. O aviso anterior dizia Rafa_DD.
Abrir o pedido 1187
```

## Passo 1 · Criar o canal (Café, no computador)

1. No servidor do Discord, crie um canal de texto só para isso. Sugestão de nome: `pedidos-do-site`.
2. Marque **Canal privado** e deixe só a Café e a Neru. A mensagem mostra o nick de quem comprou.
3. Para o celular tocar a cada venda, cada uma abre o canal, clica no **sino** (Configurações de notificação) e escolhe **Todas as mensagens**. ⚠️ Sem isso o aviso chega calado, porque ele não marca ninguém.

## Passo 2 · Criar o webhook (Café, no computador)

1. Passe o mouse no canal e clique na **engrenagem** (Editar canal).
2. No menu da esquerda, clique em **Integrações**.
3. Clique em **Criar webhook** (ou **Webhooks** → **Novo webhook**).
4. Clique no webhook que apareceu e dê um nome. Sugestão: `Lojinha do Cafezin`. Se quiser, troque a foto: é o que aparece como autor do aviso.
5. Clique em **Copiar URL do webhook**.
6. Clique em **Salvar alterações**, se a barra aparecer.

Se **Integrações** não aparecer, falta a permissão **Gerenciar webhooks** nesse servidor: peça para quem é dono.

## Passo 3 · Mandar para o Gabriel

⚠️ O endereço é um segredo, como uma senha. Mande só no privado, nunca em grupo nem no GitHub. Depois que o Gabriel confirmar, apague a mensagem.

Ele é assim:

```text
https://discord.com/api/webhooks/123456789/um-texto-bem-comprido
```

## Passo 4 · Colocar no site (Gabriel)

| Nome                      | Para que serve                                         | `.env` (seu computador) | Cubeship (itodev) | Cubeship (produção) |
| ------------------------- | ------------------------------------------------------ | ----------------------- | ----------------- | ------------------- |
| `DISCORD_WEBHOOK_PEDIDOS` | Diz ao site em qual canal do Discord avisar cada venda | opcional                | opcional          | ✅                  |

1. No Cubeship, abra o projeto `lojinha-do-cafezin` → o ambiente → app `web` → variáveis de ambiente.
2. Crie `DISCORD_WEBHOOK_PEDIDOS` com o endereço, sem aspas e sem espaço.
3. Faça um novo deploy do `web`: a variável só vale depois dele.

Para o itodev e para o seu computador, use um webhook de um canal **seu** de teste. Assim uma venda de mentira não aparece para a Neru.

## Como saber se deu certo

⏳ O aviso sai quando o Pix é aprovado, então o teste de verdade vem com o Pix (tarefa 3.4).

| Se acontecer                                                            | O que é                                                                                          |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| O site não sobe e o log diz "must be the address of a Discord webhook"  | O texto colado não é o endereço do webhook (por exemplo, é o link do canal)                      |
| O log diz "the seller was not told about order …: Discord answered 404" | O webhook foi apagado no Discord: crie outro e troque a variável                                 |
| O log diz "… TimeoutError" ou "… TypeError"                             | O Discord não respondeu. O pedido está certo no site do mesmo jeito; aquele aviso não é repetido |
| O endereço vazou                                                        | No Discord, apague o webhook e crie outro. O antigo para de funcionar na hora                    |

## O que foi conferido

- [Documentação do Discord sobre webhooks](https://docs.discord.com/developers/resources/webhook), em 2026-12-03: o envio, a resposta `204` e como não marcar ninguém.
- ⚠️ Os nomes dos botões podem mudar um pouco: ninguém abriu essas telas para conferir.
