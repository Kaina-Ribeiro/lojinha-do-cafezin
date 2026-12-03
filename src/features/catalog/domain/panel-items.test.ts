// Unit tests of the panel's item list: the state of each one, the search and the counters.
import { expect, it } from 'vitest'
import { countItems, filterItems, itemState } from './panel-items'

const item = (name: string, category: string, availableStock: number, active = true) => ({
  name,
  category,
  availableStock,
  active,
})
const items = [
  item('Cupons, pacote com 1.000', 'Cupons', 100),
  item('Pérola de Dano nível 4', 'Pérolas', 3),
  item('Dom de Anjo', 'Evolução', 0),
  item('Baú de Cartão Tauren', 'Cartas', 0, false),
]
const names = (filter: Parameters<typeof filterItems>[1]) =>
  filterItems(items, filter).map((found) => found.name.split(' ')[0])

it('says the state; hidden comes before sold out', () => {
  expect(items.map(itemState)).toEqual(['onSale', 'low', 'soldOut', 'hidden'])
  expect(itemState({ active: true, availableStock: 5 })).toBe('low')
  expect(itemState({ active: true, availableStock: 6 })).toBe('onSale')
})

it('counts what each filter shows', () => {
  expect(countItems(items)).toEqual({ all: 4, onSale: 1, low: 1, soldOut: 1, hidden: 1 })
  expect(countItems([])).toEqual({ all: 0, onSale: 0, low: 0, soldOut: 0, hidden: 0 })
})

it('filters by state and searches name and category without accents', () => {
  expect(names({})).toHaveLength(4)
  expect(names({ state: 'hidden' })).toEqual(['Baú'])
  expect(names({ search: 'perola' })).toEqual(['Pérola'])
  expect(names({ search: ' NIVEL dano ' })).toEqual(['Pérola'])
  expect(names({ search: 'evolucao' })).toEqual(['Dom'])
  expect(names({ state: 'soldOut', search: 'cupons' })).toEqual([])
})
