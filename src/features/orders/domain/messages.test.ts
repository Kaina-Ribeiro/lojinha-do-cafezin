import { describe, expect, it } from 'vitest'
import { authorOf, cleanMessage, MAX_MESSAGE_LENGTH } from './messages'

describe('cleanMessage', () => {
  it('keeps what was typed, without the spaces at the ends', () => {
    expect(cleanMessage('  Oi, chegou?\nObrigado! \n')).toBe('Oi, chegou?\nObrigado!')
  })

  it('never changes HTML: it is text', () => {
    expect(cleanMessage('<b>oi</b> & tchau')).toBe('<b>oi</b> & tchau')
  })

  it('accepts from 1 to 1,000 characters', () => {
    expect(MAX_MESSAGE_LENGTH).toBe(1000)
    expect(cleanMessage('a')).toBe('a')
    expect(cleanMessage('a'.repeat(1000))).toHaveLength(1000)
    expect(cleanMessage(` ${'a'.repeat(1000)} `)).toHaveLength(1000)
    expect(cleanMessage('a'.repeat(1001))).toBeNull()
  })

  it.each([
    ['nothing', ''],
    ['only spaces', ' \n\t '],
    ['only invisible characters', '​⁠­'],
    ['a character Postgres cannot store', 'oi\u0000'],
    ['something that is not text', 12],
    ['a missing text', undefined],
  ])('refuses %s', (_name, value) => {
    expect(cleanMessage(value)).toBeNull()
  })
})

describe('authorOf', () => {
  const order = { buyerId: 'rafa', sellerUserId: 'neru' }

  it.each([
    ['the buyer', 'rafa', 'buyer', 'buyer'],
    ["the order's seller", 'neru', 'seller', 'seller'],
    ['the owner, as the store', 'cafe', 'owner', 'owner'],
    ['an owner who bought it, as the buyer', 'rafa', 'owner', 'buyer'],
    ['an owner who sells it, as the seller', 'neru', 'owner', 'seller'],
  ] as const)('%s', (_name, id, role, author) => {
    expect(authorOf({ id, role }, order)).toBe(author)
  })
})
