'use client'
// "Itens à venda" (#vitrine): every item on sale as a card, filtered by the categories of the kit
// window, 12 at first and "Ver todos os N itens" for the rest (Main.dc.html script). Hovering a
// card opens its attributes window, on the left of the card when it would leave the grid.
//
// Item and kit pages arrive in task 1.6: cards are <a> without href until then. Ratings have no
// source before phase 5, so the card shows none.
import { useCallback, type MouseEvent } from 'react'
import type { HomeCard } from '@/features/catalog/server/home'
import {
  cardTag,
  qualityClass,
  qualityLabel,
  stockLine,
  tooltipLines,
} from '@/features/catalog/domain/card'
import { brlParts, formatBRL } from '@/lib/money'
import { ALL, countLabel, showcaseView } from '../domain/showcase'
import { SHOWCASE_ID, useShowcaseFilter } from './ShowcaseFilter'

/** The tooltip's width plus its gap (showcase.css), to know when it would leave the grid. */
const TIP_REACH = 246

function MailIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">
      <rect
        x="3"
        y="5.5"
        width="18"
        height="13"
        rx="2.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M4 7.5l8 5.5l8-5.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Card({ card, more, hidden }: { card: HomeCard; more: boolean; hidden: boolean }) {
  const facts = { ...card }
  const tag = cardTag(facts)
  const stock = stockLine(card.availableStock)
  const price = brlParts(card.priceCents)
  return (
    <a
      className={`icard vr${more ? ' is-more' : ''} ${qualityClass(card.quality)}`}
      hidden={hidden}
    >
      <span className="vr-tile parch">
        <span className="vr-q">
          <i />
          {qualityLabel(card.quality)}
        </span>
        {tag ? <span className="vr-tag">{tag}</span> : null}
        <span className="islot br hm-s-card">
          <span className="in">
            {card.image ? <img src={card.image.thumb} alt={card.name} /> : null}
          </span>
        </span>
      </span>
      <span className="vr-body">
        <span className="of-cat">{card.category.name}</span>
        <strong className="of-name">{card.name}</strong>
        <span className="of-seller">
          <span className="av">{card.sellerName.charAt(0)}</span>
          <strong>{card.sellerName}</strong>
        </span>
        <span className="of-foot">
          <span className="of-price">
            {card.separatePriceCents !== null ? (
              <span className="old">{formatBRL(card.separatePriceCents)}</span>
            ) : null}
            <span className="pr hm-pr-card">
              <span className="cur">{price.currency}</span>
              {price.whole}
              <span className="ct">{price.cents}</span>
            </span>
          </span>
          <span className="of-side">
            {stock ? (
              <span className={`stk ${stock.low ? 'low' : 'ok'}`}>
                <i />
                {stock.text}
              </span>
            ) : null}
            <span className="of-del">
              <MailIcon />
              Correio do jogo
            </span>
          </span>
        </span>
      </span>
      <span className="itip" role="tooltip">
        <b>{card.name}</b>
        <span className="tq">Qualidade: {qualityLabel(card.quality)}</span>
        {tooltipLines(facts).map((line) => (
          <span key={line.label}>
            {line.label}: <em>{line.value}</em>
          </span>
        ))}
        <span className="tf">Vendido por {card.sellerName}. Chega no correio do jogo.</span>
      </span>
    </a>
  )
}

/** The showcase section. */
export function Showcase({
  cards,
  categoryNames,
}: {
  cards: HomeCard[]
  categoryNames: Record<string, string>
}) {
  const { filter, showAll, clearFilter, revealAll } = useShowcaseFilter()
  const view = showcaseView(cards, filter, showAll)

  // The tooltip opens to the right; near the grid's right edge it flips left (`tip-l`).
  const placeTip = useCallback((event: MouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement
    const card = target.closest<HTMLElement>('.icard')
    const grid = event.currentTarget
    if (!card) return
    const flip =
      card.getBoundingClientRect().right + TIP_REACH > grid.getBoundingClientRect().right + 8
    card.classList.toggle('tip-l', flip)
  }, [])

  return (
    <section id={SHOWCASE_ID} className="vit hm-vit" data-f={filter} data-all={showAll ? '1' : '0'}>
      <div className="vhead">
        <div>
          <h2 className="hm-h2">Itens à venda</h2>
          <p className="hm-sub">
            Escolha uma categoria acima para filtrar. Passe o mouse sobre um item para ver qualidade
            e atributos.
          </p>
        </div>
        <div className="vright">
          <span className="vpill" hidden={filter === ALL}>
            <b>{categoryNames[filter] ?? ''}</b>
            <button
              type="button"
              aria-label="Tirar o filtro e ver todos os itens"
              onClick={clearFilter}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M6 6l12 12M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </span>
          <span className="vcount" aria-live="polite">
            {countLabel(view.matching)}
          </span>
        </div>
      </div>
      <div className="vgrid" hidden={view.matching === 0} onMouseOver={placeTip}>
        {view.items.map(({ card, shown }, index) => (
          <Card key={card.slug} card={card} more={index >= 12} hidden={!shown} />
        ))}
      </div>
      {view.moreButton ? (
        <div className="vmorebar">
          <button type="button" className="vmore" onClick={revealAll}>
            Ver todos os {cards.length} itens
          </button>
        </div>
      ) : null}
      <div className="vempty" hidden={view.matching !== 0}>
        <strong>Nenhum item desse tipo à venda agora.</strong>
        <span>Os vendedores repõem o estoque toda semana.</span>
        <button type="button" className="vchip all" onClick={clearFilter}>
          Ver todos os itens
        </button>
      </div>
    </section>
  )
}
