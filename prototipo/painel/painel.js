// Clickable prototype of the panel. Sample data lives in memory: a reload brings it back.
// Address: #<screen> for Neru, #<screen>-dona for the owner.
{
  const IMG = '../imagens/'
  const $ = (s, r = document) => r.querySelector(s)
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
  // formatBRL(), brlInput() and parseBRL() of src/lib/money.ts
  const num = (c) => (c / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  const brl = (c) => `R$\u00a0${num(c)}`
  const many = (n) => n.toLocaleString('pt-BR')
  const price = (c, cls = '') => { const [a, b] = num(c).split(','); return `<span class="pr ${cls}"><span class="cur">R$</span>${a}<span class="ct">,${b}</span></span>` }

  /* ---------- icons: the site's paths ---------- */
  const P = {
    mail: 'M5.5 5.5h13A2.5 2.5 0 0 1 21 8v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16V8a2.5 2.5 0 0 1 2.5-2.5zM4 7.5l8 5.5l8-5.5',
    bag: 'M5 8.5h14l1 11.5H4zM8.5 8.5V7a3.5 3.5 0 0 1 7 0v1.5',
    store: 'M4 10v9.5h16V10M3 8l2-4h14l2 4a3 3 0 0 1-6 0a3 3 0 0 1-6 0a3 3 0 0 1-6 0zM10 19.5v-5h4v5',
    copy: 'M9 9h10v11H9zM15 9V4H5v11h4',
    arrow: 'M9 6l6 6l-6 6', check: 'M5 12.5l4.5 4.5L19 7.5', plus: 'M6 12h12M12 6v12', minus: 'M6 12h12',
    x: 'M6 6l12 12M18 6L6 18', up: 'M6 15l6-6l6 6', down: 'M6 9l6 6l6-6', search: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14zM20 20l-4-4',
    lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3', send: 'M20 4L4 11l6 2.5L12.5 20z', pen: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',
    eye: 'M2.5 12s3.5 6.5 9.5 6.5s9.5-6.5 9.5-6.5s-3.5-6.5-9.5-6.5S2.5 12 2.5 12zM12 9.2a2.8 2.8 0 1 0 0 5.6a2.8 2.8 0 1 0 0-5.6z',
    off: 'M4 4l16 16M9.9 5.8A9 9 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.8 3.6M6.4 7.4A16.5 16.5 0 0 0 2.5 12s3.5 6.5 9.5 6.5a9 9 0 0 0 4-.9M10 10a3 3 0 0 0 4 4',
    photo: 'M4 6h16v13H4zM4 16l5-5l4 4l3-3l4 4M15.5 9.5h.01',
  }
  const ic = (n, s = 20, w = 1.9) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n]}"/></svg>`
  const brand = '<svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11" fill="#FF8A3D"/><path d="M9 30Q17 6 31 19" fill="none" stroke="#1C1A48" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="0.1 4.6"/><circle cx="9" cy="30" r="3.2" fill="#1C1A48"/><circle cx="31.5" cy="20" r="2.6" fill="#1C1A48"/></svg>'
  const moon = '<svg class="ic-moon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg><svg class="ic-sun" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>'

  /* ---------- sample data (the demo seed's items) ---------- */
  const I = (id, name, cat, q, cents, stock, img, more = {}) => ({ id, name, cat, q, cents, stock, img, on: true, attrs: [], ...more })
  const items = [
    I('cupons', 'Cupons, pacote com 1.000', 'Cupons', 'co', 600, 100, '630ff451ae758035a6babaf997d2c99e.webp', { unit: 'pacote com 1.000', attrs: [['Tipo', 'Moeda do jogo'], ['Quantidade', '1.000']] }),
    I('perola4', 'Pérola de Dano nível 4', 'Pérolas', 'ex', 1800, 3, '13a0278ba828b8f483903410c421946b.png', { level: 4, unit: 'unidade', attrs: [['Tipo', 'Pérola'], ['Efeito', 'aumenta o dano']] }),
    I('bugou', 'Pet Bugou Pequeno, 3 estrelas', 'Pets', 'ra', 2000, 1, '38b8ed03681f1d2a8db7bd011c73eded.webp', { attrs: [['Tipo', 'Pet'], ['Estrelas', '3'], ['HP', '2.708']] }),
    I('coroa', 'Coroa de Penas (feminino)', 'Figuras', 'ex', 1500, 2, '150cfd6737fcd43908e847bcdda27b25.webp', { attrs: [['Tipo', 'Figura (chapéu)'], ['Ataque', '5'], ['Defesa', '5'], ['Agilidade', '5'], ['Sorte', '5']] }),
    I('faca', 'Super Faca do Bakufu', 'Armas', 'ep', 3000, 1, '207ef55640c623ec6920d0b0de26ea97.webp', { attrs: [['Tipo', 'Arma'], ['Dano', '1.181']] }),
    I('pedra5', 'Pedra de fortalecimento nível 5', 'Pedras', 'ra', 250, 100, '4d9a4f2f5a9b047c8026b80e0c886907.webp', { level: 5, attrs: [['Tipo', 'Pedra'], ['Uso', 'fortalecer equipamento']] }),
    I('anjo', 'Dom de Anjo', 'Evolução', 'ex', 990, 0, '19169ab03cb6644bc53b27f09fa213c2.webp', { attrs: [['Tipo', 'Evolução'], ['Uso', 'evoluir equipamento']] }),
    I('kit', 'Kit Bakufu Feminino Completo', 'Kits', 'ep', 6999, 1, 'd8f8ab2370eb2017bb20a8c7e2426573.webp', { kit: true }),
    I('princesa', 'Princesa Risonha (feminino)', 'Figuras', 'ex', 1500, 2, '3917d7c5b4f9db2cde908a7ba87c1773.webp', { attrs: [['Tipo', 'Figura'], ['Para', 'personagem feminino']] }),
    I('super3', 'Pérola de Super Dano nível 3', 'Pérolas', 'ep', 1200, 1, '44d542c98ce7644a101ffb9eee56675e.webp', { level: 3, attrs: [['Tipo', 'Pérola'], ['Efeito', 'aumenta o dano']] }),
    I('tauren', 'Baú de Cartão Tauren', 'Cartas', 'co', 4, 100, '4cd0879fa40e71bb13fb990ca194b7ca.webp', { unit: 'unidade', on: false, attrs: [['Tipo', 'Baú de cartão']] }),
  ]
  const byId = (id) => items.find((i) => i.id === id)
  const Q = { co: 'Comum', ra: 'Raro', ex: 'Excelente', ep: 'Épico' }
  const pieces = [['Roupa', 'Roupa Bakufu (feminino)', '50% 78%'], ['Chapéu', 'Chapéu Bakufu (feminino)', '50% 8%'], ['Arma', 'Super Faca do Bakufu', null]]
  const at = (h, m) => h * 60 + m
  const hm = (t) => `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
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
  const firm = { whats: '', discord: '', name: 'NOME DO TITULAR DO MEI', cnpj: '00.000.000/0001-00', city: 'Rio de Janeiro', email: 'contato@lojinha.test' }
  for (const t of Object.values(texts)) t.live = t.md
  const st = { owner: false, view: 'pedidos', tab: 'send', open: 1006, ask: null, order: 1007, itab: 'all', bag: [], sel: '', sheet: false, find: '', text: 'Termos', attrs: null, people: 50 }
  const slot = (it, cls) => `<span class="islot br ${cls} q-${it.q}"><span class="in"><img src="${IMG}${it.img}" alt=""></span></span>`
  // only the minutes in which the store is open count: paid at 22:50, send until 09:20
  const due = (o) => {
    const opens = store.opens * 60, closes = store.closes * 60, from = Math.max(o.paid, opens)
    return from + store.send <= closes ? from + store.send : 24 * 60 + opens + store.send - Math.max(0, closes - from)
  }
  const span = (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60 || ''}`.trim())
  const left = (o) => { const m = due(o) - NOW; return m >= 0 ? `<span class="w">faltam </span>${span(m)}` : `atrasado<span class="w"> ${span(-m)}</span>` }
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
    if (o.st === 'noStock') return `<p class="pn-said">O Pix venceu, foi pago depois e o item já tinha acabado. Devolva ${brl(byId(o.item).cents * o.qty)} para ${esc(o.buyer)}.</p><div class="pn-acts">${chat}<button class="pn-btn2 is-bad" data-act="cancel" data-n="${o.n}">Cancelar e devolver o Pix</button></div>`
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
  const refund = (o) => `<section class="pn-refund" aria-label="Pix para devolver">${slot(byId(o.item), 'pn-s56')}<div><h2>Devolva ${brl(byId(o.item).cents * o.qty)} para ${esc(o.buyer)}</h2><p>O Pix caiu depois de vencer, e ${esc(byId(o.item).name)} já tinha acabado. <a href="${href('pedido')}" data-order="${o.n}">Ver o pedido ${o.n}</a></p></div><button class="pn-btn2 is-bad" data-act="cancel" data-n="${o.n}">Cancelar e devolver o Pix</button></section>`
  function Pedidos() {
    const send = toSend(), sent = orders.filter((o) => o.st === 'shipped'), back = st.owner ? orders.filter((o) => o.st === 'noStock') : []
    if (!send.some((o) => o.n === st.open)) st.open = send[0]?.n
    const tabs = [['send', `Para enviar <b>${send.length}</b>`], ['sent', `Enviados <b>${sent.length}</b>`], ['all', 'Todos']]
    let body
    if (st.tab === 'send') {
      const pile = send.map((o) => o.n === st.open ? `<li>${letter(o)}</li>` : `<li><button class="pn-next" data-act="open" data-n="${o.n}">${slot(byId(o.item), 'pn-s56')}<span><strong>${esc(o.nick)}${fresh(o)}</strong><span class="x">${esc(byId(o.item).name)} (${o.what})</span></span><span class="pn-when"><b>até ${hm(due(o))}</b>${left(o)}</span><span class="pn-go">${ic('down', 18, 2.2)}</span></button></li>`).join('')
      body = back.map(refund).join('') + (send.length ? `<ol class="pn-mail">${pile}</ol>` : '<div class="pn-empty"><strong>Nada para enviar agora.</strong><p>Quando um Pix for aprovado, o pedido aparece aqui com o nick e o item.</p></div>')
        
    } else {
      const list = st.tab === 'sent' ? sent : orders.filter((o) => st.owner || o.st !== 'noStock').sort((a, b) => b.n - a.n)
      body = (st.tab === 'sent' ? `<p class="pn-lead" style="margin:0 0 14px">Falta o comprador confirmar. Depois de ${store.auto} dias o pedido vira entregue sozinho.</p>` : '') + `<div class="pn-list"><ul>${list.map(row).join('')}</ul></div>`
    }
    // the search comes after the tabs: none of them moves from under the finger
    return `<h1 class="pn-h1">Pedidos</h1><div class="pn-filter"><div class="pn-tabs" role="group" aria-label="Mostrar">${tabs.map(([k, l]) => `<button class="pn-tab" data-act="tab" data-k="${k}" aria-pressed="${st.tab === k}">${l}</button>`).join('')}</div>${st.tab === 'all' ? `<div class="pn-search">${ic('search', 18, 2.2)}<input class="pn-in" type="search" placeholder="Nick ou número do pedido" aria-label="Buscar pedido" data-find></div>` : ''}</div>${body}`
  }

  /* ---------- one order ---------- */
  function Pedido() {
    const o = orders.find((x) => x.n === st.order), me = st.owner ? 'Café' : 'Neru'
    const evt = (t, h) => `<p class="pd-evt"><span class="pd-evt-i">${ic('check', 13, 3)}</span><strong>${t}</strong><span class="pd-time">${h}</span></p>`
    const mine = (t, h) => `<div class="pd-msg is-me"><div><p class="pd-bub">${t}</p><p class="pd-meta">${st.owner ? 'Neru' : 'Você'}, ${h}</p></div></div>`
    const them = (t, h) => `<div class="pd-msg is-them"><span class="pd-av pd-av-s" aria-hidden="true">${esc(o.buyer[0])}</span><div><p class="pd-bub">${esc(t)}</p><p class="pd-meta">${esc(o.buyer)}, ${h}</p></div></div>`
    const log = evt(o.st === 'noStock' ? 'Pix recebido, sem estoque' : 'Pix aprovado', hm(o.paid))
      + (o.st === 'noStock' ? '' : them('Oi! É a primeira vez que compro aqui. Chega no correio mesmo?', hm(o.paid + 1)) + mine('Chega sim. Já vou mandar, leva uns minutinhos.', hm(o.paid + 3)))
      + (o.fixed ? evt(esc(o.fixed), hm(NOW)) : '') + (o.sent || o.st === 'delivered' ? evt('Enviado no correio do jogo', hm(o.sent ?? o.paid + 7)) : '') + (o.said ? them(o.said, hm(o.saidAt ?? o.paid + 22)) : '') + (o.st === 'cancelled' ? evt('Pedido cancelado', hm(NOW)) : '')
    const live = ['paid', 'shipped'].includes(o.st)
    const own = !st.owner ? '' : `<section class="pn-own"><h2>Só a dona vê</h2><dl>
        <div><dt>E-mail do comprador</dt><dd>${esc(o.email)}</dd></div><div><dt>Valor pago</dt><dd>${brl(byId(o.item).cents * o.qty)}</dd></div>
        ${o.st === 'paid' ? `<div><dt>Nick errado?</dt><dd><button class="pn-txt" data-act="nick" data-n="${o.n}">Corrigir o nick</button></dd></div>` : ''}</dl>
        ${live ? `<div class="pn-acts">${o.st === 'shipped' ? `<button class="pn-btn2 is-sm" data-act="delivered" data-n="${o.n}">Marcar como entregue</button>` : ''}<button class="pn-btn2 is-sm is-bad" data-act="cancel" data-n="${o.n}">Cancelar e devolver o Pix</button></div>` : ''}</section>`
    return `<a class="pn-back" href="${href('pedidos')}">${back}Pedidos</a>
      <div class="pn-top"><h1 class="pn-h1">Pedido ${o.n}</h1></div>
      <div class="pn-order"><section class="fl-card pd-chat" aria-label="Chat do pedido"><div class="pd-chat-hd"><span class="pd-av pd-av-l" aria-hidden="true">${esc(o.buyer[0])}</span><span class="pd-who"><strong>${esc(o.buyer)}</strong><span>Comprador</span></span></div>
        <div class="pd-log" tabindex="0"><p class="pd-safe">${ic('lock', 16)}<span><strong>Nunca pedimos senha.</strong> Só o nick do personagem.</span></p><p class="pd-day">${o.day ?? 'Hoje'}</p>${log}</div>
        <form class="pd-form" data-chat><button type="button" class="pd-attach" aria-label="Anexar foto" title="Anexar foto">${ic('photo', 22)}</button><label class="sr-only" for="pd-in">Mensagem</label><input class="pd-in" id="pd-in" placeholder="Escreva para o comprador" autocomplete="off"><button class="pd-send" aria-label="Enviar">${ic('send', 18)}</button></form></section>
      <aside>${letter(o, true)}${own}</aside></div>`.replaceAll('__me', me)
  }

  /* ---------- items: the bag of the game ---------- */
  const left0 = (i) => (i.kit ? Math.min(1, byId('faca').stock) : i.stock)
  const LOW = 5 // LOW_STOCK_MAX of the store: from here down it writes "Restam 5"
  const gem = (q) => `<span class="pn-gem q-${q}"><i></i>${Q[q]}</span>`
  const frame = '<span class="k-fr k-band"></span><span class="k-fr k-eo"></span><span class="k-fr k-ei"></span>' + ['left:9px;top:9px', 'right:9px;top:9px', 'left:9px;bottom:9px', 'right:9px;bottom:9px'].map((p) => `<span class="k-fr k-rv" style="${p}"></span>`).join('')
  const money = (c, at) => `<label class="pn-num"><span>R$</span><input inputmode="decimal" autocomplete="off" value="${num(c)}" size="4" ${at}></label>`
  const step = (v, name, less, more, at) => `<span class="pn-step"><button type="button" ${less} aria-label="Tirar 1 do estoque${name}" ${v ? '' : 'disabled'}>${ic('minus', 16, 2.6)}</button><input inputmode="numeric" autocomplete="off" value="${v}" size="2" ${at}><button type="button" ${more} aria-label="Pôr mais 1 no estoque${name}">${ic('plus', 16, 2.6)}</button></span>`
  const phone = () => matchMedia('(max-width: 899px)').matches
  const inBag = { all: () => true, low: (i) => i.on && left0(i) <= LOW, off: (i) => !i.on }
  const norm = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  // What ran out comes first, then what is about to; hidden items close the list. The order is taken when
  // the screen opens, so an item never jumps while its stock is being changed.
  const sortBag = () => { const k = (i) => (i.on ? left0(i) : 1e9); st.bag = [...items].sort((a, b) => k(a) - k(b)).map((i) => i.id) }
  const bagList = () => st.bag.map(byId).filter(inBag[st.itab]).filter((i) => norm(`${i.name} ${i.cat}`).includes(norm(st.find)))
  // What tells two items apart closes the name ("nível 5", "3 estrelas", "(feminino)"). When the name does not
  // fit the two lines, the start is cut and the end stays (trim).
  const ends = (name) => { const m = name.match(/^(.+?)(,\s+[^,]+|\s+nível \S+.*|\s+\([^)]+\).*)$/i); return m ? `<span>${esc(m[1])}</span><span class="e"><i>${esc(m[2].match(/^,?\s+/)[0])}</i>${esc(m[2].replace(/^,?\s+/, ''))}</span>` : esc(name) }
  const trim = () => { const all = [...document.querySelectorAll('.pn-cell-n:has(.e)')]; all.forEach((e) => e.classList.remove('is-cut')); all.filter((e) => e.scrollHeight > e.clientHeight + 2).forEach((e) => e.classList.add('is-cut')) }
  function cell(i) {
    const n = left0(i), state = !i.on ? 'is-off' : !n ? 'is-out' : n <= LOW ? 'is-low' : ''
    const tag = !i.on ? `${ic('off', 16, 2.1)}<span class="sr-only">Escondido.</span>` : !n ? 'Esgotado' : `<span class="sr-only">Estoque${n <= LOW ? ' baixo' : ''}: </span>${n <= LOW ? '<i></i>' : ''}${many(n)}<span class="sr-only">.</span>`
    return `<li role="none"><button class="pn-cell ${state}" data-act="sel" data-id="${i.id}" ${phone() ? 'aria-haspopup="dialog"' : `aria-pressed="${i.id === st.sel}"`} tabindex="${i.id === st.sel ? 0 : -1}">
      <span class="pn-cell-art">${slot(i, 'pn-cell-slot')}<span class="pn-tag">${tag}</span></span>
      <span class="pn-cell-pr ${i.cents >= 1e5 ? 'is-long' : ''}"><small>R$</small> ${num(i.cents)}</span><span class="pn-cell-n">${ends(i.name)}</span><span class="sr-only">, ${Q[i.q]}</span></button></li>`
  }
  // What the buyer reads about the item, or the pieces of the kit with what is left of each one.
  function facts(i) {
    if (i.kit) return `<ul class="pn-kitl" aria-label="Peças do kit">${pieces.map(([, n, pos]) => `<li>${pieceSlot(pos)}<b>${n}</b><em>${pos || byId('faca').stock ? 'resta 1' : 'esgotado'}</em></li>`).join('')}</ul>`
    const l = [...(i.unit && i.unit !== 'unidade' ? [['Vendido por', i.unit]] : []), ...i.attrs]
    return l.length ? `<dl class="pn-facts">${l.slice(0, 5).map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>` : ''
  }
  function sheet(i) {
    const n = left0(i), out = i.on && !n
    const many = i.kit ? `<span class="pn-bykit"><b>${n}</b> ${n === 1 ? 'kit' : 'kits'}<small>pelas peças</small></span>` : step(i.stock, ` de ${esc(i.name)}`, `data-act="less" data-id="${i.id}"`, `data-act="more" data-id="${i.id}"`, `data-stock="${i.id}" aria-label="Estoque de ${esc(i.name)}"`)
    return `<section class="pn-sheet q-${i.q} ${st.sheet ? 'is-open' : ''}" ${st.sheet && phone() ? 'role="dialog" aria-modal="true"' : ''} aria-label="${esc(i.name)}"><button class="pn-sheet-x" data-act="close" aria-label="Fechar">${ic('x', 20, 2.2)}</button>
      <div class="pn-stage"><span class="it-ring pn-r1"></span><span class="pn-floor"></span>${slot(i, 'pn-big')}</div>
      <h2>${esc(i.name)}</h2><p class="pn-meta">${gem(i.q)}<span>${i.cat}</span>${i.level ? `<span>Nível ${i.level}</span>` : ''}</p>
      <div class="pn-ctl"><div><span class="pn-l">Preço</span>${money(i.cents, `data-price="${i.id}" aria-label="Preço de ${esc(i.name)}"`)}</div>
        <div class="${out ? 'is-out' : ''}"><span class="pn-l">${out ? 'Esgotado' : 'Estoque'}</span>${many}</div></div>
      ${out ? `<p class="pn-note is-out">Ninguém consegue comprar ${i.kit ? 'enquanto faltar uma peça' : 'até você pôr estoque'}.</p>` : ''}${facts(i)}
      <div class="pn-sheet-ft"><button class="pn-sw" role="switch" aria-checked="${i.on}" data-act="on" data-id="${i.id}" aria-label="${esc(i.name)} na loja"><i></i><span>${i.on ? 'Na loja' : 'Escondido'}</span></button>${i.on ? `<a class="pn-see" href="${href('site')}">${ic('eye', 19)}Ver na loja</a>` : '<span class="pn-note">Não aparece na loja.</span>'}
        <a class="pn-lbtn is-lg" href="${href(i.kit ? 'kit' : 'item')}" data-item="${i.id}">${ic('pen', 18, 2)}Editar o ${i.kit ? 'kit' : 'item'}</a></div></section>`
  }
  function grid(list) {
    const all = st.itab === 'all' && !st.find
    const blank = '<li class="pn-blank" role="none" aria-hidden="true"><span class="pn-well"></span></li>'
    if (!list.length) return `<div class="pn-void"><ul class="pn-grid" aria-hidden="true">${blank.repeat(15)}</ul><div class="pn-none"><p>${st.find ? 'Nenhum item com esse nome.' : st.itab === 'low' ? 'Nenhum item com estoque baixo.' : 'Nenhum item escondido.'}</p>${st.itab === 'all' && !st.find ? '' : '<button class="pn-see" data-act="see-all">Ver todos os itens</button>'}</div></div>`
    return `<ul class="pn-grid" role="toolbar" aria-label="Itens">${list.map(cell).join('')}${all ? `<li role="none"><a class="pn-cell is-add" href="${href('item')}" data-item="novo" tabindex="-1"><span class="pn-well">${ic('plus', 30, 2)}</span><span class="pn-cell-n">Novo item</span></a></li>${blank.repeat(Math.max(0, 14 - list.length))}` : ''}</ul>`
  }
  function shown() {
    const list = bagList()
    if (!list.some((i) => i.id === st.sel) && list.length) st.sel = list[0].id
    return list
  }
  // search and arrows draw only what changed
  function bag(keepGrid) {
    const list = shown()
    if (!keepGrid) $('[data-grid]').innerHTML = grid(list)
    else for (const c of document.querySelectorAll('.pn-grid .pn-cell')) { const on = c.dataset.id === st.sel; if (c.dataset.id) c.setAttribute('aria-pressed', on); c.tabIndex = on ? 0 : -1 }
    $('[data-sheet]').innerHTML = list.length ? sheet(byId(st.sel)) : ''
    $('.pn-bag').classList.toggle('is-none', !list.length); fit(); trim()
  }
  // One stop of Tab for the whole grid, however many items: the arrows walk inside it. On the computer the
  // parchment follows; on the phone it opens only with Enter or a tap.
  function walk(e) {
    const cells = [...document.querySelectorAll('.pn-grid .pn-cell')], n = cells.indexOf(e.target.closest('.pn-cell')); if (n < 0) return
    const top = cells[0].getBoundingClientRect().top, cols = cells.filter((c) => c.getBoundingClientRect().top === top).length, last = cells.length - 1
    const to = { ArrowRight: n + 1, ArrowLeft: n - 1, ArrowDown: n + cols <= last ? n + cols : Math.floor(n / cols) < Math.floor(last / cols) ? last : n, ArrowUp: n - cols, Home: 0, End: last }[e.key]
    if (to == null) return
    e.preventDefault()
    const c = cells[to]; if (!c) return
    if (c.dataset.id && !phone()) { st.sel = c.dataset.id; bag(true) } else cells.forEach((x) => (x.tabIndex = x === c ? 0 : -1))
    c.focus(); c.scrollIntoView({ block: 'nearest' })
  }
  function Itens() {
    const list = shown(), n = (k) => items.filter(inBag[k]).length
    const tabs = [['all', 'Todos'], ['low', 'Estoque baixo'], ['off', 'Escondidos']].map(([k, l]) => `<button data-act="itab" data-k="${k}" aria-pressed="${st.itab === k}">${l} <b>${n(k)}</b></button>`).join('')
    return `<div class="pn-top"><h1 class="pn-h1">Itens</h1><div class="pn-acts"><a class="pn-btn2" href="${href('kit')}" data-item="kit">Novo kit</a><a class="pn-lbtn is-lg" href="${href('item')}" data-item="novo">${ic('plus', 16, 3.2)}Novo item</a></div></div>
      <div class="kwin pn-bag ${list.length ? '' : 'is-none'} ${st.sheet ? 'is-sheet' : ''}"><button class="pn-dim" data-act="close" tabindex="-1" aria-hidden="true"></button><div class="pn-bag-in"><section class="pn-bag-l" aria-label="Itens da loja"><div class="pn-bag-bar"><div class="pn-btabs" role="group" aria-label="Mostrar">${tabs}</div><label class="pn-bfind">${ic('search', 18, 2.2)}<input type="search" id="bag-find" placeholder="Buscar item" aria-label="Buscar item" value="${esc(st.find)}" enterkeyhint="search" data-bag><button class="pn-bx" data-act="bag-x" aria-label="Limpar a busca">${ic('x', 17, 2.2)}</button></label></div><div data-grid>${grid(list)}</div></section><div class="pn-sheet-box" data-sheet>${list.length ? sheet(byId(st.sel)) : ''}</div></div>${frame}</div>`
  }

  /* ---------- item and kit forms: the store card on the left changes as you type ---------- */
  const card = (d) => `<div class="icard vr q-${d.q}"><span class="vr-tile parch"><span class="vr-q"><i></i>${Q[d.q]}</span>${d.level ? `<span class="vr-tag">Nv. ${esc(d.level)}</span>` : ''}${d.img ? slot(d, 's-card') : `<span class="islot br s-card q-${d.q}"><span class="in"></span></span>`}</span><span class="vr-body"><span class="of-cat">${esc(d.cat)}</span><strong class="of-name">${esc(d.name || 'Nome do item')}</strong><span class="of-seller"><span class="av">N</span><strong>Neru</strong></span><span class="of-foot"><span class="of-price">${d.old ? `<span class="old">${brl(d.old)}</span>` : ''}${price(d.cents, 'vr-price')}</span><span class="of-side"><span class="stk ${d.stock > LOW ? 'ok' : 'low'}"><i></i>${d.stock > LOW ? 'Em estoque' : d.stock === 0 ? 'Esgotado' : d.stock === 1 ? 'Resta 1' : `Restam ${d.stock}`}</span><span class="of-del">${ic('mail', 15)}Correio do jogo</span></span></span></span></div>`
  const cats = ['Cupons', 'Pérolas', 'Pets', 'Figuras', 'Armas', 'Pedras', 'Evolução', 'Cartas', 'Roupas']
  const quality = (q) => `<fieldset class="pn-f"><legend class="l">Qualidade</legend><div class="pn-qs">${Object.entries(Q).map(([k, l]) => `<label class="pn-q q-${k}"><input type="radio" name="q" value="${k}" ${k === q ? 'checked' : ''}><i></i>${l}</label>`).join('')}</div></fieldset>`
  // the card on the store's shelf, between two neighbours: how it looks next to the others
  const thumb = (d) => (d.img ? slot(d, 'pn-thumb') : `<span class="islot br pn-thumb q-${d.q}"><span class="in"></span></span>`)
  const show = (d, photo, help) => {
    const [a, b] = items.filter((i) => i.on && left0(i) && i.id !== d.id), side = (i) => (i ? `<div class="pn-near" aria-hidden="true">${card(i)}</div>` : '')
    return `<aside class="pn-show" aria-label="Foto e como fica na loja"><div class="pn-window"><h2>Como fica na loja</h2><div class="pn-shelf">${side(a)}<div data-card>${card(d)}</div>${side(b)}</div></div><div class="pn-photo"><span data-thumb>${thumb(d)}</span><div><button type="button" class="pn-lbtn" data-act="demo">${ic('photo', 19)}${photo}</button><small>${help}</small></div></div></aside>`
  }
  const saveBar = (on, label) => `<div class="pn-save"><button type="button" class="pn-sw" role="switch" aria-checked="${on}" data-act="f-on"><i></i><span>${on ? 'Na loja' : 'Escondido'}</span></button><a class="pn-btn2" href="${href('itens')}">Cancelar</a><button class="pn-lbtn is-lg">${label}</button></div>`
  const back = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6l6 6"/></svg>`
  function Item() {
    const blank = { name: '', cat: 'Pérolas', q: 'co', cents: 0, stock: 1, img: '', level: '', unit: '', attrs: [['Tipo', '']], on: true }
    const i = st.item === 'novo' ? blank : byId(st.item) ?? byId('perola4')
    st.attrs ??= i.attrs.length ? i.attrs.map((a) => [...a]) : [['Tipo', '']]
    return `<a class="pn-back" href="${href('itens')}">${back}Itens</a><h1 class="pn-h1">${i.name ? 'Editar o item' : 'Novo item'}</h1>
      <div class="pn-edit">${show(i, i.img ? 'Trocar a foto' : 'Escolher a foto', 'Um print do item no jogo serve. JPEG, PNG ou WebP, até 12 MB.')}
      <form class="fl-card pn-paper" data-edit>
        <section class="pn-sec"><div class="pn-f"><label for="f-n">Nome do item</label><textarea class="pn-name q-${i.q}" id="f-n" name="name" rows="1" data-line>${esc(i.name)}</textarea></div>
          ${quality(i.q)}
          <div class="pn-row"><div class="pn-f"><label for="f-c">Categoria</label><select class="pn-in" id="f-c" name="cat">${cats.map((c) => `<option ${c === i.cat ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
          <div class="pn-f"><label for="f-l">Nível</label><input class="pn-in" id="f-l" name="level" inputmode="numeric" value="${i.level ?? ''}"><small>Deixe vazio se o item não tem nível.</small></div></div></section>
        <section class="pn-sec"><h2>Preço e estoque</h2><div class="pn-trio"><div class="pn-f"><label for="f-p">Preço</label>${money(i.cents, 'id="f-p" name="cents"')}</div>
          <div class="pn-f"><label for="f-s">Estoque</label>${step(i.stock, '', 'data-act="f-less"', 'data-act="f-more"', 'id="f-s" name="stock"')}</div>
          <div class="pn-f"><label for="f-u">Vendido por</label><input class="pn-in" id="f-u" name="unit" value="${esc(i.unit ?? '')}" placeholder="unidade"><small>Por exemplo: pacote com 1.000.</small></div></div></section>
        <section class="pn-sec"><h2>Atributos</h2><p>Aparecem na página do item, nesta ordem.</p><div class="pn-attrs">${st.attrs.map(([a, b], n) => `<div class="pn-attr"><input value="${esc(a)}" placeholder="Nome" aria-label="Nome do atributo ${n + 1}" data-a="${n}-0"><input value="${esc(b)}" placeholder="Valor" aria-label="Valor do atributo ${n + 1}" data-a="${n}-1"><button type="button" class="pn-x" data-act="attr-x" data-k="${n}" aria-label="Tirar o atributo ${n + 1}">${ic('x', 18, 2.2)}</button></div>`).join('')}<button type="button" class="pn-attr-add" data-act="attr-add">${ic('plus', 17, 2.4)}Adicionar atributo</button></div></section>
        ${saveBar(i.on, 'Salvar item')}</form></div>`
  }
  function Kit() {
    const k = byId('kit')
    return `<a class="pn-back" href="${href('itens')}">${back}Itens</a><h1 class="pn-h1">Editar o kit</h1>
      <div class="pn-edit">${show({ ...k, stock: left0(k), old: 9000 }, 'Trocar a foto', 'A foto mostra o kit montado. JPEG, PNG ou WebP, até 12 MB.')}
      <form class="fl-card pn-paper" data-edit="kit">
        <section class="pn-sec"><div class="pn-f"><label for="f-n">Nome do kit</label><textarea class="pn-name q-ep" id="f-n" name="name" rows="1" data-line>${esc(k.name)}</textarea></div>${quality('ep')}</section>
        <section class="pn-sec"><h2>Peças do kit</h2><p>Cada peça é um item da loja. Quando o kit vende, o estoque das três baixa junto.</p>
          <ol class="pn-kit">${pieces.map(([r, n, pos]) => `<li class="pn-piece">${pieceSlot(pos)}<p><b>${r}</b>${n}<small>R$ 30,00, resta 1</small></p><button type="button" class="pn-btn2 is-sm" data-act="demo" aria-label="Trocar: ${r}">Trocar</button></li>`).join('')}</ol></section>
        <section class="pn-sec"><h2>Preço do kit</h2><div class="pn-deal"><p><span>Separado</span><s>R$ 90,00</s></p><div class="pn-f"><label for="f-p">No kit</label>${money(k.cents, 'id="f-p" name="cents"')}</div><p class="pn-eco">O comprador economiza <b data-save>R$ 20,01</b></p></div></section>
        ${saveBar(true, 'Salvar kit')}</form></div>`
  }

  /* ---------- store: owner only ---------- */
  const shop = (view, body) => `<div class="pn-store"><nav class="pn-side" aria-label="Loja">${[['loja', 'Dados da loja'], ['textos', 'Textos'], ['ranking', 'Mais vendidos'], ['pessoas', 'Pessoas']].map(([v, l]) => `<a href="${href(v)}" ${v === view ? 'aria-current="page"' : ''}>${l}</a>`).join('')}</nav><div>${body}</div></div>`
  // The number sits inside the sentence the buyer reads; changing it changes the sentence everywhere.
  const blank = (k, label, after) => `<label class="pn-fill"><input class="pn-gap" inputmode="numeric" autocomplete="off" size="2" value="${store[k]}" data-store="${k}" aria-label="${label}"><span>${after}</span></label>`
  const rule = (k, l, h, after, pre = '') => `<div class="pn-rule"><label for="r-${k}">${l}${h ? `<small>${h}</small>` : ''}</label><span class="pn-val"><span class="pn-num">${pre ? `<span>${pre}</span>` : ''}<input id="r-${k}" inputmode="${pre ? 'decimal' : 'numeric'}" autocomplete="off" size="2" value="${pre ? num(store[k]) : store[k]}" data-store="${k}"></span>${after}</span></div>`
  const field = (k, l, ph = '') => `<div class="pn-f"><label for="c-${k}">${l}</label><input class="pn-in" id="c-${k}" value="${esc(firm[k])}" placeholder="${ph}" data-firm="${k}"></div>`
  const footLine = () => `<span>© 2026 Lojinha do Cafezin. Todos os direitos reservados.</span><span>${[firm.name, firm.cnpj && `CNPJ ${firm.cnpj}`, firm.city, firm.email].filter(Boolean).map(esc).join(', ')}</span><span class="l">${[firm.whats && 'WhatsApp', firm.discord && 'Discord'].filter(Boolean).map((t) => `<b>${t}</b>`).join('') || 'Sem link, o WhatsApp e o Discord não aparecem.'}</span>`
  const Loja = () => shop('loja', `<h1 class="pn-h1">Dados da loja</h1><form class="pn-form" data-save-store>
      <section class="pn-promise"><h2>Prazo de entrega</h2><p class="pn-say">Entrega em até ${blank('send', 'Enviar em até, em minutos', '&nbsp;minutos,')} das ${blank('opens', 'A loja abre às, em horas', 'h')} às ${blank('closes', 'A loja fecha às, em horas', 'h.')} Fora desse horário, a partir das <span class="pn-nb"><span data-opens>${store.opens}</span>h.</span></p>
        <p class="pn-where">Toque num número para mudar. O comprador lê esta frase na página do item, na hora de comprar e no pedido. Fora do horário, o chat avisa: “Respondemos a partir das <span class="pn-nb"><span data-opens>${store.opens}</span>h”.</span></p></section>
      <section class="fl-card pn-paper pn-rules"><h2>Regras da compra</h2>${rule('min', 'Valor mínimo por compra', '', '', 'R$')}${rule('pix', 'O Pix vence em', 'Depois disso o item volta para o estoque.', 'minutos')}${rule('auto', 'Pedido enviado vira entregue em', 'Só se o comprador não confirmar antes.', 'dias')}</section>
      <section class="fl-card pn-paper pn-firm"><h2>Contato e dados da empresa</h2><div class="pn-fields"><div class="pn-row">${field('whats', 'Link do WhatsApp', 'https://wa.me/55…')}${field('discord', 'Link do Discord', 'https://discord.gg/…')}</div><div class="pn-row">${field('name', 'Razão social')}${field('cnpj', 'CNPJ')}</div><div class="pn-row">${field('city', 'Cidade')}${field('email', 'E-mail')}</div></div>
        <div class="pn-night"><p>No rodapé de todas as páginas</p><div data-foot>${footLine()}</div></div></section>
      <div class="pn-save is-free"><p class="pn-hint">A loja muda assim que você salvar.</p><div class="pn-dock"><button class="pn-lbtn is-lg">Salvar dados da loja</button></div></div></form>`)
  // On the build this is parseLegalText() and LegalText; here, the same classes with a small parser.
  const md = (s) => {
    const inl = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    return s.split(/^## /m).filter((b) => b.trim()).map((b, n) => { const has = s.startsWith('## ') || n > 0, L = b.split('\n'), h = has ? L.shift() : ''
      return `<section class="lg-sec">${has ? `<h2><span class="lg-n">${n + 1}</span>${inl(h)}</h2>` : ''}${L.join('\n').split(/\n{2,}/).filter((p) => p.trim()).map((p) => { const out = []; for (const x of p.trim().split('\n')) { const ul = out.at(-1)?.ul; if (x.startsWith('- ')) ul ? ul.push([x.slice(2)]) : out.push({ ul: [[x.slice(2)]] }); else if (ul) ul.at(-1).push(x); else out.length ? out[0].p.push(x) : out.push({ p: [x] }) } return out.map((b) => (b.ul ? `<ul>${b.ul.map((x) => `<li>${x.map(inl).join('<br>')}</li>`).join('')}</ul>` : `<p>${b.p.map(inl).join('<br>')}</p>`)).join('') }).join('')}</section>` }).join('')
  }
  function Textos() {
    const t = texts[st.text], same = t.md === t.live
    return shop('textos', `<h1 class="pn-h1">Textos</h1><div class="fl-card pn-write"><div class="pn-ltabs" role="group" aria-label="Qual texto">${Object.keys(texts).map((k) => `<button data-act="text" data-k="${k}" aria-pressed="${k === st.text}">${k}</button>`).join('')}</div><div class="pn-write-l"><div class="pn-write-hd"><h2 id="w-t">Texto</h2><div class="pn-tools" role="group" aria-label="Formatar"><button data-act="md" data-k="title">Título</button><button data-act="md" data-k="bold">Negrito</button><button data-act="md" data-k="list">Lista</button></div></div><textarea aria-labelledby="w-t" aria-describedby="w-h" data-md>${esc(t.md)}</textarea><p class="pn-hint" id="w-h">Selecione uma parte do texto e toque num botão. Os sinais ## e ** não aparecem na página.</p></div>
        <div class="pn-write-r"><div class="pn-write-hd"><h2>Como fica na página</h2></div><div class="lg-doc pn-doc" data-doc>${md(t.md)}</div></div></div>
      <div class="pn-save is-free"><p class="pn-hint">No ar: versão ${t.v}, de 3 de dezembro de 2026.${st.text === 'Termos' ? ' Ao publicar, quem estiver no meio de uma compra aceita os termos de novo.' : ''}</p><div class="pn-dock"><button class="pn-lbtn is-lg" data-act="publish" ${same ? 'disabled' : ''}>Publicar a versão ${t.v + 1}</button></div></div>`)
  }
  const METAL = ['mg', 'ms', 'mb']
  const Ranking = () => shop('ranking', `<h1 class="pn-h1">Mais vendidos</h1><p class="pn-lead">Itens com venda na semana sobem sozinhos. Esta lista completa os lugares que sobram na página inicial.</p>
      <div class="fl-card pn-rank"><ol>${ranking.map((id, n) => { const i = byId(id), m = METAL[n]; return `<li class="${m ? `is-top ${m}` : ''}"><span class="pos">${n + 1}º</span><span class="islot ${m ?? ''} pn-rk-slot q-${i.q}"><span class="in"><img src="${IMG}${i.img}" alt=""></span></span><span class="pn-who"><strong>${esc(i.name)}</strong><span class="x">${i.cat}${left0(i) ? '' : ', <span class="pn-out">esgotado</span>'}</span></span>${price(i.cents, 'pn-rk-pr')}<span class="pn-mv"><button class="pn-x" data-act="rk-up" data-k="${n}" ${n ? '' : 'disabled'} aria-label="Subir ${esc(i.name)}">${ic('up', 20, 2.2)}</button><button class="pn-x" data-act="rk-down" data-k="${n}" ${n < ranking.length - 1 ? '' : 'disabled'} aria-label="Descer ${esc(i.name)}">${ic('down', 20, 2.2)}</button><button class="pn-x" data-act="rk-x" data-k="${n}" aria-label="Tirar ${esc(i.name)} da lista">${ic('x', 18, 2.2)}</button></span></li>` }).join('')}</ol>
      <div class="pn-add">${ranking.length < 8 ? `<select class="pn-in" aria-label="Item para adicionar" data-rk>${items.filter((i) => i.on && !ranking.includes(i.id)).map((i) => `<option value="${i.id}">${esc(i.name)}</option>`).join('')}</select><button class="pn-btn2" data-act="rk-add">Adicionar no ${ranking.length + 1}º lugar</button>` : '<p class="pn-hint">A lista está cheia, com 8 itens. Tire um para pôr outro.</p>'}</div></div>`)
  const can = { Dona: 'Vê e muda tudo na loja.', Vendedora: 'Cuida dos itens e envia os pedidos.' }
  function Pessoas() {
    const face = (p) => `<span class="pn-av ${p.via === 'Discord' ? 'is-dc' : ''}" aria-hidden="true">${esc(p.name[0])}</span>`
    const role = (p, n) => (p.me ? `<span class="pn-role">${p.role}</span>` : `<select class="pn-in is-quiet" data-role="${n}" aria-label="Papel de ${esc(p.name)}">${['Comprador', 'Vendedora', 'Dona'].map((r) => `<option ${r === p.role ? 'selected' : ''}>${r}</option>`).join('')}</select>`)
    const off = (p, n) => (p.me ? '' : `<button class="pn-txt ${p.off ? '' : 'is-soft'}" data-act="off" data-k="${n}" aria-label="${p.off ? 'Reativar' : 'Desativar'} a conta de ${esc(p.name)}">${p.off ? 'Reativar' : 'Desativar'}</button>`)
    const key = (p) => `class="${p.off ? 'is-off' : ''}" data-name="${esc(`${p.name} ${p.email}`)}"`
    const badge = (p) => { const n = people.indexOf(p); return `<li ${key(p)}>${face(p)}<strong>${esc(p.name)}${p.me ? ' (você)' : ''}</strong><span class="x">${esc(p.email)}, pelo ${p.via}</span><p>${can[p.role]}</p><div class="pn-badge-ft">${p.off ? '<span class="pn-out">Conta desativada</span>' : role(p, n)}${off(p, n)}</div></li>` }
    const row = (p) => { const n = people.indexOf(p); return `<li ${key(p)}>${face(p)}<span class="pn-who"><strong>${esc(p.name)}</strong><span class="x">${esc(p.email)}, pelo ${p.via}</span></span>${p.off ? '<span class="pn-out">Conta desativada</span>' : role(p, n)}${off(p, n)}</li>` }
    const team = people.filter((p) => p.role !== 'Comprador'), buyers = people.filter((p) => !team.includes(p))
    const some = buyers.slice(0, st.people), more = buyers.length - some.length
    return shop('pessoas', `<div class="pn-top"><h1 class="pn-h1">Pessoas</h1><div class="pn-search">${ic('search', 18, 2.2)}<input class="pn-in" type="search" placeholder="Nome ou e-mail" aria-label="Buscar pessoa" enterkeyhint="search" data-find></div></div>
      <section data-group><h2 class="pn-h2">Equipe da loja</h2><ul class="pn-team">${team.map(badge).join('')}</ul></section>
      <section data-group><h2 class="pn-h2">Compradores</h2><div class="fl-card pn-ppl"><ul>${some.map(row).join('')}</ul></div>${more ? '<button class="pn-btn2 pn-more" data-act="more-people">Mostrar mais compradores</button>' : ''}</section><p class="pn-none is-plain" data-none hidden>Ninguém com esse nome ou <span class="pn-nb">e-mail</span>.</p>`)
  }

  /* ---------- the site, as Neru and the owner see it: only the header is new ---------- */
  function Site() {
    const n = toSend().length, me = st.owner ? 'Café' : 'Neru', panel = `Painel${n ? `<span class="pn-n">${n}<span class="sr-only"> para enviar</span></span>` : ''}`
    const links = ['Mais vendidos', 'Categorias', 'Como funciona'].map((t) => `<a href="#" class="lnk" data-act="demo">${t}</a>`).join('')
    const buys = '<a href="#" class="lnk it-hd-wide" data-act="demo">Minhas compras</a>'
    return `<header class="it-hd pn-site"><div class="it-hd-in"><a class="it-brand" href="${href('site')}">${brand}<span>Lojinha do Cafezin</span></a><nav class="it-nav" aria-label="Menu principal">${links}</nav><span class="it-sp"></span><button class="btn btn-theme it-thm" data-act="theme" aria-label="Trocar o tema">${moon}</button>${st.owner ? buys : `<a class="lnk it-hd-wide pn-to-panel" href="${href('pedidos')}">${panel}</a>`}
      <div class="fl-acc-box it-hd-wide"><button class="fl-acc" data-act="acc" aria-expanded="true" aria-label="Sua conta: ${me}"><span class="fl-acc-av" aria-hidden="true">${me[0]}</span><span class="fl-acc-n">${me}</span></button><div class="fl-acc-drop"><a class="pn-to-panel" href="${href('pedidos')}">${panel}</a><button class="fl-out" data-act="demo">Sair</button></div></div>
      <button class="btn it-menu" data-act="site-menu" aria-expanded="true" aria-label="Fechar o menu"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path class="ic-open" d="M4 7h16M4 12h16M4 17h16"/><path class="ic-close" d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      <nav class="it-mnav" aria-label="Menu">${links.replaceAll('class="lnk"', '')}<a class="it-mx pn-to-panel" href="${href('pedidos')}">${panel}</a>${st.owner ? '<a class="it-mx" href="#" data-act="demo">Minhas compras</a>' : ''}<div class="it-mx"><a class="fl-acc-m"><span class="fl-acc-av" aria-hidden="true">${me[0]}</span><span class="fl-acc-n">${me}</span><small>Discord</small></a><button class="fl-out" data-act="demo">Sair</button></div></nav></header>
      <main class="pn-page"><div class="pn-band" aria-hidden="true"></div><div class="pn-main"><h1 class="pn-h1">Itens</h1><p class="pn-lead">Esta é a loja de hoje. O que muda é o caminho para o painel, no menu.</p><div class="pn-site-g">${['cupons', 'perola4', 'bugou', 'coroa'].map((id) => card(byId(id))).join('')}</div></div></main>`
  }

  /* ---------- page ---------- */
  const views = { pedidos: Pedidos, pedido: Pedido, itens: Itens, item: Item, kit: Kit, loja: Loja, textos: Textos, ranking: Ranking, pessoas: Pessoas, site: Site }
  const ownerOnly = ['loja', 'textos', 'ranking', 'pessoas']
  function nav(bar) {
    const n = toSend().length, root = ownerOnly.includes(st.view) ? 'loja' : st.view === 'pedido' ? 'pedidos' : ['item', 'kit'].includes(st.view) ? 'itens' : st.view
    return [['pedidos', 'Pedidos', 'mail'], ['itens', 'Itens', 'bag'], ...(st.owner ? [['loja', 'Loja', 'store']] : [])].map(([v, l, i]) => `<a href="${href(v)}" ${root === v ? 'aria-current="page"' : ''}>${bar ? ic(i, 24) : ''}${l}${v === 'pedidos' && n ? `<span class="pn-n">${n}<span class="sr-only"> para enviar</span></span>` : ''}</a>`).join('')
  }
  // browsers without field-sizing: the number's field is as wide as its digits
  const nums = '.pn-gap, .pn-num input, .pn-step input'
  const fit = () => document.querySelectorAll(nums).forEach((t) => (t.size = Math.max(1, t.value.length)))
  // what was focused before the page is drawn again
  function focused() {
    const d = document.activeElement?.dataset ?? {}, id = document.activeElement?.id
    const q = id ? '#' + id : d.act ? `[data-act="${d.act}"]` + ['id', 'k', 'n'].filter((k) => d[k] != null).map((k) => `[data-${k}="${d[k]}"]`).join('') : d.price ? `[data-price="${d.price}"]` : d.stock ? `[data-stock="${d.stock}"]` : null
    return q
  }
  function render() {
    const back = focused(), top = $('.pn-sheet')?.scrollTop
    draw(); fit(); trim(); locked(); place()
    if (top) $('.pn-sheet')?.scrollTo(0, top)
    if (back) $(back)?.focus({ preventScroll: true })
  }
  function draw() {
    const me = st.owner ? 'Café' : 'Neru'
    $('#proto').innerHTML = `<div class="proto"><span>Protótipo com dados de exemplo. Ver como:</span><button data-act="role" data-k="" aria-pressed="${!st.owner}">Neru, a vendedora</button><button data-act="role" data-k="1" aria-pressed="${st.owner}">Café, a dona</button></div>`
    if (st.view === 'site') return ($('#app').innerHTML = Site())
    $('#app').innerHTML = `<header class="it-hd pn-hd"><div class="it-hd-in"><a class="it-brand" href="${href('pedidos')}" aria-label="Painel da Lojinha do Cafezin">${brand}<span>Painel</span></a><nav class="pn-nav" aria-label="Painel">${nav()}</nav><span class="it-sp"></span><button class="btn btn-theme it-thm" data-act="theme" aria-label="Trocar o tema">${moon}</button><a class="lnk it-hd-wide" href="${href('site')}">Ver a loja</a><div class="fl-acc-box"><button class="fl-acc" data-act="acc" aria-expanded="false" aria-label="Sua conta: ${me}"><span class="fl-acc-av" aria-hidden="true">${me[0]}</span><span class="fl-acc-n">${me}</span></button><div class="fl-acc-drop" hidden><a href="${href('site')}">Ver a loja</a><button class="fl-out" data-act="demo">Sair</button></div></div></div></header><main class="pn-page is-${st.view}"><div class="pn-band" aria-hidden="true"></div><div class="pn-main">${views[st.view]()}</div></main><nav class="pn-bar" aria-label="Painel">${nav(true)}</nav>`
  }
  // with the sheet open on the phone, the page behind it stays still
  const locked = () => document.documentElement.classList.toggle('is-locked', st.sheet && phone())
  // only to prove the bag: #itens-60 and #itens-1
  const own = [...items]
  const stock = (size) => {
    items.splice(0, items.length, ...(size === '-1' ? [own[1]] : size === '-60' ? Array.from({ length: 60 }, (_, n) => (n < own.length ? own[n] : { ...own[n % own.length], id: 'c' + n, kit: false, stock: (n * 7) % 23, on: n % 13 !== 0, name: own[n % own.length].name + ' ' + (n + 1) })) : own))
  }
  function route() {
    const [, v, size, d] = location.hash.match(/^#([a-z]+)(-60|-1)?(-dona)?$/) ?? []
    stock(size); people.splice(5, 99, ...Array.from({ length: size === '-60' ? 57 : 0 }, (_, n) => ({ name: `Jogador ${n + 4}`, via: n % 3 ? 'Discord' : 'Google', email: `jogador${n + 4}@lojinha.test`, role: 'Comprador' }))); st.people = 50
    st.owner = !!d
    st.view = views[v] ? v : 'pedidos'
    if (ownerOnly.includes(st.view)) st.owner = true
    st.ask = null; st.attrs = null; st.sheet = false; st.find = ''; run = null
    if (st.view === 'itens') { st.itab = 'all'; st.sel = ''; sortBag() }
    render(); scrollTo(0, 0)
    document.title = `${$('.pn-h1').textContent} | ${st.view === 'site' ? 'Lojinha do Cafezin' : 'Painel da Lojinha'}`
  }
  let tt, run = null, note = null
  // `short` is the message without the item's name, for when its parchment is open on the phone.
  function toast(msg, undo, short) {
    const t = $('#toast'); note = { msg, short }
    t.innerHTML = `<span></span>${undo ? '<button>Desfazer</button>' : ''}`
    if (undo) $('button', t).onclick = () => { undo(); t.classList.remove('on'); render() }
    const go = () => { clearTimeout(tt); tt = setTimeout(() => { t.classList.remove('on'); run = null }, undo ? 8000 : 5000) }
    t.onmouseenter = t.onfocusin = () => clearTimeout(tt); t.onmouseleave = t.onfocusout = go
    place(); t.classList.add('on'); go()
  }
  // The message never covers a control of what is open: on the computer it stands over the bag, or over the save
  // bar; on the phone, under the header, above the open parchment or, with no room there, beside its "×".
  function place() {
    const t = $('#toast'), s = t.style, paper = phone() && st.sheet && $('.pn-sheet'), bag = !phone() && $('.pn-bag-l')
    if (!note || !$('span', t)) return
    $('span', t).textContent = (paper && note.short) || note.msg
    s.left = s.top = s.bottom = s.maxWidth = ''; t.classList.toggle('is-paper', !!paper)
    const middle = (l, w) => (s.left = l + w / 2 + 'px')
    if (paper) {
      const top = paper.offsetTop, w = paper.offsetWidth, x = (document.documentElement.clientWidth - w) / 2; s.bottom = 'auto'
      s.maxWidth = w - 24 + 'px'; middle(x, w); s.top = top - t.offsetHeight - 10 + 'px'
      if (top - t.offsetHeight < 18) { s.maxWidth = w - 88 + 'px'; middle(x + 16, t.offsetWidth); s.top = top + 16 + 'px' }
    } else if (matchMedia('(max-width: 699px)').matches) s.top = Math.max(0, $('#app header')?.getBoundingClientRect().bottom ?? 0) + 8 + 'px'
    else if (bag) { const r = bag.getBoundingClientRect(); s.maxWidth = r.width - 24 + 'px'; middle(r.left, r.width) }
    else if ($('.pn-save')) { const r = $('.pn-save').getBoundingClientRect(); s.bottom = '100px'; middle(r.left, r.width) }
  }
  function dialog(html, onOk, valid = () => true) {
    const d = $('#dlg'); d.innerHTML = html
    d.querySelectorAll('[data-no]').forEach((b) => (b.onclick = () => d.close()))
    const box = $('input[type=checkbox]', d), ok = $('[data-ok]', d)
    if (box) { ok.disabled = true; box.onchange = () => (ok.disabled = !box.checked) }
    ok.onclick = () => { if (!valid()) return; const v = $('#nk', d)?.value.trim(); d.close(); onOk(v) }
    d.showModal()
  }
  const nickState = (wrong) => {
    for (const q of ['#nk', '#nk2']) { const on = wrong?.[0] === q; $(q).setAttribute('aria-invalid', on); $(q + '-e').hidden = !on; $(q + '-e').textContent = on ? wrong[1] : '' }
    const same = !wrong && !!$('#nk').value.trim() && $('#nk').value.trim() === $('#nk2').value.trim()
    $('#nk2').classList.toggle('is-ok', same); $('#nk2-ok').hidden = !same
  }
  const cents = (v) => { const t = String(v).replace(/^\s*R\$/, '').trim(), m = t.match(/^(\d{1,3}(?:\.\d{3})+|\d{1,12})(?:,(\d{1,2}))?$/) ?? t.match(/^(\d{1,12})\.(\d{1,2})$/); return m ? +m[1].replaceAll('.', '') * 100 + +(m[2] ?? '').padEnd(2, '0') : NaN }
  const setStock = (i, v) => { const was = run?.id === i.id ? run.was : i.stock; i.stock = Math.max(0, Math.floor(v) || 0); if (i.stock === was) { run = null; return $('#toast').classList.remove('on') } run = { id: i.id, was }; const what = `stoque de ${many(was)} para ${many(i.stock)}.`; toast(`${i.name}: e${what}`, () => { i.stock = was; run = null }, `E${what}`) }
  const formCard = () => { const f = $('[data-edit]'), kit = f.dataset.edit === 'kit', i = kit ? byId('kit') : byId(st.item) ?? (st.item === 'novo' ? { img: '' } : byId('perola4')), g = new FormData(f), c = cents(g.get('cents')) || 0; $('[data-card]').innerHTML = card({ ...i, name: g.get('name'), cat: g.get('cat') ?? 'Kits', q: g.get('q'), level: g.get('level'), cents: c, stock: kit ? left0(i) : +g.get('stock') || 0, old: kit ? 9000 : 0 }); $('[data-thumb]').innerHTML = thumb({ ...i, q: g.get('q') }); $('#f-n').className = `pn-name q-${g.get('q')}`; if (kit) $('[data-save]').textContent = brl(Math.max(0, 9000 - c)) }

  // What is wrong with a form, in the words of checkItemForm(), checkKitForm() and checkStoreForm(): one sentence under
  // each field. It is checked on "Salvar" and, from the first error on, at every change. True when something is wrong.
  const whole = (v) => (/^(\d{1,9}|\d{1,3}(\.\d{3})+)$/.test(v.trim()) ? +v.replaceAll('.', '') : NaN)
  const noPrice = (c) => (!(c > 0) ? 'Escreva um preço, como 6,00.' : c > 1e6 ? 'O preço vai até R$\u00a010.000,00.' : '')
  function check(form) {
    const wrong = [], see = (q, f) => { const t = $(q, form); if (t) { const m = f(t.value); t.removeAttribute('aria-describedby'); t.setAttribute('aria-invalid', !!m); if (m) wrong.push([t, m]) } }
    const from = (what, a, b) => (v) => (whole(v) >= a && whole(v) <= b ? '' : `Escreva ${what}, de ${a} a ${many(b)}.`)
    form.querySelectorAll('.co-err').forEach((e) => e.remove())
    if ('edit' in form.dataset) {
      see('#f-n', (v) => (!/[a-z0-9]/i.test(v) ? `Escreva o nome do ${form.dataset.edit || 'item'}.` : v.trim().length > 80 ? 'O nome vai até 80 letras.' : ''))
      see('#f-l', (v) => (v.trim() && !(whole(v) >= 1 && whole(v) <= 999) ? 'O nível é um número de 1 a 999.' : ''))
      see('#f-p', (v) => noPrice(cents(v)))
      see('#f-s', (v) => (!(whole(v) >= 0) ? 'Escreva quantas unidades você tem, como 10.' : whole(v) > 99999 ? 'O estoque vai até 99.999.' : ''))
      see('#f-u', (v) => (v.trim().length > 40 ? 'Use até 40 letras.' : ''))
      form.querySelectorAll('.pn-attr').forEach((r) => { const [a, b] = r.querySelectorAll('input'), half = !a.value.trim() !== !b.value.trim(); for (const t of [a, b]) t.setAttribute('aria-invalid', half && !t.value.trim()); if (half) wrong.push([a.value.trim() ? b : a, 'Preencha o nome e o valor de cada atributo, ou tire a linha.']) })
    } else {
      see('[data-store=send]', from('os minutos', 1, 1440)); see('[data-store=opens]', from('a hora', 0, 23))
      see('[data-store=closes]', (v) => from('a hora', 1, 24)(v) || (whole(v) <= whole($('[data-store=opens]', form).value) ? 'A loja fecha depois de abrir, no mesmo dia. Meia-noite é 24.' : ''))
      see('[data-store=min]', (v) => (!(cents(v) >= 0) ? 'Escreva um valor, como 5,00.' : cents(v) > 1e6 ? 'O valor vai até R$\u00a010.000,00.' : ''))
      see('[data-store=pix]', from('os minutos', 5, 1440)); see('[data-store=auto]', from('os dias', 1, 30))
      see('[data-firm=whats]', (v) => (!v.trim() || /^(https?:\/\/)?(wa\.me|(www\.|api\.|chat\.)?whatsapp\.com)\/./i.test(v.trim()) ? '' : 'Cole o link do WhatsApp, como https://wa.me/5521999999999.'))
      see('[data-firm=discord]', (v) => (!v.trim() || /^(https?:\/\/)?(discord\.gg|(www\.)?discord\.com)\/./i.test(v.trim()) ? '' : 'Cole o link do convite, como https://discord.gg/abc123.'))
      see('[data-firm=email]', (v) => (!v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@.]+$/.test(v.trim()) ? '' : 'Escreva um e-mail, como contato@lojinha.com.br.'))
    }
    wrong.forEach(([t, m], n) => {
      const box = t.closest('.pn-say, .pn-attrs') ?? t.closest('.pn-rule, .pn-f'), old = box.matches('.pn-say, .pn-attrs') ? box.nextElementSibling : box.lastElementChild
      if (old?.matches('.co-err') && old.textContent === m) return t.setAttribute('aria-describedby', old.id)
      const p = Object.assign(document.createElement('p'), { className: 'co-err', id: `wrong-${n}`, textContent: m })
      if (!box.matches('.pn-say, .pn-attrs')) box.append(p)
      else { let at = box; while (at.nextElementSibling?.matches('.co-err')) at = at.nextElementSibling; at.after(p) }
      t.setAttribute('aria-describedby', p.id)
    })
    return wrong.length > 0
  }

  // the focus goes with the item that moved, or to what is left when its button is gone
  const kept = (q) => document.activeElement === document.body && $(q)?.focus({ preventScroll: true })
  const climb = (k, by) => { const way = (a) => $(`[data-act=rk-${a}][data-k="${k + by}"]:not(:disabled)`), a = by < 0 ? ['up', 'down'] : ['down', 'up']; ranking.splice(k + by, 0, ranking.splice(k, 1)[0]); render(); (way(a[0]) ?? way(a[1])).focus({ preventScroll: true }) }
  const act = {
    role: (d) => { const v = d.k || !ownerOnly.includes(st.view) ? st.view : 'pedidos'; location.hash = `${v}${d.k ? '-dona' : ''}` },
    theme: () => { const r = document.documentElement; r.dataset.theme = r.dataset.theme === 'dark' ? 'light' : 'dark' },
    acc: (d, e, b) => { const on = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', on); b.nextElementSibling.hidden = !on },
    demo: (d, e) => { e.preventDefault(); toast('Fora do protótipo.') },
    tab: (d) => { st.tab = d.k; st.ask = null; render() },
    itab: (d) => { st.itab = d.k; sortBag(); st.sel = ''; render() },
    'bag-x': () => { const f = $('#bag-find'); f.value = st.find = ''; bag(); f.focus() },
    'see-all': () => { st.find = ''; st.itab = 'all'; sortBag(); st.sel = ''; render(); $('.pn-btabs button').focus({ preventScroll: true }) },
    sel: (d) => { st.sel = d.id; st.sheet = true; render(); if (phone()) { $('.pn-sheet').classList.add('is-in'); $('.pn-sheet-x').focus({ preventScroll: true }) } },
    close: () => { st.sheet = false; render(); $(`.pn-cell[data-id="${st.sel}"]`)?.focus({ preventScroll: true }) },
    'site-menu': (d, e, b) => { const on = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', on); b.setAttribute('aria-label', on ? 'Fechar o menu' : 'Abrir o menu'); $('.it-mnav').hidden = !on },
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
    // the checkout's two fields, with its words and its errors (checkForm): the nick is always typed twice
    nick: (d) => { const o = orders.find((x) => x.n === +d.n); dialog(`<h2>Corrigir o nick do pedido ${o.n}</h2><p>Copie do jeito que o comprador escreveu no chat. A correção fica registrada na conversa.</p><div class="co-field"><label for="nk">Nick no DDTank</label><input class="co-in" id="nk" value="${esc(o.nick)}" maxlength="60" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="nk-e"><p class="co-err" id="nk-e" hidden></p></div><div class="co-field"><label for="nk2">Digite o nick de novo</label><input class="co-in" id="nk2" value="" maxlength="60" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="nk2-e"><p class="co-err" id="nk2-e" role="alert" hidden></p><p class="co-ok" id="nk2-ok" hidden>${ic('check', 16, 2.6)}<span>Os dois nicks estão iguais.</span></p></div><div class="pn-acts"><button class="pn-lbtn is-lg" data-ok>Salvar o nick</button><button class="pn-btn2" data-no>Cancelar</button></div>`, (v) => { if (v !== o.nick) { o.fixed = `Nick corrigido de ${o.nick} para ${v}`; o.nick = v; render(); toast(`Nick do pedido ${o.n} salvo.`) } }, () => {
      const [a, b] = ['#nk', '#nk2'].map((q) => $(q).value.trim())
      const wrong = !a ? ['#nk', 'Digite o nick do personagem.'] : !b ? ['#nk2', 'Digite o nick de novo, igual ao de cima.'] : a !== b ? ['#nk2', 'Os dois nicks precisam ser iguais.'] : null
      nickState(wrong)
      if (wrong) $(wrong[0]).focus()
      return !wrong
    })
      $('#nk').oninput = $('#nk2').oninput = () => nickState(null) },
    delivered: (d) => { const o = orders.find((x) => x.n === +d.n); dialog(`<h2>Marcar o pedido ${o.n} como entregue?</h2><p>Normalmente é o comprador que confirma. Use quando ele avisou por outro lugar que recebeu.</p><div class="pn-acts"><button class="pn-lbtn is-lg" data-ok>Marcar como entregue</button><button class="pn-btn2" data-no>Cancelar</button></div>`, () => { o.st = 'delivered'; render(); toast(`Pedido ${o.n} entregue.`) }) },
    less: (d) => { const i = byId(d.id); setStock(i, i.stock - 1); render() }, more: (d) => { const i = byId(d.id); setStock(i, i.stock + 1); render() },
    on: (d) => { const i = byId(d.id); i.on = !i.on; render(); toast(i.on ? `${i.name} voltou para a loja.` : `${i.name} saiu da loja.`, () => (i.on = !i.on), i.on ? 'Voltou para a loja.' : 'Saiu da loja.') },
    'f-less': () => { const f = $('#f-s'); f.value = Math.max(0, +f.value - 1); formCard() }, 'f-more': () => { const f = $('#f-s'); f.value = +f.value + 1; formCard() },
    'f-on': (d, e, b) => { const on = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', on); $('span', b).textContent = on ? 'Na loja' : 'Escondido' },
    'attr-add': () => { const w = $('.pn-attr')?.parentNode; st.attrs.push(['', '']); render(); w && $(`[data-a="${st.attrs.length - 1}-0"]`).focus() }, 'attr-x': (d) => { st.attrs.splice(+d.k, 1); render(); kept('[data-act=attr-add]') },
    'more-people': () => { const n = st.people; st.people += 50; render(); $(`.pn-ppl li:nth-child(${n + 1}) :is(select, button)`)?.focus() },
    text: (d) => { st.text = d.k; render() },
    // Title and list take whole lines, with the blank line the page needs around them. What was put in stays selected, to type over.
    md: (d) => {
      const t = $('[data-md]'), v = t.value, a = t.selectionStart, b = t.selectionEnd, mark = { title: '## ', list: '- ' }[d.k]
      const put = (from, to, before, text, after, skip) => { t.setRangeText(before + text + after, from, to); t.setSelectionRange(from + before.length + skip, from + before.length + text.length - (mark ? 0 : skip)) }
      if (!mark) put(a, b, '', `**${v.slice(a, b) || 'texto'}**`, '', 2)
      else {
        const from = v.slice(0, a).lastIndexOf('\n') + 1, to = (v + '\n').indexOf('\n', b), line = v.slice(from, to), add = a === b
        const lines = add ? [mark + (d.k === 'list' ? 'item' : 'Título')] : line.split('\n').filter((x) => x.trim()).map((x) => mark + x.replace(/^(- |#+ )/, ''))
        const top = v.slice(0, add && line.trim() ? to : from).trimEnd(), end = v.slice(to).trimStart(), list = d.k === 'list'
        put(top.length, v.length - end.length, !top ? '' : list && /(^|\n)- [^\n]*$/.test(top) ? '\n' : '\n\n', lines.join('\n'), !end ? '' : !list || end.startsWith('- ') ? '\n' : '\n\n', mark.length)
      }
      t.focus(); t.dispatchEvent(new Event('input', { bubbles: true }))
    },
    publish: () => { const t = texts[st.text]; t.v++; t.live = t.md; render(); toast(`${t.name}: versão ${t.v} publicada.`) },
    'rk-up': (d) => climb(+d.k, -1), 'rk-down': (d) => climb(+d.k, 1),
    'rk-x': (d) => { const k = +d.k, [id] = ranking.splice(k, 1); render(); kept('[data-rk]'); toast(`${byId(id).name} saiu da lista.`, () => ranking.splice(k, 0, id)) }, 'rk-add': () => { ranking.push($('[data-rk]').value); render() },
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
    if (t.matches(nums)) fit()
    if ('find' in d) { const q = norm(t.value.trim()); document.querySelectorAll(':is(.pn-list, .pn-ppl, .pn-team) li').forEach((li) => (li.style.display = norm(li.dataset.name ?? li.textContent).includes(q) ? '' : 'none')); const left = [...document.querySelectorAll('[data-group]')].map((g) => (g.hidden = ![...g.querySelectorAll('li')].some((li) => !li.style.display))); if (left.length) $('[data-none]').hidden = !left.every(Boolean) }
    if (d.a) { const [n, k] = d.a.split('-'); st.attrs[n][k] = t.value }
    if ('bag' in d) { st.find = t.value.trim(); bag() } // the field itself is not drawn again: the phone's keyboard would close
    if ('md' in d) { const x = texts[st.text]; x.md = t.value; $('[data-doc]').innerHTML = md(t.value); $('[data-act=publish]').disabled = x.md === x.live }
    if (d.firm) { firm[d.firm] = t.value.trim(); $('[data-foot]').innerHTML = footLine() }
    if (d.store && +t.value > 0) { store[d.store] = +t.value; document.querySelectorAll('[data-opens]').forEach((e) => (e.textContent = store.opens)) }
    if (t.closest('[data-edit]') && t.name) formCard()
  })
  document.addEventListener('change', (e) => {
    const t = e.target, d = t.dataset
    if (d.price) { const i = byId(d.price), was = i.cents, c = cents(t.value), no = noPrice(c); if (no) { t.value = num(was); return toast(no) } i.cents = c; t.value = num(c); if (c !== was) { render(); toast(`${i.name}: preço de ${brl(was)} para ${brl(c)}.`, () => (i.cents = was), `Preço de ${brl(was)} para ${brl(c)}.`) } }
    if (d.stock) { setStock(byId(d.stock), +t.value); render() }
    if (d.store) { const c = d.store === 'min' ? cents(t.value) : whole(t.value); if (c >= 0) { store[d.store] = c; t.value = d.store === 'min' ? num(c) : c } }
    if (t.form?.querySelector('.co-err')) check(t.form)
    if (d.role) { const p = people[+d.role], was = p.role; p.role = t.value; render(); toast(`${p.name} agora é ${p.role}.`, () => (p.role = was)) }
  })
  document.addEventListener('submit', (e) => {
    e.preventDefault()
    if (e.target.matches('[data-chat]')) { const f = $('#pd-in'); if (!f.value.trim()) return; $('.pd-log').insertAdjacentHTML('beforeend', `<div class="pd-msg is-me"><div><p class="pd-bub">${esc(f.value)}</p><p class="pd-meta">Você, ${hm(NOW)}</p></div></div>`); f.value = ''; $('.pd-log').scrollTop = 1e6; return }
    if (check(e.target)) { const t = e.target.querySelector('[aria-invalid=true]'); t.focus({ preventScroll: true }); return t.scrollIntoView({ block: 'center' }) }
    toast(e.target.matches('[data-save-store]') ? 'Dados da loja salvos.' : e.target.dataset.edit === 'kit' ? 'Kit salvo.' : 'Item salvo.')
  })
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && st.sheet) act.close()
    if (e.key === 'Tab' && st.sheet && phone()) { const f = [...document.querySelectorAll('.pn-sheet :is(a, button:not(:disabled), input), #toast.on button')], n = f.indexOf(document.activeElement); if (e.shiftKey ? n <= 0 : n === f.length - 1) { e.preventDefault(); f.at(e.shiftKey ? -1 : 0).focus() } }
    if (e.key === 'Enter' && 'line' in e.target.dataset) e.preventDefault()
    if (e.target.matches('.pn-num input, .pn-step input') && e.key === 'Enter' && !e.target.form) e.target.blur()
    if (e.target.closest('.pn-grid')) walk(e) })
  matchMedia('(max-width: 899px)').addEventListener('change', () => st.view === 'itens' && render())
  // The phone's keyboard covers the bottom of the page: the sheet stands on it, with the field in sight.
  const screen = window.visualViewport
  const onScreen = () => {
    const lost = document.documentElement.clientHeight - screen.height, kb = screen.scale === 1 && lost > 150 // less than that is the browser's own bar
    document.documentElement.classList.toggle('is-typing', kb)
    document.documentElement.style.setProperty('--pn-kb', kb ? Math.max(0, lost - screen.offsetTop) + 'px' : '0px')
    document.documentElement.style.setProperty('--pn-vh', kb ? screen.height + 'px' : '100dvh')
    if (kb && st.sheet) document.activeElement?.closest('.pn-ctl')?.scrollIntoView({ block: 'center' })
    place()
  }
  screen?.addEventListener('resize', onScreen); screen?.addEventListener('scroll', onScreen)
  addEventListener('resize', () => { trim(); place() })
  addEventListener('hashchange', route)
  route()
}
