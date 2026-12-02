// Unit tests for formatBRL: prices are stored as whole cents and printed the Brazilian way.
import { describe, expect, it } from 'vitest'
import { brlParts, formatBRL } from './money'

describe('formatBRL', () => {
  const nbsp = ' ' // Intl puts a non-breaking space after "R$": the price never wraps

  it.each([
    [1800, `R$${nbsp}18,00`],
    [6999, `R$${nbsp}69,99`],
    [0, `R$${nbsp}0,00`],
    [100000, `R$${nbsp}1.000,00`],
    [123456789, `R$${nbsp}1.234.567,89`],
  ])('formats %i cents as %s', (cents, text) => expect(formatBRL(cents)).toBe(text))

  it.each([18.5, -1, NaN, Infinity])('rejects %s', (bad) =>
    expect(() => formatBRL(bad)).toThrow(RangeError),
  )
})

describe('brlParts', () => {
  it('splits a price into the currency, the whole reais and the cents, as the big prices show it', () => {
    expect(brlParts(1800)).toEqual({ currency: 'R$', whole: '18', cents: ',00' })
    expect(brlParts(4)).toEqual({ currency: 'R$', whole: '0', cents: ',04' })
    expect(brlParts(123456)).toEqual({ currency: 'R$', whole: '1.234', cents: ',56' })
  })

  it.each([0, 4, 250, 6999, 123456])('agrees with formatBRL for %i cents', (cents) => {
    const { currency, whole, cents: rest } = brlParts(cents)
    expect(`${currency} ${whole}${rest}`).toBe(formatBRL(cents))
  })

  it('rejects what formatBRL rejects', () => expect(() => brlParts(-1)).toThrow(RangeError))
})
