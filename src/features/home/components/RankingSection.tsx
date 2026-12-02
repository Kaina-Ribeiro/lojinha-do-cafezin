// "Ranking dos mais vendidos" (#mais). The artboards draw it from sales: "41 vendidos na semana",
// up/down markers, ratings, a "Na semana" column. None of that has a source in phase 1 (orders
// arrive in phase 3, reviews in phase 5), so in `picks` mode, the owner's order (decision 52), the
// section shows only what is true: title, the level note, positions and medals, items, prices,
// stock, seller and the buttons. In `sales` mode it will add the weekly numbers back.
//
// Item pages and the catalog arrive in task 1.6: rows and buttons are <a> without href until then.
import type { HomeRanking, HomeRankingEntry } from '@/features/catalog/server/home'
import { priceNote } from '@/features/catalog/domain/card'
import { formatBRL } from '@/lib/money'
import { Price, RowArrow, Slot, Stock } from './parts'

const ROW_TONE: Record<number, 'ms' | 'mb'> = { 2: 'ms', 3: 'mb' }

/** The note every buyer must read first: items only reach characters from level 20. */
function LevelNote() {
  return (
    <p role="note" className="hm-note">
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" fill="none" stroke="var(--violet)" strokeWidth="1.8" />
        <path
          d="M12 11v6M12 7.6v.1"
          stroke="var(--violet)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
      <span>
        <strong>Antes de comprar:</strong> os itens só chegam em personagens{' '}
        <strong>nível 20 ou mais</strong>.
      </span>
    </p>
  )
}

/** The first place: the big card on the left (on top on phones). */
function TopCard({ entry, sales }: { entry: HomeRankingEntry; sales: boolean }) {
  return (
    <article className="card hm-top">
      <div className="hm-top-art">
        <span className="hm-top-badges">
          <span className="medal g hm-medal">{entry.position}º</span>
          {sales ? <span className="hm-top-tag">Mais vendido da semana</span> : null}
        </span>
        <Slot size="top" tone="mg" src={entry.image?.full} alt={entry.name} />
      </div>
      <div className="hm-top-body">
        <span className="hm-top-cat">
          <strong>{entry.category.name}</strong>
        </span>
        <h3>{entry.name}</h3>
        <span className="hm-top-meta">
          <span>
            Vendido por <strong>{entry.sellerName}</strong>
          </span>
        </span>
        <span className="hm-top-foot">
          <span className="hm-top-price">
            {entry.separatePriceCents !== null ? (
              <span className="old">{formatBRL(entry.separatePriceCents)}</span>
            ) : null}
            <Price cents={entry.priceCents} className="hm-pr-38" />
            <span className="hm-top-note">{priceNote(entry.saleUnit)}</span>
          </span>
          <a className="btn btn-cta hm-buy">Comprar agora</a>
        </span>
      </div>
    </article>
  )
}

/** One row of places 2 and below. */
function Row({ entry }: { entry: HomeRankingEntry }) {
  return (
    <a className="trow hm-row">
      <span className="rk">
        <strong>{entry.position}º</strong>
      </span>
      <Slot size="row" tone={ROW_TONE[entry.position]} src={entry.image?.thumb} alt={entry.name} />
      <span className="hm-row-m">
        <strong className="ell hm-row-n">{entry.name}</strong>
        <span className="meta">{entry.category.name}</span>
      </span>
      <span className="pc">
        {entry.separatePriceCents !== null ? (
          <span className="old">{formatBRL(entry.separatePriceCents)}</span>
        ) : null}
        <Price cents={entry.priceCents} className="hm-pr-row" />
        <Stock units={entry.availableStock} />
      </span>
      <RowArrow />
    </a>
  )
}

/** The ranking section; nothing at all when no item is ranked. */
export function RankingSection({ ranking }: { ranking: HomeRanking }) {
  const [top, ...rows] = ranking.entries
  if (!top) return null
  const sales = ranking.mode === 'sales'
  return (
    <section id="mais" className="hm-mais">
      <div className="hm-wrap">
        <div className="rs-rkh">
          <div>
            <h2 className="hm-h2">Ranking dos mais vendidos</h2>
          </div>
          <LevelNote />
        </div>
        <div className="rs-rk">
          <TopCard entry={top} sales={sales} />
          <div className="hm-rlist">
            {rows.length > 0 ? (
              <div className="thead hm-thead">
                <span>Posição</span>
                <span />
                <span>Item</span>
                <span>Preço</span>
                <span />
              </div>
            ) : null}
            {rows.map((entry) => (
              <Row key={entry.slug} entry={entry} />
            ))}
            <div className="hm-rfoot">
              <a className="lnk">Ver todos os itens</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
