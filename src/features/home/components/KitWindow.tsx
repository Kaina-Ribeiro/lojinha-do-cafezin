// The kit window (#cats): the leather frame with the kit's piece-by-piece animation, its prices,
// and the parchment of categories that filters the showcase (Main.dc.html; the phone version
// scales the same scene, home.css). Positions and timings of the scene are the approved ones.
//
// Pieces without a picture of their own (the demo's Roupa and Chapéu) show the matching crop of
// the kit's picture, as the artboard does [proposal, listed in the PR of task 1.5].
// "Ver o kit" leads to the kit page of task 1.6: an <a> without href until then.
import type { CSSProperties } from 'react'
import type { HomeCategory, HomeImage, HomeKit } from '@/features/catalog/server/home'
import { pieceRoleLabel, type PieceRole } from '@/features/catalog/domain/card'
import { formatBRL } from '@/lib/money'
import { CategoryButtons } from './CategoryButtons'
import { KitStage, Savings } from './KitMotion'
import { CheckIcon, Price, Slot } from './parts'

/** The three slots of the scene: top position, entry delay and flight delay (kit.css timings). */
const SLOTS = [
  { top: 0, d: '0.00s', f: '0.70s', line: 'M80 39 C 130 39, 140 178, 178 178', cy: 39 },
  { top: 128, d: '0.10s', f: '1.05s', line: 'M80 167 C 130 167, 140 178, 178 178', cy: 167 },
  { top: 256, d: '0.20s', f: '1.40s', line: 'M80 295 C 130 295, 140 178, 178 178', cy: 295 },
]

/** Where each piece sits in the kit picture (Main.dc.html): background size and position. */
const KIT_CROP: Record<PieceRole, { size: string; position: string }> = {
  outfit: { size: '300%', position: '30% 70%' },
  hat: { size: '320%', position: '33% 8%' },
  weapon: { size: 'cover', position: 'center' },
}

const SPARKS: [number, number][] = [
  [8, 128],
  [44, 104],
  [80, 92],
  [118, 112],
  [152, 134],
  [190, 122],
  [226, 100],
  [262, 88],
  [298, 108],
  [334, 140],
]

/** The well of a piece's slot: its own picture, or its crop of the kit's picture. */
function pieceWell(
  role: PieceRole,
  image: HomeImage | null,
  kitImage: HomeImage | null,
): CSSProperties {
  const own = image ?? null
  const source = own ?? kitImage
  if (!source) return {}
  const crop = own ? KIT_CROP.weapon : KIT_CROP[role]
  return {
    backgroundColor: '#000',
    backgroundImage: `url(${own ? own.thumb : source.full})`,
    backgroundRepeat: 'no-repeat',
    backgroundSize: crop.size,
    backgroundPosition: crop.position,
  }
}

function Scene({ kit }: { kit: HomeKit }) {
  const pieces = kit.pieces.slice(0, SLOTS.length)
  return (
    <div className="rs-ks hm-kfit">
      <div className="hm-kstage">
        <svg className="k-lines" aria-hidden="true" width="200" height="360" viewBox="0 0 200 360">
          {pieces.map((piece, index) => (
            <g key={piece.role + index}>
              <path d={SLOTS[index]!.line} className="hm-kline" />
              <circle cx="80" cy={SLOTS[index]!.cy} r="3" fill="var(--kit-node)" />
            </g>
          ))}
        </svg>
        {pieces.map((piece, index) => {
          const slot = SLOTS[index]!
          return (
            <span
              key={piece.role + index}
              className="k-slot"
              style={{ '--d': slot.d, '--f': slot.f, top: slot.top } as CSSProperties}
            >
              <Slot size="kit" well={pieceWell(piece.role, piece.image, kit.image)} />
              <span className="hm-kslot-l">{pieceRoleLabel(piece.role)}</span>
            </span>
          )
        })}
        <span className="k-prev">
          <Slot size="prev" tone="mg" src={kit.image?.full} alt={kit.name}>
            <span className="k-sheen" aria-hidden="true" />
          </Slot>
          <span className="k-ring" aria-hidden="true" />
          <span className="k-wave" aria-hidden="true" />
          <span className="k-wave k-wave2" aria-hidden="true" />
          <span className="k-sparks" aria-hidden="true">
            {SPARKS.map(([angle, radius]) => (
              <i
                key={angle}
                style={{ '--a': `${angle}deg`, '--r': `${radius}px` } as CSSProperties}
              />
            ))}
          </span>
          <span className="k-done" aria-hidden="true">
            <CheckIcon width={3.2} />
            Kit completo
          </span>
        </span>
        {pieces.map((piece, index) => (
          <span
            key={piece.role + index}
            className="k-dot"
            aria-hidden="true"
            style={
              {
                '--d': SLOTS[index]!.f,
                offsetPath: `path('${SLOTS[index]!.line}')`,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  )
}

/** The kit window with the categories; nothing when there is neither a kit nor a category. */
export function KitWindow({
  kit,
  categories,
}: {
  kit: HomeKit | null
  categories: HomeCategory[]
}) {
  if (!kit && categories.length === 0) return null
  return (
    <section id="cats" className="hm-cats-sec">
      <div className="kwin">
        {kit ? (
          <KitStage className="kitb kit1 kwood hm-kitb">
            <div className="hm-kgrid" aria-hidden="true" />
            <div className="k-light" aria-hidden="true" />
            <Scene kit={kit} />
            <div className="rs-kt hm-ktext">
              <span className="hm-kchip">Kit com {kit.pieces.length} peças, um pedido só</span>
              <h3>{kit.name}</h3>
              <div className="hm-kprices">
                <span className="hm-ksep">
                  <span>Separado</span>
                  <span>{formatBRL(kit.separatePriceCents)}</span>
                </span>
                <span className="hm-kin">
                  <span>No kit</span>
                  <Price cents={kit.priceCents} className="hm-pr-kit" />
                </span>
                {kit.separatePriceCents > kit.priceCents ? (
                  <span className="hm-ksave">
                    <Savings cents={kit.separatePriceCents - kit.priceCents} />
                  </span>
                ) : null}
              </div>
              <a className="btn btn-cta hm-kgo">Ver o kit</a>
            </div>
          </KitStage>
        ) : null}
        {categories.length > 0 ? (
          <CategoryButtons categories={categories} withKit={kit !== null} />
        ) : null}
        <span className="k-fr k-band" aria-hidden="true" />
        <span className="k-fr k-eo" aria-hidden="true" />
        <span className="k-fr k-ei" aria-hidden="true" />
        <span className="k-fr k-rv hm-rv-tl" aria-hidden="true" />
        <span className="k-fr k-rv hm-rv-tr" aria-hidden="true" />
        <span className="k-fr k-rv hm-rv-bl" aria-hidden="true" />
        <span className="k-fr k-rv hm-rv-br" aria-hidden="true" />
      </div>
    </section>
  )
}
