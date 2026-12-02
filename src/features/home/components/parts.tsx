// Small icons the home sections use. Prices, slots and stock lines are shared: src/lib/ui/.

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
