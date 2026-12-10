# Entrega da demo · Lojinha do Cafezin

Este arquivo tem duas partes:

1. **Para a Café:** o link da demo, o login de cada papel e o que clicar.
2. **Para o Gabriel:** o checklist da produção. Só escrito: nada vai para a produção sem o sim do Gabriel.

---

## 1 · A demo, para a Café

**Link:** <https://lojinha-itodev.13-140-33-41.sslip.io>

É uma loja de teste, com itens, pedidos e avaliações de mentira. Pode clicar em tudo: nada aqui é cobrado
nem chega a ninguém de verdade.

⚠️ **O Pix ainda não paga.** A tela do Pix aparece, mas o pagamento de verdade (Mercado Pago) entra numa
próxima etapa. Um pedido novo fica "Aguardando pagamento" e vence sozinho depois de 15 minutos.

⚠️ **A demo volta ao começo a cada atualização do site.** O que você mudar (estoque, dados da loja,
pedidos) volta ao que era quando a gente publica uma versão nova.

### Como entrar

1. Abra o link.
2. No celular, toque no menu (☰) no alto. No computador, o botão já aparece no alto.
3. Clique em **Entrar com Discord**.
4. Na tela de entrar, use a **conta de teste**: o e-mail do papel (tabela abaixo) e a senha `cafezin-teste`.
5. Clique em **Entrar com a conta de teste**.

| Papel               | E-mail                   | Onde cai depois de entrar      |
| ------------------- | ------------------------ | ------------------------------ |
| Dona (você)         | `dona@lojinha.test`      | Painel, com a parte **Loja**   |
| Vendedora (Neru)    | `neru@lojinha.test`      | Painel, só pedidos e itens     |
| Comprador (Rafa_DD) | `comprador@lojinha.test` | A loja, com **Minhas compras** |

Para trocar de papel, saia pelo menu da conta, ou abra uma janela anônima para cada papel.

### O que testar como comprador

1. Entre como `comprador@lojinha.test`.
2. Escolha um item (por exemplo, **Pérola de Dano nível 4**) e clique em **Comprar agora**.
3. Escreva o nick duas vezes, marque o LV 20 e os termos, e clique em **Pagar com Pix**.
4. Aparece a tela do Pix: "Aguardando pagamento", com o tempo correndo. O item sai do estoque enquanto isso.
5. No menu, abra **Minhas compras**. Lá estão os pedidos de demonstração.
6. Abra o pedido da **Pérola** que está "Enviado no correio do jogo": escreva no chat e clique em
   **Confirmar que recebi**.
7. Depois de confirmar, clique em **Avaliar o item**, escolha as estrelas e envie. A avaliação aparece na
   página do item.

Só dá para ter um Pix aberto por vez: para comprar de novo, espere o primeiro vencer (15 minutos).

### O que testar como vendedora

1. Entre como `neru@lojinha.test`. Você cai no **Painel**, em **Pedidos**.
2. Lá tem um pedido pago esperando envio (Pedra de fortalecimento, 10 unidades, para Rafa_DD).
3. Clique em **Marcar como enviado no correio do jogo** e confirme com **Sim, já mandei**.
4. Em **Itens**, dá para mudar o estoque dos itens da Neru.

### O que testar como dona

1. Entre como `dona@lojinha.test`. Você cai no **Painel**, que tem tudo o que a vendedora tem e mais a
   parte **Loja**.
2. Em **Loja** → **Dados da loja**: horário, prazo de envio, valor mínimo, dados do rodapé. Mude, por
   exemplo, a **Cidade**, clique em **Salvar dados da loja** e veja o rodapé do site mudar.
3. Em **Textos**: os termos, o reembolso e a privacidade.
4. Em **Mais vendidos**: a ordem dos itens da página inicial.
5. Em **Pessoas**: quem é vendedora, quem é dona, e desativar uma conta.

---

## 2 · Checklist da produção, para o Gabriel

⏳ Nada disto foi feito. Cada item precisa do sim do Gabriel antes (produção, segredos, DNS).

### Antes de abrir a produção

| #   | O que                                                                                                                                                                                                                                                                                                                            | Quem                      | Depende de                    |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- | ----------------------------- |
| 1   | **Pix de verdade (tarefa 3.4):** Mercado Pago com as chaves de produção (`MP_ACCESS_TOKEN`, `MP_WEBHOOK_SECRET`) e o webhook apontado para o domínio. Pagar um Pix de verdade no itodev (sandbox) antes                                                                                                                          | Gabriel                   | a tarefa 3.4                  |
| 2   | **Ambiente separado (decisão 25):** um ambiente `production` no Cubeship, com app e **banco Postgres próprios**, nunca os do itodev. `APP_ENV=production`, `DEMO_MODE=0`, `SEED_ON_BOOT=0` (o site recusa subir com demo ou seed em produção)                                                                                    | Gabriel                   | —                             |
| 3   | **Backup diário fora do servidor (decisão 25):** um backup do banco por dia, guardado fora do servidor do Cubeship (por exemplo, um Object Storage). Ainda falta saber onde o Cubeship guarda o backup e como mandar a cópia para fora (pendência do dia 0)                                                                      | Gabriel                   | escolher onde guardar         |
| 4   | **Um teste de restauração (decisão 25):** restaurar um backup num banco vazio e ver a loja subir com ele, antes de abrir                                                                                                                                                                                                         | Gabriel                   | item 3                        |
| 5   | **Armazenamento das imagens** de produção, separado do itodev, com só `images/*` público (como no itodev, `docs/ITODEV.md`)                                                                                                                                                                                                      | Gabriel                   | item 2                        |
| 6   | **Domínio:** `lojinhadocafezin.com.br` apontado para o Cubeship de produção. A Café faz o apontamento na HostGator com um passo a passo do Gabriel (decisão 53); ninguém passa a senha da HostGator                                                                                                                              | Café, com o passo a passo | endereço de produção (item 2) |
| 7   | **URLs de retorno do login:** um app do Discord e um projeto do Google **separados** dos de teste, com `https://lojinhadocafezin.com.br/api/auth/callback/discord` e `https://lojinhadocafezin.com.br/api/auth/callback/google`; no Google, domínio verificado e **Publicar app** (`docs/LOGIN-SETUP.md`, "Depois, em produção") | Gabriel                   | item 6                        |
| 8   | **Segredos de produção**, novos e só de produção: `BETTER_AUTH_SECRET`, as chaves do Discord e do Google, `DISCORD_WEBHOOK_PEDIDOS` (aviso da Neru), as do armazenamento e as do Mercado Pago                                                                                                                                    | Gabriel                   | itens 1, 5, 7                 |
| 9   | **Deploy de produção pelo release-kit:** a variável `DEPLOY_PROD_APPS` do repositório com o app de produção; a produção sobe no merge `release` → `main` (`RELEASING.md`)                                                                                                                                                        | Gabriel                   | item 2                        |
| 10  | **Dados reais da loja:** a dona cadastra os itens, o estoque, os textos e as vendedoras de verdade no painel de produção (o seed de demo nunca roda lá)                                                                                                                                                                          | Café                      | itens 2 a 8                   |
| 11  | **Conferência final:** o e2e de ponta a ponta passou no itodev (`pnpm e2e:itodev`), um Pix de verdade pago no sandbox, e uma compra de valor baixo na produção, com reembolso                                                                                                                                                    | Gabriel                   | todos                         |

### O e2e do itodev

`pnpm e2e:itodev` confere cada papel na demo, no computador, no iPhone e no Android, cada um com o seed novo
(como rodar e as variáveis: `docs/ITODEV.md`, "End-to-end check").
