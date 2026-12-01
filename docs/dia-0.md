# Dia 0 · Lojinha do Cafezin

Data: 2026-12-01 · Tamanho: **G** · Status: **aprovado (Gabriel, 2026-12-01)**

> Repositório privado (`Kaina-Ribeiro/lojinha-do-cafezin`): todas as seções ficam aqui.

## Objetivo e pronto quando
Loja online de itens do DDTank (servidor DD Clássico), da Café (nick Neru). O comprador paga no Pix e recebe o item no correio do jogo, acompanhando tudo pelo chat do pedido. A urgência existe porque um concorrente já lançou um site.

**Pronto quando:**
1. Um comprador entra com Discord (ou Google), compra um item ou kit, paga um Pix de verdade (sandbox do Mercado Pago no itodev) e vê o pedido mudar para "Pix aprovado" sozinho.
2. A Neru, no painel, cadastra um item com foto, preço e estoque, vê o pedido pago, responde no chat e marca "Enviado no correio do jogo".
3. O comprador confirma o recebimento e avalia o item; a avaliação aparece na página do item.
4. Todas as telas seguem o protótipo aprovado (desktop e celular, claro e escuro).
5. A demo roda no itodev, com uma conta de teste por papel criada pelo seed, e o fluxo inteiro passa no e2e (teste de ponta a ponta).

## Tamanho
**G**: tem vários papéis (comprador, vendedora, dona), regras de negócio (nick, nível 20, prazo do Pix), estados de pedido e dinheiro.

## O que já existe
| O quê | Dono | Como usar |
|---|---|---|
| Protótipo aprovado (canvas, fases 1 a 6): https://claude.ai/artifact/LbSoS1tPm8U91nd676Uisf | Gabriel | Fonte do visual e dos textos. Cada tela tem uma prancheta `.dc.html`. |
| SPEC das telas do comprador (`docs/SPEC-telas-comprador.md`) | Gabriel | Comportamento de cada tela e as propostas já aprovadas |
| Design system: https://claude.ai/artifact/Q45QcRaVFWcDEiRK7Cm4vW | Gabriel | Tokens (cores claro/escuro, tipografia, espaçamento) e componentes |
| Checkpoint Geek (`Kaina-Ribeiro/geek-store`): Next.js 16 + Payload 3 + Postgres + Pix do Mercado Pago, já no ar no Cubeship | Gabriel | Base técnica: copiar a estrutura, o checkout Pix, o webhook, a proteção de estoque e a expiração do Pix. Não é dependência: o código é copiado e adaptado. |
| Release-kit (`Kaina-Ribeiro/release-kit`) | Gabriel | Fluxo de branches, CI e release, igual aos outros repositórios |
| Como a Café vende hoje (Discord? WhatsApp?) e se há lista de clientes | Café | ❓ Ver A confirmar. Não há dado para importar na v1. |

## Glossário
| Termo | Significa | No código |
|---|---|---|
| Item | Algo do jogo à venda (cupons, pérola, pet…), vendido por unidade ou pacote | `items` |
| Kit | Um item feito de várias peças (Roupa, Chapéu, Arma), vendido junto por um preço menor | `items` com `tipo = 'kit'` e `pecas` |
| Categoria | Cupons, Pérolas, Pets, Figuras, Armas, Pedras, Evolução, Cartas, Kits | `categorias` |
| Qualidade | Comum, Raro, Excelente, Épico (cor do nome e do aro) | `qualidade` (lista fixa) |
| Nível | "Nv. 4" de pérolas e itens com nível | `nivel` |
| Vendedor | Quem anuncia e entrega (na v1, só a Neru) | `vendedores` |
| Comprador | Quem compra, com conta do Discord ou do Google | `usuarios` (papel `comprador`) |
| Nick | Nome do personagem no jogo que recebe o item | `pedidos.nick` |
| Pedido | Uma compra: um item ou kit, quantidade, nick e Pix | `pedidos` |
| Correio do jogo | Onde o vendedor envia o item dentro do DDTank | texto, não há integração com o jogo |
| Chat do pedido | Conversa entre comprador e vendedor dentro do pedido, com os avisos de cada passo | `mensagens` |
| Avaliação | Estrelas de 1 a 5 e comentário, depois de entregue | `avaliacoes` |
| Painel | A área de administração (Payload) da Neru e da dona | `/painel` |

