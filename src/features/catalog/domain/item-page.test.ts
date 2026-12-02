import { describe, expect, it } from 'vitest'
import {
  attributeRows,
  availableLabel,
  itemHref,
  itemSummary,
  moreItemsTitle,
  qualityLine,
} from './item-page'

const pearl = {
  quality: 'excellent' as const,
  level: 4,
  saleUnit: 'unidade',
  attributes: [
    { label: 'Tipo', value: 'Pérola' },
    { label: 'Efeito', value: 'aumenta o dano' },
  ],
}

describe('itemHref', () => {
  it('sends a kit to the kit page and the rest to the item page', () => {
    expect(itemHref({ kind: 'item', slug: 'dom-de-anjo' })).toBe('/item/dom-de-anjo')
    expect(itemHref({ kind: 'kit', slug: 'kit-bakufu' })).toBe('/kit/kit-bakufu')
  })
})

describe('attributeRows', () => {
  it('opens the tooltip on the page: quality, type, level, then the rest', () => {
    expect(attributeRows(pearl)).toEqual([
      { label: 'Qualidade', value: 'Excelente' },
      { label: 'Tipo', value: 'Pérola' },
      { label: 'Nível', value: '4' },
      { label: 'Efeito', value: 'aumenta o dano' },
    ])
  })
})

describe('the small texts', () => {
  it('names the quality, with the level when there is one', () => {
    expect(qualityLine('excellent', 4)).toBe('Excelente · Nv. 4')
    expect(qualityLine('epic', null)).toBe('Épico')
  })

  it('counts the units left', () => {
    expect(availableLabel(1)).toBe('disponível')
    expect(availableLabel(3)).toBe('disponíveis')
    expect(availableLabel(0)).toBe('disponíveis')
  })

  it('titles the row of other items', () => {
    expect(moreItemsTitle('Pérolas')).toBe('Mais pérolas à venda')
    expect(moreItemsTitle(null)).toBe('Mais itens à venda')
  })

  it('describes the item for search results with its own data', () => {
    expect(
      itemSummary({
        name: 'Pérola de Dano nível 4',
        priceCents: 1800,
        quality: 'excellent',
        sellerName: 'Neru',
      }),
    ).toBe(
      'Pérola de Dano nível 4 por R$ 18,00 no Pix. Qualidade: Excelente. Vendido por Neru. Chega no correio do jogo.',
    )
  })
})
