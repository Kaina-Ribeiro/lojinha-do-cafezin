// Money helpers. Prices live in the database as whole cents (integers) so that no rounding error
// ever reaches a total; this module turns them into the text the buyer reads.

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

/**
 * Formats a price in cents as Brazilian reais, e.g. `1800` → `"R$ 18,00"` (with a non-breaking
 * space, so the price never wraps).
 *
 * Throws a `RangeError` for anything that is not a whole, non-negative, safe number of cents:
 * printing a wrong price is worse than failing loudly.
 */
export function formatBRL(cents: number): string {
  if (!Number.isSafeInteger(cents) || cents < 0) {
    throw new RangeError(`formatBRL expects whole, non-negative cents; got ${cents}`)
  }
  return brl.format(cents / 100)
}
