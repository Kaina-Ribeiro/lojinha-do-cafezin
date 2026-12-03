/** The time left as "14:59"; below zero it stays "00:00". */
export function clockText(seconds: number): string {
  const left = Math.max(0, seconds)
  const two = (value: number) => String(value).padStart(2, '0')
  return `${two(Math.floor(left / 60))}:${two(left % 60)}`
}