## Modelo de dados
```mermaid
erDiagram
  USUARIO ||--o{ PEDIDO : "compra"
  VENDEDOR ||--o{ ITEM : "anuncia"
  CATEGORIA ||--o{ ITEM : "agrupa"
  ITEM ||--o{ PECA_DO_KIT : "kit tem"
  ITEM ||--o{ PEDIDO : "é comprado em"
  VENDEDOR ||--o{ PEDIDO : "atende"
  PEDIDO ||--o{ MENSAGEM : "tem"
  PEDIDO ||--o| AVALIACAO : "recebe"
  USUARIO ||--o| VENDEDOR : "é (Neru)"
```

| Entidade | Para quê | Campos principais | Relações |
|---|---|---|---|
| `usuarios` | Contas de login (comprador, vendedor, dona) | `discordId` (único), `googleId` (único), `email`, `nomeExibicao`, `avatarUrl`, `papel` (comprador · vendedor · dona), `ultimoNick` (para preencher o checkout) | 1:N pedidos; 0..1 vendedor |
| `vendedores` | Perfil de quem vende | `nome` ("Neru"), `usuario`, `ativo` | 1:N itens; 1:N pedidos |
| `categorias` | As 9 categorias e o ícone | `nome`, `slug`, `icone`, `ordem` | 1:N itens |
| `items` | Item ou kit à venda | `tipo` (item · kit), `vendedor`, `categoria`, `nome`, `slug`, `qualidade`, `nivel`, `atributos[]` (rótulo, valor), `unidadeVenda` ("pacote com 1.000", "unidade"), `precoCentavos`, `estoque`, `imagem`, `pecas[]` (só kit: papel Roupa/Chapéu/Arma, nome, imagem, atributos), `ativo` | N:1 vendedor, N:1 categoria |
| `pedidos` | Uma compra | `numero` (sequencial, ex.: 1187), `comprador`, `vendedor`, `item` + **cópia** do nome, preço e imagem no momento da compra, `quantidade`, `totalCentavos`, `nick`, `nivel20ConfirmadoEm`, `termosAceitos` (versão + data), `status`, `pagamento` (`mpId`, `qrCode`, `copiaECola`, `expiraEm`, `pagoEm`), `enviadoEm`, `entregueEm` | N:1 usuário, N:1 item, N:1 vendedor, 1:N mensagens, 0..1 avaliação |
| `mensagens` | Chat do pedido | `pedido`, `autor` (comprador · vendedor · sistema), `texto`, `criadaEm`, `lidaPeloOutroEm` | N:1 pedido |
| `avaliacoes` | Estrelas e comentário | `pedido` (único), `item`, `comprador`, `estrelas` (1 a 5), `comentario`, `visivel` | 1:1 pedido |
| `configuracoes` (global) | Textos e regras que a dona muda sem programador | `prazoEntregaTexto`, `valorMinimoCentavos`, `prazoPixMinutos`, `horarioAtendimento`, `whatsappUrl`, `discordUrl`, `dadosLegais` (razão social, CNPJ/CPF, cidade, e-mail), `termos`, `reembolso`, `privacidade` (texto + versão + data) | — |

**Pode ter mais de um?**
- Itens num pedido: **não**. É um item ou kit por pedido, com quantidade, porque o protótipo aprovado não tem carrinho. Se o carrinho vier depois, o pedido ganha uma lista de linhas.
- Nick por pedido: um. Por comprador, vários ao longo do tempo: guardamos só o último, para preencher o campo.
- Login por usuário: Discord e Google podem ficar ligados à mesma conta se o e-mail for o mesmo.
- Vendedores: um na v1, mas cada item e cada pedido já aponta para um vendedor.

## Dado vs código
| Item | Dado ou código | Por quê |
|---|---|---|
| Categorias e ícones | Dado | A dona pode criar uma categoria nova |
| Qualidades (Comum, Raro, Excelente, Épico) | Código | Vêm do jogo; mudam o visual (cor do aro) |
| Preço, estoque, atributos, fotos | Dado | Mudam toda semana |
| Prazo de entrega, valor mínimo, prazo do Pix, horário de atendimento | Dado (`configuracoes`) | Pendentes com a Café; o site sai com o padrão e ela ajusta |
| Termos, reembolso, privacidade, dados do rodapé | Dado (`configuracoes`) | Idem; cada texto tem versão, e o pedido guarda a versão aceita |
| Regra do nível 20 e nick digitado duas vezes | Código | Regra fixa de entrega no jogo |
| Estados do pedido e quem muda cada um | Código | Máquina de estados (ver Estados) |
| Texto da caixa do nível 20 | Código | Decidido: "Estou ciente que meu personagem é LV 20" |

