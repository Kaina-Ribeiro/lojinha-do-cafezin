// Clickable prototype of the panel. Sample data lives in memory: a reload brings it back.
// Address: #<screen> for Neru, #<screen>-dona for the owner.
{
  const IMG = '../imagens/'
  const $ = (s, r = document) => r.querySelector(s)
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
  const brl = (c) => `R$ ${(c / 100).toFixed(2).replace('.', ',')}`
  const num = (c) => (c / 100).toFixed(2).replace('.', ',')
  const price = (c, cls = '') => { const [a, b] = num(c).split(','); return `<span class="pr ${cls}"><span class="cur">R$</span>${a}<span class="ct">,${b}</span></span>` }

  /* ---------- icons: the site's paths ---------- */
  const P = {
    mail: 'M5.5 5.5h13A2.5 2.5 0 0 1 21 8v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16V8a2.5 2.5 0 0 1 2.5-2.5zM4 7.5l8 5.5l8-5.5',
    bag: 'M5 8.5h14l1 11.5H4zM8.5 8.5V7a3.5 3.5 0 0 1 7 0v1.5',
    store: 'M4 10v9.5h16V10M3 8l2-4h14l2 4a3 3 0 0 1-6 0a3 3 0 0 1-6 0a3 3 0 0 1-6 0zM10 19.5v-5h4v5',
    copy: 'M9 9h10v11H9zM15 9V4H5v11h4',
    arrow: 'M9 6l6 6l-6 6', check: 'M5 12.5l4.5 4.5L19 7.5', plus: 'M6 12h12M12 6v12', minus: 'M6 12h12',
    x: 'M6 6l12 12M18 6L6 18', up: 'M6 15l6-6l6 6', down: 'M6 9l6 6l6-6', search: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14zM20 20l-4-4',
    lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3', send: 'M20 4L4 11l6 2.5L12.5 20z', photo: 'M4 6h16v13H4zM4 16l5-5l4 4l3-3l4 4M15.5 9.5h.01',
  }
  const ic = (n, s = 20, w = 1.9) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n]}"/></svg>`
  const brand = '<svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11" fill="#FF8A3D"/><path d="M9 30Q17 6 31 19" fill="none" stroke="#1C1A48" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="0.1 4.6"/><circle cx="9" cy="30" r="3.2" fill="#1C1A48"/><circle cx="31.5" cy="20" r="2.6" fill="#1C1A48"/></svg>'
  const moon = '<svg class="ic-moon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg><svg class="ic-sun" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>'

  /* ---------- sample data (the demo seed's items) ---------- */
  const I = (id, name, cat, q, cents, stock, img, more = {}) => ({ id, name, cat, q, cents, stock, img, on: true, attrs: [], ...more })
  const items = [
    I('cupons', 'Cupons, pacote com 1.000', 'Cupons', 'co', 600, 100, '630ff451ae758035a6babaf997d2c99e.webp', { unit: 'pacote com 1.000' }),
    I('perola4', 'Pérola de Dano nível 4', 'Pérolas', 'ex', 1800, 3, '13a0278ba828b8f483903410c421946b.png', { level: 4, unit: 'unidade', attrs: [['Tipo', 'Pérola'], ['Efeito', 'aumenta o dano']] }),
    I('bugou', 'Pet Bugou Pequeno, 3 estrelas', 'Pets', 'ra', 2000, 1, '38b8ed03681f1d2a8db7bd011c73eded.webp'),
    I('coroa', 'Coroa de Penas (feminino)', 'Figuras', 'ex', 1500, 2, '150cfd6737fcd43908e847bcdda27b25.webp'),
    I('faca', 'Super Faca do Bakufu', 'Armas', 'ep', 3000, 1, '207ef55640c623ec6920d0b0de26ea97.webp'),
    I('pedra5', 'Pedra de fortalecimento nível 5', 'Pedras', 'ra', 250, 100, '4d9a4f2f5a9b047c8026b80e0c886907.webp', { level: 5 }),
    I('anjo', 'Dom de Anjo', 'Evolução', 'ex', 990, 0, '19169ab03cb6644bc53b27f09fa213c2.webp'),
    I('kit', 'Kit Bakufu Feminino Completo', 'Kits', 'ep', 6999, 1, 'd8f8ab2370eb2017bb20a8c7e2426573.webp', { kit: true }),
    I('princesa', 'Princesa Risonha (feminino)', 'Figuras', 'ex', 1500, 2, '3917d7c5b4f9db2cde908a7ba87c1773.webp'),
    I('super3', 'Pérola de Super Dano nível 3', 'Pérolas', 'ep', 1200, 1, '44d542c98ce7644a101ffb9eee56675e.webp', { level: 3 }),
    I('tauren', 'Baú de Cartão Tauren', 'Cartas', 'co', 4, 100, '4cd0879fa40e71bb13fb990ca194b7ca.webp', { unit: 'unidade', on: false }),
  ]
  const byId = (id) => items.find((i) => i.id === id)
  const Q = { co: 'Comum', ra: 'Raro', ex: 'Excelente', ep: 'Épico' }
  const pieces = [['Roupa', 'Roupa Bakufu (feminino)', '50% 78%'], ['Chapéu', 'Chapéu Bakufu (feminino)', '50% 8%'], ['Arma', 'Super Faca do Bakufu', null]]
  const at = (h, m) => h * 60 + m
  const hm = (t) => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
  const NOW = at(14, 10)
  const O = (n, nick, item, qty, what, st, paid, more = {}) => ({ n, nick, item, qty, what, st, paid, buyer: nick, email: 'comprador@lojinha.test', ...more })
  const orders = [
    O(1005, 'TioBeto', 'anjo', 1, '1 unidade', 'noStock', at(13, 41), { email: 'tiobeto@lojinha.test' }),
    O(1006, 'MestreYuri', 'cupons', 5, '5 pacotes', 'paid', at(13, 58), { said: 'Já posso abrir o correio?', saidAt: at(14, 6), fresh: 1 }),
    O(1007, 'Rafa_DD', 'pedra5', 10, '10 unidades', 'paid', at(14, 2)),
    O(1008, 'LuaNova', 'kit', 1, '1 kit, 3 peças', 'paid', at(14, 8)),
    O(1004, 'Rafa_DD', 'perola4', 1, '1 unidade', 'shipped', at(13, 40), { sent: at(13, 47) }),
    O(1003, 'Canhoneira', 'coroa', 1, '1 unidade', 'shipped', at(11, 12), { sent: at(11, 30), said: 'Chegou, obrigada!', fresh: 1 }),
    O(1002, 'Rafa_DD', 'cupons', 5, '5 pacotes', 'delivered', at(10, 2), { day: '12/11/2026' }),
    O(1001, 'Rafa_DD', 'kit', 1, '1 kit, 3 peças', 'delivered', at(16, 20), { day: '28/10/2026' }),
  ]
  const ranking = ['cupons', 'perola4', 'bugou', 'coroa', 'faca', 'pedra5', 'anjo', 'kit']
  const people = [
    { name: 'Café', via: 'Discord', email: 'dona@lojinha.test', role: 'Dona', me: true },
    { name: 'Neru', via: 'Discord', email: 'neru@lojinha.test', role: 'Vendedora' },
    { name: 'Rafa_DD', via: 'Google', email: 'comprador@lojinha.test', role: 'Comprador' },
    { name: 'TioBeto', via: 'Discord', email: 'tiobeto@lojinha.test', role: 'Comprador' },
    { name: 'GoldBarato', via: 'Discord', email: 'goldbarato@lojinha.test', role: 'Comprador', off: true },
  ]
  const store = { min: 500, send: 30, pix: 15, auto: 3, opens: 9, closes: 23 }
  const texts = {
    Termos: { name: 'Termos de compra', v: 1, md: '## Nível do personagem\nOs itens só chegam em personagens **nível 20 ou mais**. O correio do DDTank só libera a partir do nível 20.\n\n## Pagamento\nSó por Pix. O pagamento é aprovado na hora. Por enquanto não aceitamos cartão.\n\n## Nick do personagem\nPor isso pedimos o nick duas vezes. Se perceber o erro, avise no chat antes da entrega.\n\n## Segurança\n- Nunca pedimos senha do jogo.\n- Nunca chamamos você no privado primeiro.' },
    Reembolso: { name: 'Política de reembolso', v: 1, md: '## Quando devolvemos o Pix\nItens consumíveis não têm reembolso depois de entregues.\n\n## Como pedir\nAvise em até 24 h, pelo chat do pedido.' },
    Privacidade: { name: 'Privacidade', v: 1, md: '## O que guardamos\nO seu nome e o e-mail da conta do Discord ou do Google, e o nick do personagem.' },
  }

  /* ---------- state ---------- */
  const st = { owner: false, view: 'pedidos', tab: 'send', open: 1006, ask: null, order: 1007, itab: 'all', text: 'Termos', attrs: null }
  const slot = (it, cls) => `<span class="islot br ${cls} q-${it.q}"><span class="in"><img src="${IMG}${it.img}" alt=""></span></span>`
  const due = (o) => o.paid + store.send
  const left = (o) => { const m = due(o) - NOW; return m >= 0 ? `<span class="w">faltam </span>${m} min` : `atrasado<span class="w"> ${-m} min</span>` }
  const toSend = () => orders.filter((o) => o.st === 'paid').sort((a, b) => a.paid - b.paid)
  const href = (v) => `#${v}${st.owner ? '-dona' : ''}`

  /* ---------- the letter ---------- */
  const wave = '<svg class="pn-wave" viewBox="0 0 74 60" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2 8q9-7 18 0t18 0t18 0t16 0M2 23q9-7 18 0t18 0t18 0t16 0M2 38q9-7 18 0t18 0t18 0t16 0M2 53q9-7 18 0t18 0t18 0t16 0"/></svg>'
  function stamp(o) {
    const C = 2 * Math.PI * 60
    let part = 1, txt
    if (o.st === 'noStock') txt = 'Pago às<strong>' + hm(o.paid) + '</strong>sem estoque'
    else if (o.st === 'paid') { part = Math.max(0, Math.min(1, (due(o) - NOW) / store.send)); txt = `Enviar até<strong>${hm(due(o))}</strong>${left(o)}` }
    else if (o.st === 'cancelled') txt = 'Pedido<strong style="font-size:20px">cancelado</strong>'
    else txt = `Enviado às<strong>${hm(o.sent ?? o.paid + 7)}</strong>${o.day ?? 'hoje'}`
    return `<div class="pn-mark">${wave}<div class="pn-stamp"><svg viewBox="0 0 138 138" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="69" cy="69" r="60" stroke-width="7" opacity=".2"/><circle cx="69" cy="69" r="60" stroke-width="7" stroke-linecap="round" stroke-dasharray="${C * part} ${C}" transform="rotate(-90 69 69)"/></svg><p>${txt}</p></div></div>`
  }
  function foot(o, page) {
    if (o.st === 'paid' && st.ask === o.n)
      return `<p class="pn-ask">Você já mandou ${o.what.replace(/,.*/, '')} para ${esc(o.nick)}?<small>O comprador recebe o aviso no chat. Não dá para voltar atrás.</small></p><div class="pn-acts"><button class="btn btn-cta" data-act="sent" data-n="${o.n}">Sim, já mandei</button><button class="pn-btn2" data-act="ask-no">Ainda não</button></div>`
    const chat = page ? '' : `<a class="pn-btn2" href="${href('pedido')}" data-order="${o.n}">Abrir o chat</a>`
    const said = o.said && !page ? `<p class="pn-said">${esc(o.buyer)} escreveu: <q>${esc(o.said)}</q></p>` : page ? '' : `<p class="pn-said">Pedido ${o.n}, pago às ${hm(o.paid)}</p>`
    if (o.st === 'paid') return `${said}<div class="pn-acts">${chat}<button class="btn btn-cta" data-act="ask" data-n="${o.n}">Marcar como enviado no correio do jogo</button></div>`
    if (o.st === 'noStock') return `<p class="pn-said">O Pix venceu, foi pago depois e o item já tinha acabado. Devolva ${brl(byId(o.item).cents * o.qty)} para ${esc(o.buyer)}.</p><div class="pn-acts">${chat}<button class="pn-btn2 is-bad" data-act="cancel" data-n="${o.n}">Cancelar e reembolsar</button></div>`
    return ''
  }
  function letter(o, page = false, sent = false) {
    const it = byId(o.item)
    const f = sent ? '' : foot(o, page)
    const kit = it.kit ? `<ul class="pn-pieces" aria-label="Peças do kit">${pieces.map(([r, , pos]) => `<li>${pieceSlot(pos)}${r}</li>`).join('')}</ul>` : ''
    return `<article class="pn-letter ${due(o) < NOW && o.st === 'paid' ? 'is-late' : ''} ${o.st === 'noStock' || o.st === 'cancelled' ? 'is-back' : ''} ${sent ? 'is-sent' : ''}" aria-label="Pedido ${o.n}">
      <div class="pn-art">${slot(it, 'pn-slot')}<span class="pn-qty" aria-hidden="true">${o.qty}×</span></div>
      <div class="pn-addr"><p class="pn-to">${o.st === 'noStock' ? 'Não enviar. Comprado por' : 'Para o personagem'}</p>
        <p class="pn-nick"><strong>${esc(o.nick)}</strong>${o.st === 'paid' ? `<button class="pn-copy" data-act="copy" data-t="${esc(o.nick)}">${ic('copy', 18)}<span>Copiar o nick</span></button>` : ''}</p>
        <p class="pn-what">${esc(it.name)} <span>(${o.what})</span></p>${kit}</div>
      ${stamp(sent ? { ...o, st: 'shipped', sent: NOW } : o)}${f ? `<div class="pn-foot">${f}</div>` : ''}</article>`
  }
  const pieceSlot = (pos) => `<span class="islot br q-ep"><span class="in"><img src="${IMG}${pos ? byId('kit').img : byId('faca').img}" alt="" ${pos ? `style="transform:scale(1.9);transform-origin:${pos}"` : ''}></span></span>`

  /* ---------- orders ---------- */
  const state = { paid: 'Para enviar', shipped: 'Enviado no correio do jogo', delivered: 'Entregue', noStock: 'Pago sem estoque', cancelled: 'Cancelado' }
  const fresh = (o) => (o.fresh ? '<span class="pn-new">Mensagem nova</span>' : '')
  function row(o) {
    const it = byId(o.item)
    const when = o.st === 'shipped' ? `<b>${hm(o.sent)}</b>enviado hoje` : `<b>${state[o.st]}</b>${o.day ?? `pago às ${hm(o.paid)}`}`
    return `<li><a class="pn-next" href="${href('pedido')}" data-order="${o.n}">${slot(it, 'pn-s56')}<span><strong>${esc(o.nick)}${fresh(o)}</strong><span class="x">${esc(it.name)} (${o.what})</span></span><span class="pn-when">${when}</span><span class="pn-go">${ic('arrow', 18, 2.2)}</span></a></li>`
  }
  const refund = (o) => `<section class="pn-refund" aria-label="Pix para devolver">${slot(byId(o.item), 'pn-s56')}<div><h2>Devolva ${brl(byId(o.item).cents * o.qty)} para ${esc(o.buyer)}</h2><p>O Pix caiu depois de vencer, e ${esc(byId(o.item).name)} já tinha acabado. <a href="${href('pedido')}" data-order="${o.n}">Ver o pedido ${o.n}</a></p></div><button class="pn-btn2 is-bad" data-act="cancel" data-n="${o.n}">Cancelar e reembolsar</button></section>`
  function Pedidos() {
    const send = toSend(), sent = orders.filter((o) => o.st === 'shipped'), back = st.owner ? orders.filter((o) => o.st === 'noStock') : []
    if (!send.some((o) => o.n === st.open)) st.open = send[0]?.n
    const tabs = [['send', `Para enviar <b>${send.length}</b>`], ['sent', `Enviados <b>${sent.length}</b>`], ['all', 'Todos']]
    let body
    if (st.tab === 'send') {
      const pile = send.map((o) => o.n === st.open ? `<li>${letter(o)}</li>` : `<li><button class="pn-next" data-act="open" data-n="${o.n}" aria-label="Abrir a carta de ${esc(o.nick)}">${slot(byId(o.item), 'pn-s56')}<span><strong>${esc(o.nick)}${fresh(o)}</strong><span class="x">${esc(byId(o.item).name)} (${o.what})</span></span><span class="pn-when"><b>até ${hm(due(o))}</b>${left(o)}</span><span class="pn-go">${ic('down', 18, 2.2)}</span></button></li>`).join('')
      body = back.map(refund).join('') + (send.length ? `<ol class="pn-mail">${pile}</ol>` : '<div class="pn-empty"><strong>Nada para enviar agora.</strong><p>Quando um Pix for aprovado, o pedido aparece aqui com o nick e o item.</p></div>')
        
    } else {
      const list = st.tab === 'sent' ? sent : orders.filter((o) => st.owner || o.st !== 'noStock').sort((a, b) => b.n - a.n)
      body = (st.tab === 'sent' ? `<p class="pn-lead" style="margin:0 0 14px">Falta o comprador confirmar. Depois de ${store.auto} dias o pedido vira entregue sozinho.</p>` : '') + `<div class="pn-list"><ul>${list.map(row).join('')}</ul></div>`
    }
    return `<div class="pn-top"><h1 class="pn-h1">Pedidos</h1>${st.tab === 'all' ? `<div class="pn-search">${ic('search', 18, 2.2)}<input class="pn-in" type="search" placeholder="Nick ou número do pedido" aria-label="Buscar pedido" data-find></div>` : ''}</div>
      <div class="pn-tabs" role="group" aria-label="Mostrar">${tabs.map(([k, l]) => `<button class="pn-tab" data-act="tab" data-k="${k}" aria-pressed="${st.tab === k}">${l}</button>`).join('')}</div>${body}`
  }

  /* ---------- one order ---------- */
  function Pedido() {
    const o = orders.find((x) => x.n === st.order), me = st.owner ? 'Café' : 'Neru'
    const evt = (t, h) => `<p class="pd-evt"><span class="pd-evt-i">${ic('check', 13, 3)}</span><strong>${t}</strong><span class="pd-time">${h}</span></p>`
    const mine = (t, h) => `<div class="pd-msg is-me"><div><p class="pd-bub">${t}</p><p class="pd-meta">${st.owner ? 'Neru' : 'Você'}, ${h}</p></div></div>`
    const them = (t, h) => `<div class="pd-msg is-them"><span class="pd-av pd-av-s" aria-hidden="true">${esc(o.buyer[0])}</span><div><p class="pd-bub">${esc(t)}</p><p class="pd-meta">${esc(o.buyer)}, ${h}</p></div></div>`
    const log = evt(o.st === 'noStock' ? 'Pix recebido, sem estoque' : 'Pix aprovado', hm(o.paid))
      + (o.st === 'noStock' ? '' : them('Oi! É a primeira vez que compro aqui. Chega no correio mesmo?', hm(o.paid + 1)) + mine('Chega sim. Já vou mandar, leva uns minutinhos.', hm(o.paid + 3)))
      + (o.sent || o.st === 'delivered' ? evt('Enviado no correio do jogo', hm(o.sent ?? o.paid + 7)) : '') + (o.said ? them(o.said, hm(o.saidAt ?? o.paid + 22)) : '') + (o.st === 'cancelled' ? evt('Pedido cancelado', hm(NOW)) : '')
    const live = ['paid', 'shipped'].includes(o.st)
    const own = !st.owner ? '' : `<section class="pn-own"><h2>Só a dona vê</h2><dl>
        <div><dt>E-mail do comprador</dt><dd>${esc(o.email)}</dd></div><div><dt>Valor pago</dt><dd>${brl(byId(o.item).cents * o.qty)}</dd></div>
        ${o.st === 'paid' ? `<div><dt>Nick errado?</dt><dd><button class="pn-txt" data-act="nick" data-n="${o.n}">Corrigir o nick</button></dd></div>` : ''}</dl>
        ${live ? `<div class="pn-acts">${o.st === 'shipped' ? `<button class="pn-btn2 is-sm" data-act="delivered" data-n="${o.n}">Marcar como entregue</button>` : ''}<button class="pn-btn2 is-sm is-bad" data-act="cancel" data-n="${o.n}">Cancelar e reembolsar</button></div>` : ''}</section>`
    return `<a class="pn-back" href="${href('pedidos')}">${ic('arrow', 18, 2.2)}Pedidos</a>
      <div class="pn-top"><h1 class="pn-h1">Pedido ${o.n}</h1></div>
      <div class="pn-order"><section class="fl-card pd-chat" aria-label="Chat do pedido"><div class="pd-chat-hd"><span class="pd-av pd-av-l" aria-hidden="true">${esc(o.buyer[0])}</span><span class="pd-who"><strong>${esc(o.buyer)}</strong><span>Comprador</span></span></div>
        <div class="pd-log" tabindex="0"><p class="pd-safe">${ic('lock', 16)}<span><strong>Nunca pedimos senha.</strong> Só o nick do personagem.</span></p><p class="pd-day">${o.day ?? 'Hoje'}</p>${log}</div>
        <form class="pd-form" data-chat><button type="button" class="pd-attach" aria-label="Anexar foto" title="Anexar foto">${ic('photo', 22)}</button><label class="sr-only" for="pd-in">Mensagem</label><input class="pd-in" id="pd-in" placeholder="Escreva para o comprador" autocomplete="off"><button class="pd-send" aria-label="Enviar">${ic('send', 18)}</button></form></section>
      <aside>${letter(o, true)}${own}</aside></div>`.replaceAll('__me', me)
  }

  /* ---------- items ---------- */
  const left0 = (i) => (i.kit ? byId('faca').stock : i.stock)
  function Itens() {
    const f = { all: () => true, out: (i) => i.on && left0(i) === 0, off: (i) => !i.on }
    const n = (k) => items.filter(f[k]).length
    const rows = items.filter(f[st.itab]).map((i) => `<li class="pn-it ${i.on ? '' : 'is-off'}" data-name="${esc(i.name.toLowerCase())}">
      <a class="pn-who" href="${href(i.kit ? 'kit' : 'item')}" data-item="${i.id}">${slot(i, 'pn-s56')}<span><strong>${esc(i.name)}</strong><span class="x">${i.cat}${left0(i) === 0 ? ', <span class="pn-out">esgotado</span>' : ''}${i.on ? '' : '<span class="pn-hid">, escondido da loja</span>'}</span></span></a>
      <span class="pn-money"><input class="pn-in" inputmode="decimal" value="${num(i.cents)}" data-price="${i.id}" aria-label="Preço de ${esc(i.name)}"></span>
      ${i.kit ? `<span class="pn-calc">${left0(i)}<small>pelas peças do kit</small></span>` : `<span class="pn-step"><button data-act="less" data-id="${i.id}" aria-label="Tirar 1 de ${esc(i.name)}">${ic('minus', 16, 2.6)}</button><input inputmode="numeric" value="${i.stock}" data-stock="${i.id}" aria-label="Estoque de ${esc(i.name)}"><button data-act="more" data-id="${i.id}" aria-label="Pôr mais 1 de ${esc(i.name)}">${ic('plus', 16, 2.6)}</button></span>`}
      <button class="pn-sw" role="switch" aria-checked="${i.on}" data-act="on" data-id="${i.id}" aria-label="${esc(i.name)} na loja"><i></i><span>${i.on ? 'Na loja' : 'Escondido'}</span></button>
      <a class="pn-txt ed" href="${href(i.kit ? 'kit' : 'item')}" data-item="${i.id}" aria-label="Editar ${esc(i.name)}">Editar</a></li>`).join('')
    const tabs = [['all', 'Todos'], ['out', 'Esgotados'], ['off', 'Escondidos']]
    return `<div class="pn-top"><div><h1 class="pn-h1">Itens</h1><p class="pn-lead">Mude o preço ou o estoque aqui mesmo. A loja atualiza na hora.</p></div><div class="pn-acts"><a class="pn-btn2" href="${href('kit')}" data-item="kit">Novo kit</a><a class="pd-btn" href="${href('item')}" data-item="novo">Novo item</a></div></div>
      <div class="pn-tabs" style="align-items:center">${tabs.map(([k, l]) => `<button class="pn-tab" data-act="itab" data-k="${k}" aria-pressed="${st.itab === k}">${l} <b>${n(k)}</b></button>`).join('')}<div class="pn-search" style="margin-left:auto">${ic('search', 18, 2.2)}<input class="pn-in" type="search" placeholder="Buscar item" aria-label="Buscar item" data-find></div></div>
      <div class="pn-list pn-items"><div class="pn-cols" aria-hidden="true"><span>Item</span><span>Preço</span><span>Estoque</span><span>Na loja</span><span class="ed"></span></div><ul>${rows}</ul></div>`
  }
  const card = (d) => `<div class="icard vr q-${d.q}"><span class="vr-tile parch"><span class="vr-q"><i></i>${Q[d.q]}</span>${d.level ? `<span class="vr-tag">Nv. ${esc(d.level)}</span>` : ''}${d.img ? slot(d, 's-card') : `<span class="islot br s-card q-${d.q}"><span class="in"></span></span>`}</span><span class="vr-body"><span class="of-cat">${d.cat}</span><strong class="of-name">${esc(d.name || 'Nome do item')}</strong><span class="of-seller"><span class="av">N</span><strong>Neru</strong></span><span class="of-foot"><span class="of-price">${d.old ? `<span class="old">${brl(d.old)}</span>` : ''}${price(d.cents, 'vr-price')}</span><span class="of-side"><span class="stk ${d.stock > 3 ? 'ok' : 'low'}"><i></i>${d.stock > 3 ? 'Em estoque' : d.stock === 0 ? 'Esgotado' : d.stock === 1 ? 'Resta 1' : `Restam ${d.stock}`}</span><span class="of-del">${ic('mail', 15)}Correio do jogo</span></span></span></span></div>`
  const cats = ['Cupons', 'Pérolas', 'Pets', 'Figuras', 'Armas', 'Pedras', 'Evolução', 'Cartas', 'Kits', 'Roupas']
  const quality = (q) => `<fieldset class="pn-f"><legend class="l">Qualidade</legend><div class="pn-qs">${Object.entries(Q).map(([k, l]) => `<label class="pn-q q-${k}"><input type="radio" name="q" value="${k}" ${k === q ? 'checked' : ''}><i></i>${l}</label>`).join('')}</div></fieldset>`
  function Item() {
    const blank = { name: '', cat: 'Pérolas', q: 'co', cents: 0, stock: 1, img: '', level: '', unit: '', attrs: [['Tipo', '']], on: true }
    const i = st.item === 'novo' ? blank : byId(st.item) ?? byId('perola4')
    st.attrs ??= i.attrs.length ? i.attrs.map((a) => [...a]) : [['Tipo', '']]
    return `<a class="pn-back" href="${href('itens')}">${ic('arrow', 18, 2.2)}Itens</a><h1 class="pn-h1">${i.name ? esc(i.name) : 'Novo item'}</h1>
      <div class="pn-edit"><form data-edit>
        <section class="pn-sec"><div class="pn-photo">${i.img ? slot(i, '') : '<span class="islot br q-co"><span class="in"></span></span>'}<div><p>Um print do item no jogo serve. JPEG, PNG ou WebP, até 12 MB.</p><button type="button" class="pn-btn2 is-sm" data-act="demo">${i.img ? 'Trocar a foto' : 'Escolher a foto'}</button></div></div>
          <div class="pn-f"><label for="f-n">Nome do item</label><input class="pn-in" id="f-n" name="name" value="${esc(i.name)}"></div>
          <div class="pn-row"><div class="pn-f"><label for="f-c">Categoria</label><select class="pn-in" id="f-c" name="cat">${cats.filter((c) => c !== 'Kits').map((c) => `<option ${c === i.cat ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
          <div class="pn-f"><label for="f-l">Nível</label><input class="pn-in" id="f-l" name="level" inputmode="numeric" value="${i.level ?? ''}"><small>Deixe vazio se o item não tem nível.</small></div></div>${quality(i.q)}</section>
        <section class="pn-sec"><h2>Preço e estoque</h2><div class="pn-row"><div class="pn-f"><label for="f-p">Preço</label><span class="pn-money"><input class="pn-in" id="f-p" name="cents" inputmode="decimal" value="${num(i.cents)}"></span></div>
          <div class="pn-f"><label for="f-s">Estoque</label><span class="pn-step"><button type="button" data-act="f-less" aria-label="Tirar 1">${ic('minus', 16, 2.6)}</button><input id="f-s" name="stock" inputmode="numeric" value="${i.stock}"><button type="button" data-act="f-more" aria-label="Pôr mais 1">${ic('plus', 16, 2.6)}</button></span></div></div>
          <div class="pn-f"><label for="f-u">Vendido por</label><input class="pn-in" id="f-u" name="unit" value="${esc(i.unit ?? '')}" placeholder="unidade"><small>Por exemplo: unidade, pacote com 1.000.</small></div></section>
        <section class="pn-sec"><h2>Atributos</h2><p>Aparecem na página do item, nesta ordem.</p><div style="display:grid;gap:10px">${st.attrs.map(([a, b], n) => `<div class="pn-attr"><input class="pn-in" value="${esc(a)}" aria-label="Nome do atributo ${n + 1}" data-a="${n}-0"><input class="pn-in" value="${esc(b)}" aria-label="Valor do atributo ${n + 1}" data-a="${n}-1"><button type="button" class="pn-x" data-act="attr-x" data-k="${n}" aria-label="Tirar o atributo ${n + 1}">${ic('x', 18, 2.2)}</button></div>`).join('')}</div><div><button type="button" class="pn-btn2 is-sm" data-act="attr-add">${ic('plus', 16, 2.4)}Adicionar atributo</button></div></section>
        <section class="pn-sec"><button type="button" class="pn-sw" role="switch" aria-checked="${i.on}" data-act="f-on"><i></i>${i.on ? 'Na loja' : 'Escondido'}</button><div class="pn-save"><button class="pd-btn">Salvar item</button><a class="pn-btn2" href="${href('itens')}">Cancelar</a></div></section></form>
      <aside class="pn-prev" aria-label="Como fica na loja"><p>Como fica na loja</p><div data-card>${card(i)}</div></aside></div>`
  }
  function Kit() {
    const k = byId('kit')
    return `<a class="pn-back" href="${href('itens')}">${ic('arrow', 18, 2.2)}Itens</a><h1 class="pn-h1">${esc(k.name)}</h1>
      <div class="pn-edit"><form data-edit="kit"><section class="pn-sec"><h2>Peças do kit</h2><p>Cada peça é um item da loja. Quando o kit vende, o estoque das três baixa junto.</p>
          <div class="pn-kit">${pieces.map(([r, n, pos]) => `<div class="pn-piece">${pieceSlot(pos)}<p><b>${r}</b>${n}<br><small>R$ 30,00, resta 1</small></p><button type="button" class="pn-btn2 is-sm" data-act="demo" aria-label="Trocar: ${r}">Trocar</button></div>`).join('')}</div></section>
        <section class="pn-sec"><h2>Preço do kit</h2><div class="pn-row"><div class="pn-f"><label for="f-p">Preço</label><span class="pn-money"><input class="pn-in" id="f-p" name="cents" inputmode="decimal" value="${num(k.cents)}"></span></div></div>
          <p class="pn-sum"><span>Peças separadas: <b>R$ 90,00</b></span><span>O comprador economiza: <b data-save>R$ 20,01</b></span><span>Dá para montar: <b>1 kit</b></span></p></section>
        <section class="pn-sec"><div class="pn-photo">${slot(k, '')}<div><p>A foto mostra o kit montado. JPEG, PNG ou WebP, até 12 MB.</p><button type="button" class="pn-btn2 is-sm" data-act="demo">Trocar a foto</button></div></div><div class="pn-f"><label for="f-n">Nome do kit</label><input class="pn-in" id="f-n" name="name" value="${esc(k.name)}"></div>${quality('ep')}
          <button type="button" class="pn-sw" role="switch" aria-checked="true" data-act="f-on"><i></i>Na loja</button><div class="pn-save"><button class="pd-btn">Salvar kit</button><a class="pn-btn2" href="${href('itens')}">Cancelar</a></div></section></form>
      <aside class="pn-prev" aria-label="Como fica na loja"><p>Como fica na loja</p><div data-card>${card({ ...k, stock: 1, old: 9000 })}</div></aside></div>`
  }

  /* ---------- store: owner only ---------- */
  const shop = (view, body) => `<div class="pn-store"><nav class="pn-side" aria-label="Loja">${[['loja', 'Dados da loja'], ['textos', 'Textos'], ['ranking', 'Mais vendidos'], ['pessoas', 'Pessoas']].map(([v, l]) => `<a href="${href(v)}" ${v === view ? 'aria-current="page"' : ''}>${l}</a>`).join('')}</nav><div>${body}</div></div>`
  const says = () => `<p><b>Entrega em até ${store.send} minutos, das ${store.opens}h às ${store.closes}h. Fora desse horário, a partir das ${store.opens}h.</b>Na página do item, no checkout e no pedido</p><p><b>Respondemos a partir das ${store.opens}h</b>No chat do pedido, das ${store.closes}h às ${store.opens}h</p>`
  const unit = (k, id, l, u, h = '') => `<div class="pn-f"><label for="${id}">${l}</label><span class="pn-unit"><input class="pn-in" id="${id}" inputmode="numeric" value="${store[k]}" data-store="${k}">${u}</span>${h ? `<small>${h}</small>` : ''}</div>`
  const field = (id, l, v, h = '', ph = '') => `<div class="pn-f"><label for="${id}">${l}</label><input class="pn-in" id="${id}" value="${v}" placeholder="${ph}">${h ? `<small>${h}</small>` : ''}</div>`
  const Loja = () => shop('loja', `<h1 class="pn-h1">Dados da loja</h1><form class="pn-form" data-save-store>
      <section class="pn-sec"><h2>Entrega e atendimento</h2><p>Vale todos os dias. As frases da loja mudam sozinhas.</p>
        <div class="pn-row">${unit('send', 's-1', 'Enviar em até', 'minutos depois do Pix')}<div class="pn-row">${unit('opens', 's-2', 'Abre às', 'h')}${unit('closes', 's-3', 'Fecha às', 'h')}</div></div>
        <div class="pn-says" data-says>${says()}</div></section>
      <section class="pn-sec"><h2>Compra</h2><div class="pn-row"><div class="pn-f"><label for="s-4">Valor mínimo por compra</label><span class="pn-money"><input class="pn-in" id="s-4" inputmode="decimal" value="5,00"></span></div>${unit('pix', 's-5', 'O Pix vence em', 'minutos', 'Depois disso o item volta para o estoque.')}</div>
        ${unit('auto', 's-6', 'Pedido enviado vira entregue sozinho em', 'dias', 'Só se o comprador não confirmar antes.')}</section>
      <section class="pn-sec"><h2>Contato</h2><p>Sem o link, o botão não aparece na loja.</p>${field('s-7', 'WhatsApp', '', '', 'https://wa.me/55…')}${field('s-8', 'Discord', '', '', 'https://discord.gg/…')}</section>
      <section class="pn-sec"><h2>Dados da empresa</h2><p>Ficam no rodapé de todas as páginas.</p>${field('s-9', 'Razão social', 'NOME DO TITULAR DO MEI')}<div class="pn-row">${field('s-10', 'CNPJ', '00.000.000/0001-00')}${field('s-11', 'Cidade', 'Rio de Janeiro')}</div>${field('s-12', 'E-mail', 'contato@lojinha.test')}<div class="pn-save"><button class="pd-btn">Salvar dados da loja</button></div></section></form>`)
  const md = (s) => { const inl = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); return s.split(/\n{2,}/).map((b) => { const L = b.split('\n'); let h = ''; if (L[0].startsWith('## ')) h = `<h3>${inl(L.shift().slice(3))}</h3>`; if (!L.join('').trim()) return h; return h + (L.every((l) => l.startsWith('- ')) ? `<ul>${L.map((l) => `<li>${inl(l.slice(2))}</li>`).join('')}</ul>` : `<p>${L.map(inl).join('<br>')}</p>`) }).join('') }
  function Textos() {
    const t = texts[st.text]
    return shop('textos', `<h1 class="pn-h1">Textos</h1><div class="pn-tabs" style="margin-top:0">${Object.keys(texts).map((k) => `<button class="pn-tab" data-act="text" data-k="${k}" aria-pressed="${k === st.text}">${texts[k].name}</button>`).join('')}</div>
      <div class="pn-write"><div><h2 id="w-t">Texto</h2><div class="pn-tools"><button class="pn-btn2 is-sm" data-act="md" data-k="title">Título</button><button class="pn-btn2 is-sm" data-act="md" data-k="bold">Negrito</button><button class="pn-btn2 is-sm" data-act="md" data-k="list">Lista</button></div><p class="pn-hint" style="margin-bottom:12px">Selecione uma parte do texto e toque num botão. Os sinais ## e ** não aparecem na página.</p><textarea class="pn-in" aria-labelledby="w-t" data-md>${esc(t.md)}</textarea></div><div><h2>Como fica na página</h2><div class="pn-doc" data-doc>${md(t.md)}</div></div></div>
      <div class="pn-save" style="padding-top:20px"><button class="pd-btn" data-act="publish">Publicar a versão ${t.v + 1}</button><p class="pn-hint" style="flex:1 1 280px">No ar: versão ${t.v}, de 3 de dezembro de 2026.${st.text === 'Termos' ? ' Quem estiver no checkout precisa aceitar os termos de novo.' : ''}</p></div>`)
  }
  const Ranking = () => shop('ranking', `<h1 class="pn-h1">Mais vendidos</h1><p class="pn-lead">Itens com venda na semana sobem sozinhos. Esta lista completa os lugares que sobram na página inicial.</p>
      <div class="pn-list pn-rank"><ol>${ranking.map((id, n) => { const i = byId(id); return `<li><span class="pos">${n + 1}º</span>${slot(i, 'pn-s56')}<span class="pn-who"><span><strong>${esc(i.name)}</strong><span class="x">${i.cat}, ${brl(i.cents)}${left0(i) ? '' : ', <span class="pn-out">esgotado</span>'}</span></span></span><span class="pn-mv"><button class="pn-x" data-act="rk-up" data-k="${n}" ${n ? '' : 'disabled'} aria-label="Subir ${esc(i.name)}">${ic('up', 20, 2.2)}</button><button class="pn-x" data-act="rk-down" data-k="${n}" ${n < ranking.length - 1 ? '' : 'disabled'} aria-label="Descer ${esc(i.name)}">${ic('down', 20, 2.2)}</button><button class="pn-x" data-act="rk-x" data-k="${n}" aria-label="Tirar ${esc(i.name)}">${ic('x', 18, 2.2)}</button></span></li>` }).join('')}</ol></div>
      ${ranking.length < 8 ? `<div class="pn-add"><select class="pn-in" aria-label="Item para adicionar" data-rk>${items.filter((i) => i.on && !ranking.includes(i.id)).map((i) => `<option value="${i.id}">${esc(i.name)}</option>`).join('')}</select><button class="pn-btn2" data-act="rk-add">Adicionar no ${ranking.length + 1}º lugar</button></div>` : '<p class="pn-hint" style="margin-top:14px">A lista está cheia, com 8 itens. Tire um para pôr outro.</p>'}`)
  const Pessoas = () => shop('pessoas', `<div class="pn-top" style="margin-bottom:26px"><h1 class="pn-h1" style="margin:0">Pessoas</h1><div class="pn-search">${ic('search', 18, 2.2)}<input class="pn-in" type="search" placeholder="Nome ou e-mail" aria-label="Buscar pessoa" data-find></div></div>
      <div class="pn-list pn-ppl"><ul>${people.map((p, n) => `<li class="${p.off ? 'is-off' : ''}" data-name="${esc((p.name + p.email).toLowerCase())}"><span class="pd-av" aria-hidden="true">${esc(p.name[0])}</span><span class="pn-who"><span><strong>${esc(p.name)}${p.me ? ' (você)' : ''}</strong><span class="x">${esc(p.email)}, pelo ${p.via}</span></span></span>${p.off ? '<span class="pn-out">Conta desativada</span>' : `<select class="pn-in" data-role="${n}" aria-label="Papel de ${esc(p.name)}" ${p.me ? 'disabled' : ''}>${['Comprador', 'Vendedora', 'Dona'].map((r) => `<option ${r === p.role ? 'selected' : ''}>${r}</option>`).join('')}</select>`}${p.me ? '<span></span>' : `<button class="pn-btn2 is-sm ${p.off ? '' : 'is-bad'}" data-act="off" data-k="${n}">${p.off ? 'Reativar' : 'Desativar'}</button>`}</li>`).join('')}</ul></div>`)

  /* ---------- page ---------- */
  const views = { pedidos: Pedidos, pedido: Pedido, itens: Itens, item: Item, kit: Kit, loja: Loja, textos: Textos, ranking: Ranking, pessoas: Pessoas }
  const ownerOnly = ['loja', 'textos', 'ranking', 'pessoas']
  function nav(bar) {
    const n = toSend().length, root = ownerOnly.includes(st.view) ? 'loja' : st.view === 'pedido' ? 'pedidos' : ['item', 'kit'].includes(st.view) ? 'itens' : st.view
    return [['pedidos', 'Pedidos', 'mail'], ['itens', 'Itens', 'bag'], ...(st.owner ? [['loja', 'Loja', 'store']] : [])].map(([v, l, i]) => `<a href="${href(v)}" ${root === v ? 'aria-current="page"' : ''}>${bar ? ic(i, 24) : ''}${l}${v === 'pedidos' && n ? `<span class="pn-n">${n}<span class="sr-only"> para enviar</span></span>` : ''}</a>`).join('')
  }
  function render() {
    const me = st.owner ? 'Café' : 'Neru'
    $('#proto').innerHTML = `<div class="proto"><span>Protótipo com dados de exemplo. Ver como:</span><button data-act="role" data-k="" aria-pressed="${!st.owner}">Neru, a vendedora</button><button data-act="role" data-k="1" aria-pressed="${st.owner}">Café, a dona</button></div>`
    $('#app').innerHTML = `<header class="it-hd pn-hd"><div class="it-hd-in"><a class="it-brand" href="${href('pedidos')}" aria-label="Painel da Lojinha do Cafezin">${brand}<span>Painel</span></a><nav class="pn-nav" aria-label="Painel">${nav()}</nav><span class="it-sp"></span><button class="btn btn-theme it-thm" data-act="theme" aria-label="Trocar o tema">${moon}</button><a class="lnk it-hd-wide" href="${href(st.view)}" data-act="demo">Ver a loja</a><div class="fl-acc-box"><button class="fl-acc" data-act="acc" aria-expanded="false" aria-label="Sua conta: ${me}"><span class="fl-acc-av" aria-hidden="true">${me[0]}</span><span class="fl-acc-n">${me}</span></button><div class="fl-acc-drop" hidden><a href="#" data-act="demo">Ver a loja</a><button class="fl-out" data-act="demo">Sair</button></div></div></div></header><main class="pn-main">${views[st.view]()}</main><nav class="pn-bar" aria-label="Painel">${nav(true)}</nav>`
  }
  function route() {
    const [, v, d] = location.hash.match(/^#([a-z]+)(-dona)?$/) ?? []
    st.owner = !!d
    st.view = views[v] ? v : 'pedidos'
    if (ownerOnly.includes(st.view)) st.owner = true
    st.ask = null; st.attrs = null
    render(); scrollTo(0, 0)
    document.title = `${$('.pn-h1').textContent} | Painel da Lojinha`
  }
  let tt
  function toast(msg, undo) {
    const t = $('#toast')
    t.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button>Desfazer</button>' : ''}`
    if (undo) $('button', t).onclick = () => { undo(); t.classList.remove('on'); render() }
    t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 6000)
  }
  function dialog(html, onOk) {
    const d = $('#dlg'); d.innerHTML = html
    d.querySelectorAll('[data-no]').forEach((b) => (b.onclick = () => d.close()))
    const box = $('input[type=checkbox]', d), ok = $('[data-ok]', d)
    if (box) { ok.disabled = true; box.onchange = () => (ok.disabled = !box.checked) }
    ok.onclick = () => { const v = $('input.pn-in', d)?.value; d.close(); onOk(v) }
    d.showModal()
  }
  const cents = (v) => Math.round(parseFloat(String(v).replace(/\./g, '').replace(',', '.')) * 100)
  const setStock = (i, v) => { const was = i.stock; i.stock = Math.max(0, v || 0); if (i.stock === was) return; toast(`${i.name}: estoque ${was} para ${i.stock}.`, () => (i.stock = was)) }
  const formCard = () => { const f = $('[data-edit]'), kit = f.dataset.edit === 'kit', i = kit ? byId('kit') : byId(st.item) ?? (st.item === 'novo' ? { img: '' } : byId('perola4')), g = new FormData(f), c = cents(g.get('cents')) || 0; $('[data-card]').innerHTML = card({ ...i, name: g.get('name'), cat: g.get('cat') ?? 'Kits', q: g.get('q'), level: g.get('level'), cents: c, stock: kit ? 1 : +g.get('stock') || 0, old: kit ? 9000 : 0 }); if (kit) $('[data-save]').textContent = brl(Math.max(0, 9000 - c)) }

  const act = {
    role: (d) => { const v = d.k || !ownerOnly.includes(st.view) ? st.view : 'pedidos'; location.hash = `${v}${d.k ? '-dona' : ''}` },
    theme: () => { const r = document.documentElement; r.dataset.theme = r.dataset.theme === 'dark' ? 'light' : 'dark' },
    acc: (d, e, b) => { const on = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', on); b.nextElementSibling.hidden = !on },
    demo: (d, e) => { e.preventDefault(); toast('Fora do protótipo.') },
    tab: (d) => { st.tab = d.k; st.ask = null; render() },
    itab: (d) => { st.itab = d.k; render() },
    open: (d) => { st.open = +d.n; st.ask = null; render(); $('.pn-copy')?.focus({ preventScroll: true }) },
    ask: (d) => { st.ask = +d.n; render(); $('[data-act=sent]').focus({ preventScroll: true }) },
    'ask-no': () => { st.ask = null; render() },
    copy: async (d, e, b) => { try { await navigator.clipboard.writeText(d.t) } catch { /* the viewer may refuse it */ } b.innerHTML = `${ic('check', 18, 2.6)}<span>Nick copiado</span>`; setTimeout(() => b.isConnected && (b.innerHTML = `${ic('copy', 18)}<span>Copiar o nick</span>`), 2000) },
    sent: (d, e, b) => {
      const o = orders.find((x) => x.n === +d.n), page = st.view === 'pedido', el = b.closest('.pn-letter'); st.ask = null
      const done = () => { o.st = 'shipped'; o.sent = NOW; render(); toast(`Pedido ${o.n} enviado para ${o.nick}.`) }
      if (page) return done()
      el.outerHTML = letter(o, false, true); setTimeout(done, matchMedia('(prefers-reduced-motion: reduce)').matches ? 700 : 1450)
    },
    cancel: (d) => {
      const o = orders.find((x) => x.n === +d.n), v = brl(byId(o.item).cents * o.qty)
      dialog(`<h2>Cancelar o pedido ${o.n} e devolver ${v}?</h2><ul><li>${esc(o.buyer)} vê o aviso no chat.</li>${o.st === 'paid' ? '<li>O item volta para o estoque.</li>' : ''}<li>O pedido cancelado não volta a ficar ativo.</li></ul><label class="co-check"><input type="checkbox"><span class="co-box">${ic('check', 17, 3)}</span><span class="co-ct"><strong>Já devolvi ${v} pelo Mercado Pago</strong></span></label><div class="pn-acts"><button class="pn-bad" data-ok>Cancelar o pedido</button><button class="pn-btn2" data-no>Deixar como está</button></div>`, () => { if (o.st === 'paid') byId(o.item).stock += o.qty; o.st = 'cancelled'; render(); toast(`Pedido ${o.n} cancelado.`) })
    },
    nick: (d) => { const o = orders.find((x) => x.n === +d.n); dialog(`<h2>Corrigir o nick do pedido ${o.n}</h2><p>Só antes de enviar. Copie do jeito que o comprador escreveu no chat.</p><div class="pn-f" style="margin-bottom:20px"><label for="nk">Nick do personagem</label><input class="pn-in" id="nk" value="${esc(o.nick)}"></div><div class="pn-acts"><button class="pd-btn" data-ok>Salvar o nick</button><button class="pn-btn2" data-no>Cancelar</button></div>`, (v) => { if (v?.trim()) { o.nick = v.trim(); render(); toast(`Nick do pedido ${o.n} salvo.`) } }) },
    delivered: (d) => { const o = orders.find((x) => x.n === +d.n); dialog(`<h2>Marcar o pedido ${o.n} como entregue?</h2><p>Normalmente é o comprador que confirma. Use quando ele avisou por outro lugar que recebeu.</p><div class="pn-acts"><button class="pd-btn" data-ok>Marcar como entregue</button><button class="pn-btn2" data-no>Cancelar</button></div>`, () => { o.st = 'delivered'; render(); toast(`Pedido ${o.n} entregue.`) }) },
    less: (d) => { const i = byId(d.id); setStock(i, i.stock - 1); render() }, more: (d) => { const i = byId(d.id); setStock(i, i.stock + 1); render() },
    on: (d) => { const i = byId(d.id); i.on = !i.on; render(); toast(i.on ? `${i.name} voltou para a loja.` : `${i.name} saiu da loja.`, () => (i.on = !i.on)) },
    'f-less': () => { const f = $('#f-s'); f.value = Math.max(0, +f.value - 1); formCard() }, 'f-more': () => { const f = $('#f-s'); f.value = +f.value + 1; formCard() },
    'f-on': (d, e, b) => { const on = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', on); b.lastChild.textContent = on ? 'Na loja' : 'Escondido' },
    'attr-add': () => { const w = $('.pn-attr')?.parentNode; st.attrs.push(['', '']); render(); w && $(`[data-a="${st.attrs.length - 1}-0"]`).focus() }, 'attr-x': (d) => { st.attrs.splice(+d.k, 1); render() },
    text: (d) => { st.text = d.k; render() },
    md: (d) => { const t = $('[data-md]'), s = t.value.slice(t.selectionStart, t.selectionEnd); t.setRangeText({ title: `\n\n## ${s || 'Título'}\n`, bold: `**${s || 'texto'}**`, list: `\n- ${s || 'item'}` }[d.k]); t.focus(); t.dispatchEvent(new Event('input', { bubbles: true })) },
    publish: () => { const t = texts[st.text]; t.v++; render(); toast(`${t.name}: versão ${t.v} publicada.`) },
    'rk-up': (d) => { const k = +d.k; ranking.splice(k - 1, 0, ranking.splice(k, 1)[0]); render() }, 'rk-down': (d) => { const k = +d.k; ranking.splice(k + 1, 0, ranking.splice(k, 1)[0]); render() },
    'rk-x': (d) => { const k = +d.k, [id] = ranking.splice(k, 1); render(); toast(`${byId(id).name} saiu da lista.`, () => ranking.splice(k, 0, id)) }, 'rk-add': () => { ranking.push($('[data-rk]').value); render() },
    off: (d) => { const p = people[+d.k]; if (p.off) { p.off = false; render(); return toast(`Conta de ${p.name} reativada.`) } dialog(`<h2>Desativar a conta de ${esc(p.name)}?</h2><p>A pessoa sai da loja e não consegue entrar de novo. Os pedidos e as conversas continuam guardados.</p><div class="pn-acts"><button class="pn-bad" data-ok>Desativar a conta</button><button class="pn-btn2" data-no>Cancelar</button></div>`, () => { p.off = true; render(); toast(`Conta de ${p.name} desativada.`) }) },
  }
  document.addEventListener('click', (e) => {
    const l = e.target.closest('[data-order],[data-item]')
    if (l?.dataset.order) { st.order = +l.dataset.order; const o = orders.find((x) => x.n === st.order); o.fresh = 0 }
    if (l?.dataset.item) st.item = l.dataset.item
    const b = e.target.closest('[data-act]')
    if (b && !b.disabled) act[b.dataset.act](b.dataset, e, b)
  })
  document.addEventListener('input', (e) => {
    const t = e.target, d = t.dataset
    if ('find' in d) { const q = t.value.toLowerCase(); document.querySelectorAll('.pn-list li').forEach((li) => (li.hidden = !(li.dataset.name ?? li.textContent.toLowerCase()).includes(q))); document.querySelectorAll('.pn-list li[hidden]').forEach((li) => (li.style.display = 'none')); document.querySelectorAll('.pn-list li:not([hidden])').forEach((li) => (li.style.display = '')) }
    if (d.a) { const [n, k] = d.a.split('-'); st.attrs[n][k] = t.value }
    if ('md' in d) { texts[st.text].md = t.value; $('[data-doc]').innerHTML = md(t.value) }
    if (d.store) { store[d.store] = +t.value || 0; const s = $('[data-says]'); if (s) s.innerHTML = says() }
    if (t.closest('[data-edit]') && t.name) formCard()
  })
  document.addEventListener('change', (e) => {
    const t = e.target, d = t.dataset
    if (d.price) { const i = byId(d.price), was = i.cents, c = cents(t.value); if (!(c > 0)) { t.value = num(was); return toast('Escreva um preço, como 6,00.') } i.cents = c; t.value = num(c); if (c !== was) toast(`${i.name}: ${brl(was)} para ${brl(c)}.`, () => (i.cents = was)) }
    if (d.stock) { setStock(byId(d.stock), +t.value); render() }
    if (d.role) { const p = people[+d.role], was = p.role; p.role = t.value; toast(`${p.name} agora é ${p.role}.`, () => (p.role = was)) }
  })
  document.addEventListener('submit', (e) => {
    e.preventDefault()
    if (e.target.matches('[data-chat]')) { const f = $('#pd-in'); if (!f.value.trim()) return; $('.pd-log').insertAdjacentHTML('beforeend', `<div class="pd-msg is-me"><div><p class="pd-bub">${esc(f.value)}</p><p class="pd-meta">Você, ${hm(NOW)}</p></div></div>`); f.value = ''; $('.pd-log').scrollTop = 1e6; return }
    toast(e.target.matches('[data-save-store]') ? 'Dados da loja salvos.' : e.target.dataset.edit === 'kit' ? 'Kit salvo.' : 'Item salvo.')
  })
  addEventListener('hashchange', route)
  route()
}
