// The panel's item list (pure): the state of each item, and the filter the screen runs while the person
// types. The list is one seller's, some dozens of lines, so the page has all of it.
import { LOW_STOCK_MAX } from './card'
import { searchWords } from './filters'

/** "Escondido" comes first: a hidden item that ran out is hidden. `low` is the shop's "Restam 3". */
export type ItemState = 'onSale' | 'low' | 'soldOut' | 'hidden'

type Stocked = { active: boolean; availableStock: number }
type Listed = Stocked & { name: string; category: string }

export function itemState({ active, availableStock }: Stocked): ItemState {
  if (!active) return 'hidden'
  if (availableStock <= 0) return 'soldOut'
  return availableStock <= LOW_STOCK_MAX ? 'low' : 'onSale'
}

/** How many items each filter shows, whatever is in the search. */
export function countItems(items: readonly Stocked[]): Record<ItemState | 'all', number> {
  const counts = { all: items.length, onSale: 0, low: 0, soldOut: 0, hidden: 0 }
  for (const item of items) counts[itemState(item)] += 1
  return counts
}

/** The items in this state whose name or category has every word of the search, accents aside. */
export function filterItems<Item extends Listed>(
  items: readonly Item[],
  { state, search = '' }: { state?: ItemState; search?: string },
): Item[] {
  const words = searchWords(search)
  return items.filter((item) => {
    if (state && itemState(item) !== state) return false
    const text = searchWords(`${item.name} ${item.category}`).join(' ')
    return words.every((word) => text.includes(word))
  })
}

/** How many places the best sellers of the home have. */
export const MAX_RANKING = 8

/** The owner's best sellers in their order, and the items on the shop that may join them. */
export function rankingOf<Item extends { active: boolean; rankingPosition: number | null }>(
  items: readonly Item[],
): { ranked: Item[]; others: Item[] } {
  return {
    ranked: items
      .filter((item) => item.rankingPosition !== null)
      .sort((a, b) => a.rankingPosition! - b.rankingPosition!),
    others: items.filter((item) => item.active && item.rankingPosition === null),
  }
}