## Onde cada dado mora
- **Postgres:** tudo o que está no modelo acima.
- **Arquivos (armazenamento S3 compatível):** imagens dos itens e das peças, como na Checkpoint Geek, com miniaturas geradas no envio.
- **Navegador:** só o cookie de sessão (httpOnly) e a preferência de tema claro ou escuro.
- **Mercado Pago:** o pagamento. Guardamos só o id, o status e o código do Pix, nunca dados bancários.
- **Discord e Google:** a identidade. Guardamos id, e-mail, nome e avatar, nunca senha.

## Quem vê o quê
| Papel | Vê | Cria | Edita | Apaga |
|---|---|---|---|---|
| Visitante | Home, catálogo, item, kit, avaliações visíveis, termos | — | — | — |
| Comprador | Tudo do visitante + os próprios pedidos e o chat deles | Pedido, mensagem nos próprios pedidos, avaliação de pedido entregue | O próprio nick antes de pagar; a própria avaliação | — |
| Vendedor (Neru) | Os próprios itens, os pedidos desses itens, o chat deles, o nick e o nome do comprador | Item, kit, mensagem nos pedidos dela | Os próprios itens; o status do pedido (pago → enviado → entregue) | Desativa o próprio item (não apaga) |
| Dona (Café; Gabriel como suporte) | Tudo, incluindo configurações e usuários | Tudo | Tudo, incluindo textos legais e o cancelamento ou reembolso de pedido | Esconde avaliação; desativa usuário |

E-mail do comprador: só a dona vê (❓ A confirmar se a vendedora precisa).

## Estados
```mermaid
stateDiagram-v2
  [*] --> aguardando_pagamento: comprador clica em Pagar com Pix (reserva o estoque)
  aguardando_pagamento --> pago: webhook do Mercado Pago confirma
  aguardando_pagamento --> expirado: prazo do Pix acaba (devolve o estoque uma vez)
  pago --> enviado: vendedor marca "Enviado no correio do jogo"
  enviado --> entregue: comprador clica em "Confirmar que recebi" (ou vendedor/dona)
  pago --> cancelado: dona cancela e reembolsa
  enviado --> cancelado: dona cancela e reembolsa
  entregue --> [*]
  expirado --> [*]
  cancelado --> [*]
```
- Cada transição grava a data (`pagoEm`, `enviadoEm`, `entregueEm`) e cria uma mensagem de sistema no chat ("Pix aprovado 14:02").
- A mudança é condicional ao estado atual (`UPDATE … WHERE status = 'aguardando_pagamento'`). Assim, pagar e expirar ao mesmo tempo nunca acontecem os dois: a lição do estoque que voltava duas vezes na Checkpoint Geek.
- A avaliação só abre em `entregue`.
- **Pix pago depois de expirado** (decisão 18): se ainda há estoque, reserva de novo e o pedido vai para `pago`. Se não há, vai para `pago_sem_estoque`, que só a dona vê, com um alerta no painel para reembolsar.
- Quem marca "entregue" está ❓ A confirmar (pergunta 5). O padrão do protótipo é o comprador confirmar, com a dona podendo marcar também.

## Regras de tempo e dinheiro
- **Dinheiro:** inteiro em centavos (`precoCentavos`, `totalCentavos`), sem arredondamento: total = preço × quantidade. Na tela fica "R$ 18,00". (A Checkpoint Geek usa número decimal; aqui mudamos para centavos.)
- **Datas:** UTC no banco, `America/Sao_Paulo` na tela ("Hoje, 14:02").
- **Prazos:**
  - Pix: 30 minutos (dado, ❓ pergunta 3).
  - "Avise em até 24 h" depois de entregue: texto da faixa de confiança.
  - Prazo de entrega: dado, ❓ pergunta 1.
