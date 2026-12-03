// The store's delivery time and hours (pure): the sentences on screen and the time to send each order by.
// Both come from the same three numbers of `settings`, so what the store says and what the panel counts
// never differ.
import { dayStart } from '@/lib/dates'

type DateValue = Date | string

/** Every day, in São Paulo time: from 9 to 23 is `opensAtHour: 9, closesAtHour: 23`. */
export type StoreHours = { opensAtHour: number; closesAtHour: number }

/** The hours, and in how many minutes a paid order is sent. `Settings` fits. */
export type DeliveryTime = StoreHours & { deliveryMinutes: number }

const hoursText = ({ opensAtHour, closesAtHour }: StoreHours) =>
  `das ${opensAtHour}h às ${closesAtHour}h`

const neverCloses = ({ opensAtHour, closesAtHour }: StoreHours) =>
  opensAtHour === 0 && closesAtHour === 24

/** The promise to the buyer (decision 48). "A qualquer hora", of a store that never closes, is a proposal. */
export function deliveryTimeText(store: DeliveryTime): string {
  const { deliveryMinutes: minutes } = store
  const promise = `Entrega em até ${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`
  if (neverCloses(store)) return `${promise}, a qualquer hora.`
  return `${promise}, ${hoursText(store)}. Fora desse horário, a partir das ${store.opensAtHour}h.`
}

/** When the store answers, with weekends and holidays (decision 49). */
export function businessHoursText(store: StoreHours): string {
  return `todos os dias, ${hoursText(store)}`
}

/** What the chat says outside the hours (decision 49). */
export function offHoursNotice(store: StoreHours): string {
  return `Respondemos a partir das ${store.opensAtHour}h`
}

const MINUTE_MS = 60_000
const HOUR_MS = 60 * MINUTE_MS
const DAY_MS = 24 * HOUR_MS

/**
 * Until when an order paid at this time has to be sent. Only the minutes in which the store is open
 * count, because it promises nothing for the night (decision 31). An order paid outside the hours counts
 * from the next opening; one paid ten minutes before closing has those ten and the rest after the next
 * opening. So the time is always within the hours, and an order paid later never has to go first.
 */
export function sendBy(paidAt: DateValue, store: DeliveryTime): Date {
  const paid = new Date(paidAt).getTime()
  let left = store.deliveryMinutes * MINUTE_MS
  // Every day of São Paulo has 24 hours (see lib/dates).
  for (let day = dayStart(paidAt).getTime(); ; day += DAY_MS) {
    const closes = day + store.closesAtHour * HOUR_MS
    const from = Math.max(paid, day + store.opensAtHour * HOUR_MS)
    if (from + left <= closes) return new Date(from + left)
    left -= Math.max(0, closes - from)
  }
}

/** Whether an order not sent yet is past its time. */
export function isLate(sendByDate: DateValue, now: DateValue): boolean {
  return new Date(now) > new Date(sendByDate)
}
