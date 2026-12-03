import { expect, it } from 'vitest'
import { clockText } from './countdown'

it.each([
  [900, '15:00'],
  [61, '01:01'],
  [9, '00:09'],
  [0, '00:00'],
  [-3, '00:00'],
  [6000, '100:00'],
])('%d seconds read %s', (seconds, text) => expect(clockText(seconds)).toBe(text))