- **Expiração do Pix:** é conferida ao abrir o pedido e por uma rotina dentro do próprio app a cada minuto, porque o Cubeship não tem cron (lição da Checkpoint Geek). Uma rota protegida `/api/cron` fica pronta para um cron externo, se a hospedagem tiver.

## Volume e velocidade
Estimativa minha, ❓ a confirmar com a Café: 50 a 500 pedidos por mês.
- **Em 1 ano:** cerca de 6 mil pedidos, 60 mil mensagens de chat, 300 itens e 3 mil usuários.
- **Pico:** 50 pessoas ao mesmo tempo, por exemplo num lançamento.
- **Metas:**
  - home, item e catálogo abrem em menos de 1 s, com páginas geradas e revalidadas quando o item muda;
  - o QR do Pix aparece em menos de 3 s;
  - uma mensagem do chat aparece para o outro lado em até 5 s.
- **Chat:** atualiza a cada 4 s só com a página do pedido aberta. No volume acima isso basta, sem servidor de tempo real.

## Infra
- **Ambientes:**
  - local: Postgres no Docker, igual à produção;
  - itodev: demo no Cubeship, com sandbox do Mercado Pago e seed com uma conta por papel;
  - produção: ❓ onde, ver Custo.
- **Deploy:** release-kit. Branch → PR para `release/*` → CI → itodev. Produção só com o sim do Gabriel.
- **Segredos:** `PAYLOAD_SECRET`, `DATABASE_URL`, `MP_ACCESS_TOKEN` e `MP_WEBHOOK_SECRET`, `DISCORD_CLIENT_ID/SECRET`, `GOOGLE_CLIENT_ID/SECRET`, `CRON_SECRET`, credenciais do armazenamento S3. Um checklist do que o Gabriel cria vem antes da fase de login e da fase do Pix.
- **No ar e saudável:**
  - `/api/health` responde 200 com o banco conectado e o container de pé há mais de 1 min;
  - o webhook do Mercado Pago responde 200 no teste do painel deles;
  - o smoke de checkout passa.
- **Marco:** primeiro a demo no itodev, para validar com a Café; depois produção.

## Decisões
| # | Decisão | Motivo | Quem decidiu | Quando | Conceito do guia |
|---|---|---|---|---|---|
| 1 | Base técnica copiada da Checkpoint Geek (Next.js + Payload + Postgres + Pix do Mercado Pago) | Já tem cerca de 70% pronto e testado, e o concorrente lançou primeiro | Gabriel | 2026-12-01 | `c-arquitetura/11-custo-e-hospedagem` |
| 2 | Repositório privado `Kaina-Ribeiro/lojinha-do-cafezin` | — | Gabriel | 2026-12-01 | — |
| 3 | Telas e textos = protótipo aprovado (fases 1 a 6, home responsiva) | Aprovado tela a tela | Gabriel | 2026-11-18 a 23 | — |
| 4 | Login com Discord (principal) e Google, sem senha | Escopo v1 | Gabriel | escopo v1 | `c-arquitetura/05-autenticacao-autorizacao` |
| 5 | Pagamento só por Pix | Escopo v1 e o texto da FAQ | Gabriel | escopo v1 | — |
| 6 | Nick digitado duas vezes e a caixa "Estou ciente que meu personagem é LV 20" | Evitar entrega errada | Gabriel | 2026-11-19 | `a-modelagem/07-estados` |
| 7 | Um item ou kit por pedido, com quantidade (sem carrinho) | Fluxo aprovado no protótipo | Gabriel | 2026-11-19 | `a-modelagem/02-relacoes` |
| 8 | Sem "vendedor verificado" nem nota do vendedor na v1; a credibilidade é da loja | A loja ainda não pode verificar ninguém | Café | 2026-11-18 | — |
| 9 | Avaliações discretas, estrelas de 1 a 5, só depois de entregue, feitas no pedido | — | Gabriel | 2026-11-19 | — |
| 10 | Só a Neru vende na v1 ("em breve abrimos vagas para novos vendedores") | — | Café | 2026-11-18 | — |
| 11 | Não esperar as respostas da Café: o que está pendente entra como dado editável no painel, com um padrão | Velocidade | Gabriel | 2026-12-01 | `a-modelagem/04-dado-vs-codigo` |
| 12 | Tema claro (padrão) e escuro, com o botão sol/lua | Protótipo | Gabriel | 2026-11-18 | — |
| 13 | Dinheiro em centavos inteiros | Sem erro de arredondamento no total | Gabriel | 2026-12-01 | `a-modelagem/05-tipos-dinheiro-datas` |
| 14 | Chat do pedido atualiza a cada 4 s, sem tempo real | Simples e suficiente no volume previsto | Gabriel | 2026-12-01 | `c-arquitetura/10-volume-e-desempenho` |
| 15 | Kit é um `item` com `tipo = kit` e peças dentro | Um caminho só para checkout, Pix e pedido | Gabriel | 2026-12-01 | `a-modelagem/01-entidades-e-ids` |
| 16 | Hospedagem: itodev e lançamento no Cubeship atual; AWS São Paulo acima de ~1.000 pedidos por mês | Custo marginal quase zero, lançamento mais rápido | Gabriel | 2026-12-01 | `c-arquitetura/11-custo-e-hospedagem` |
| 17 | "Perguntas" públicas na página do item ficam fora da v1 | O chat do pedido cobre as dúvidas | Gabriel | 2026-12-01 | — |
| 18 | Estado `pago_sem_estoque` para Pix pago depois de expirado, sem estoque | O dinheiro entrou e o item acabou: a dona precisa reembolsar | Gabriel (aprovou o plano) | 2026-12-01 | `a-modelagem/07-estados` |

