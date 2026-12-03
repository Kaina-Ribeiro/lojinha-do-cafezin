// Dates on screen. The database keeps UTC; the store lives in São Paulo, also when the server or the
// buyer does not. Every function takes the date, and "now" when it needs one, so the server and the
// browser write the same words.

type DateValue = Date | string

const timeZone = 'America/Sao_Paulo'
const time = new Intl.DateTimeFormat('pt-BR', {
  timeZone,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})
const date = new Intl.DateTimeFormat('pt-BR', {
  timeZone,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

/** "14:02" */
export function timeText(value: DateValue): string {
  return time.format(new Date(value))
}

/** "12/11/2026" */
export function dateText(value: DateValue): string {
  return date.format(new Date(value))
}

/** Whether both are on the same day. */
export function isSameDay(a: DateValue, b: DateValue): boolean {
  return dateText(a) === dateText(b)
}

/** "Hoje", or the date. */
export function dayText(value: DateValue, now: DateValue): string {
  return isSameDay(value, now) ? 'Hoje' : dateText(value)
}

/** The hour of the day, from 0 to 23. */
export function hourOf(value: DateValue): number {
  return Number(timeText(value).slice(0, 2))
}
