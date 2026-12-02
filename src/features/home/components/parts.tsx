// Small pieces every home section uses: the big price ("R$" and cents smaller, the `pr` class),
// the item slot (`islot`), and the stock line. Server components (no state).
import type { CSSProperties } from 'react'
import { stockLine } from '@/features/catalog/domain/card'
import { brlParts } from '@/lib/money'

/** A price as the artboards draw it: `<span class="pr">` with "R$", the reais and ",00". */
export function Price({ cents, className = '' }: { cents: number; className?: string }) {
  const { currency, whole, cents: rest } = brlParts(cents)
  return (
    <span className={`pr ${className}`.trim()}>
      <span className="cur">{currency}</span>
      {whole}
      <span className="ct">{rest}</span>
    </span>
  )
}

/** Where a slot is used; home.css gives each one the artboard's size and corner radius. */
export type SlotSize = 'top' | 'row' | 'kit' | 'prev' | 'cat' | 'card'

/**
 * An item slot: the framed square around an item picture. `tone` is the medal frame (gold,
 * silver, bronze) or the showcase's bronze (`br`). Without a picture the well stays empty.
 */
export function Slot({
  size,
  tone,
  src,
  alt = '',
  well,
  children,
}: {
  size: SlotSize
  tone?: 'mg' | 'ms' | 'mb' | 'br'
  src?: string | null
  alt?: string
  /** Paints the well itself (the kit pieces cut out of the kit picture). */
  well?: CSSProperties
  children?: React.ReactNode
}) {
  return (
    <span className={['islot', `hm-s-${size}`, tone].filter(Boolean).join(' ')}>
      <span className="in" style={well}>
        {src ? <img src={src} alt={alt} /> : null}
        {children}
      </span>
    </span>
  )
}

/** "Em estoque", "Restam 3", "Resta 1", with its dot; nothing when sold out. */
export function Stock({ units }: { units: number }) {
  const line = stockLine(units)
  if (!line) return null
  return (
    <span className={`stk ${line.low ? 'low' : 'ok'}`}>
      <i />
      {line.text}
    </span>
  )
}

/** The arrow at the end of a ranking row. */
export function RowArrow() {
  return (
    <span className="row-go" aria-hidden="true">
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M9 6l6 6l-6 6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}

/** The search glass of the hero. */
export function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14zM20 20l-4-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** A check mark (order steps, "Kit completo"). */
export function CheckIcon({ size = 14, width = 3 }: { size?: number; width?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M5 12.5l4.5 4.5L19 7.5"
        fill="none"
        stroke="currentColor"
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** The store's mark (orange square with the shot's arc), as in the "Por que comprar aqui" card. */
export function BrandTile() {
  return (
    <svg width="48" height="48" className="hm-brand-tile" viewBox="0 0 40 40" aria-hidden="true">
      <rect x="0" y="0" width="40" height="40" rx="11" fill="var(--orange)" />
      <path
        d="M9 30Q17 6 31 19"
        fill="none"
        stroke="var(--ink-night)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray="0.1 4.6"
      />
      <circle cx="9" cy="30" r="3.2" fill="var(--ink-night)" />
      <circle cx="31.5" cy="20" r="2.6" fill="var(--ink-night)" />
    </svg>
  )
}