## A confirmar
| Suposição | Quem confirma | O que fica bloqueado |
|---|---|---|
| Domínio (ex.: lojinhadocafezin.com.br) | Gabriel / Café | Login Discord/Google em produção (as URLs de retorno dependem do domínio) |
| Conta do Mercado Pago em nome de quem (CPF ou CNPJ da Café) | Café | Pix real em produção (o itodev usa o sandbox) |
| ⚠️ O Mercado Pago aceita venda de itens virtuais de jogo nessa conta | Gabriel (ler os termos do MP) | Produção. Se não aceitar, trocar o provedor do Pix (Asaas, Efí) |
| ⚠️ Risco de a 7road proibir a venda por dinheiro real (não confirmado na pesquisa) | Café | Texto dos termos ("Ligação com o DDTank") |
| Perguntas 1 a 12 já enviadas (prazo, mínimo, Pix, nick errado, quem marca entregue, horário, rodapé, links, termos, login, itens, vendas da semana) | Café | Nada: o site sai com o padrão editável (decisão 11) |
| Lista real de itens, preços e fotos | Café | Só a carga de dados da produção (a demo usa os itens do protótipo) |
| A vendedora vê o e-mail do comprador? | Café | Permissão em `pedidos` (pode ficar oculto até ela responder) |
| Aviso de pedido novo para a Neru: e-mail, Discord ou só no painel | Café | Notificação (fica só no painel até a resposta) |
| Volume (50 a 500 pedidos por mês) | Café | Nada agora; muda a hospedagem se for bem maior |

## Perguntas ao cliente
As perguntas 1 a 12 já foram enviadas em 26/11 (`docs/mensagem-cafe-pendencias.md`). Faltam estas:

```
13. O Pix da loja vai cair em qual conta do Mercado Pago?
   A) Uma conta no meu CPF que eu já tenho
   B) Vou abrir uma conta no CNPJ/MEI da loja (recomendo: separa o dinheiro da loja do seu)
   C) Prefiro outro banco ou serviço de Pix (me fala qual)
14. Qual endereço do site?
   A) lojinhadocafezin.com.br (recomendo)
   B) Já tenho outro domínio (me fala qual)
15. Quando entrar um pedido novo, como você quer ser avisada?
   A) Mensagem no Discord (recomendo: você já fica lá)
   B) E-mail
   C) Só olhando o painel
16. Você precisa ver o e-mail de quem comprou?
   A) Não, o nome do Discord e o nick bastam (recomendo)
   B) Sim
```

## Fora do escopo
- Cadastro de novos vendedores e painel por vendedor (v1 só Neru).
- Selo de verificado e nota do vendedor.
- Cartão de crédito, carrinho com vários itens, cupom de desconto.
- Entrega automática pelo jogo (não há integração com o DDTank).
- Aplicativo, notificação push.
- Perguntas públicas na página do item (decisão 17).

