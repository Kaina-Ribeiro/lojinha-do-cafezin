// Unit tests for formatBRL: prices are stored as whole cents and printed the Brazilian way.
import { describe, expect, it } from 'vitest'
import { formatBRL } from './money'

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
