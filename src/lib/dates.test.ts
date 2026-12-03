import { expect, it } from 'vitest'
import { dateText, dayStart, dayText, hourOf, isSameDay, timeText } from './dates'

// 2026-12-04 02:30 UTC is still the 3rd, 23:30, in São Paulo.
const lateEvening = '2026-12-04T02:30:00Z'

it('writes the hour and the day of São Paulo, whatever the clock of the machine', () => {
  expect(timeText('2026-12-03T17:02:00Z')).toBe('14:02')
  expect(timeText('2026-12-03T03:05:00Z')).toBe('00:05')
  expect(timeText(lateEvening)).toBe('23:30')
  expect(dateText(lateEvening)).toBe('03/12/2026')
})

it('knows today and yesterday', () => {
  expect(isSameDay(lateEvening, '2026-12-03T12:00:00Z')).toBe(true)
  expect(isSameDay(lateEvening, '2026-12-04T12:00:00Z')).toBe(false)
  expect(dayText(lateEvening, '2026-12-03T12:00:00Z')).toBe('Hoje')
  expect(dayText(lateEvening, '2026-12-04T12:00:00Z')).toBe('Ontem')
  expect(dayText(lateEvening, '2026-12-05T12:00:00Z')).toBe('03/12/2026')
})

it('gives the hour of the day, from 0 to 23', () => {
  expect(hourOf('2026-12-03T03:59:59Z')).toBe(0)
  expect(hourOf('2026-12-03T12:00:00Z')).toBe(9)
  expect(hourOf(lateEvening)).toBe(23)
})

it('knows when the day began', () => {
  expect(dayStart(lateEvening).toISOString()).toBe('2026-12-03T03:00:00.000Z')
  expect(dayStart('2026-12-03T03:00:00Z').toISOString()).toBe('2026-12-03T03:00:00.000Z')
  expect(dayStart('2026-12-03T02:59:59.999Z').toISOString()).toBe('2026-12-02T03:00:00.000Z')
})
