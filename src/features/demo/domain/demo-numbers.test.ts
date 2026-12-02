import { describe, expect, it } from 'vitest'
import { demoItems, demoKit, demoShowcaseItems } from './demo-data'
import { demoNumbers } from './demo-numbers'

const shown = [...demoShowcaseItems, demoKit]

describe('demoNumbers', () => {
  it('has a rating for each of the 24 cards of the prototype, and for nothing else', () => {
    expect(Object.keys(demoNumbers).sort()).toEqual(shown.map((item) => item.slug).sort())
    // The kit's outfit and hat have no card in the prototype, so no number either.
    expect(demoItems.map((item) => item.slug)).toContain('roupa-bakufu-feminino')
    expect(demoNumbers).not.toHaveProperty('roupa-bakufu-feminino')
  })

  it('has weekly sales for the 8 ranked items, falling with the position', () => {
    const ranked = shown
      .filter((item) => item.rankingPosition !== null)
      .sort((a, b) => a.rankingPosition! - b.rankingPosition!)
    expect(ranked.map((item) => demoNumbers[item.slug]!.week?.sales)).toEqual([
      41, 23, 19, 15, 12, 11, 9, 6,
    ])
    expect(Object.values(demoNumbers).filter((numbers) => numbers.week)).toHaveLength(8)
  })
})