## Custo para manter
**O que precisa rodar:**
- o app (Next.js + Payload; usa 1 a 2 GB de RAM; o build pede 4 a 8 GB);
- Postgres (menos de 5 GB);
- imagens (menos de 5 GB, armazenamento S3 compatível);
- backup diário do banco;
- domínio;
- e-mail transacional (menos de 3 mil por mês);
- a rotina de expiração do Pix (dentro do app);
- dois ambientes: itodev e produção.

| Item | Contabo | AWS (sa-east-1, São Paulo) |
|---|---|---|
| Servidor do app + Postgres | Cloud VPS 4 (4 vCPU, 8 GB, 100 GB SSD): €4,40 (plano de 24 meses) | Lightsail 4 GB: US$ 24 (8 GB: US$ 44, se o build rodar no servidor) |
| Banco gerenciado | incluído no VPS | Lightsail DB 1 GB: US$ 15 |
| Imagens (5 GB) | Object Storage: a partir de €2,49 | S3: cerca de US$ 0,12 |
| Tráfego de saída | grátis ou ilimitado | US$ 0,15/GB (volume não estimado) |
| Backup diário | `pg_dump` próprio, ou Auto Backup (preço não confirmado) | backup do Lightsail DB (preço não confirmado) |
| DNS | registrador externo | Route 53: cerca de US$ 0,50 |
| E-mail | SMTP externo (ex.: Resend, plano grátis) | SES: cerca de US$ 0,30 |
| **Total/mês** | **cerca de €6,89 (≈ R$ 38 a 45)** + backup | **cerca de US$ 40 (≈ R$ 204 a 216)**; US$ 75 com 8 GB e banco de 2 GB |

**Cotação:** não confirmei a de hoje.
- Usei US$ 1 = R$ 5,1 a 5,4 (última cotação achada, de agosto de 2026) e € 1 ≈ US$ 1,08 a 1,15.
- Confira no Banco Central antes de decidir.
- Os preços da AWS em sa-east-1 para Lightsail, S3, SES e RDS **não foram confirmados** na página regional. Confira na calculadora oficial antes de decidir.

**Terceira opção: o Cubeship que já está no ar.**
- A demo da Checkpoint Geek roda nele (IP 5.189.167.204, provavelmente um VPS da Contabo, ❓ a confirmar).
- Colocar a Lojinha no mesmo servidor custa quase nada a mais enquanto couber.
- **Contras:**
  - não tem cron (resolvido com a rotina dentro do app);
  - o servidor fica fora do Brasil;
  - o deploy é manual, cerca de 7 minutos por build.

**Prós e contras para este projeto:**
- **Contabo:**
  - custa de 5 a 6 vezes menos;
  - não tem região no Brasil (as mais próximas ficam nos EUA), então cada página leva cerca de 120 a 150 ms a mais;
  - backup, atualização e segurança ficam por conta do Gabriel.
- **AWS São Paulo:**
  - menor latência para o público, que está todo no Brasil;
  - banco e backup gerenciados, o que tira trabalho do Gabriel;
  - custa de 2 a 6 vezes mais, a saída de dados em São Paulo é cara, e há mais dependência da AWS (lock-in).
- **Risco de ficar fora do ar:** parecido nos dois no volume previsto. O ponto fraco é um servidor único sem backup testado, então o backup diário precisa ter um teste de restauração.

**Recomendação:** itodev e o lançamento no Cubeship/Contabo que já existe, com custo marginal quase zero e lançamento mais rápido. Mudar para a AWS São Paulo quando passar de cerca de 1.000 pedidos por mês ou se a velocidade no Brasil incomodar. O app fica igual nos dois, porque é Docker + Postgres.

**Fontes (acessadas em 2026-12-01):**
- Contabo: https://contabo.com/en/vps/, https://contabo.com/en/object-storage/ e https://contabo.com/en/auto-backup/
- AWS: https://aws.amazon.com/lightsail/pricing/, https://aws.amazon.com/s3/pricing/, https://aws.amazon.com/ses/pricing/ e https://aws.amazon.com/route53/pricing/
- Calculadora oficial para confirmar sa-east-1: https://calculator.aws/

**Quando revisar:**
- ao passar de cerca de 1.000 pedidos por mês;
- quando o build passar a rodar no servidor de produção;
- quando a Café abrir vagas para outros vendedores.
