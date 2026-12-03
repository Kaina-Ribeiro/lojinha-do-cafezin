// What the chat shows (pure): the messages the server has and the ones this page is still sending, in days
// and groups.
import { dayText, isSameDay } from '@/lib/dates'
import { mergeMessages, type ChatMessage, type MessageAuthor, type NewMessage } from './messages'

/** A message this page sent. `sent` is the server's answer; `problem` is why it did not go. */
export type Outgoing = NewMessage & { problem: string | null; sent: ChatMessage | null }

export type ShownMessage = {
  /** The same from the first moment on the screen until the server has it. */
  key: string
  text: string
  createdAt: string
  state: 'sent' | 'sending' | 'failed'
  problem: string | null
}

/** Messages in a row of the same person; a step of the order is alone in its group. */
export type ChatGroup = { author: MessageAuthor; mine: boolean; messages: ShownMessage[] }

export type ChatDay = { label: string; groups: ChatGroup[] }

/** How long between two messages of the same person until the second one starts a new group. */
const GROUP_MS = 5 * 60_000

type Line = ShownMessage & { author: MessageAuthor; mine: boolean }

/**
 * Every message once, also when the server has it and this page does not know yet (its answer was lost, or
 * a poll was faster). The ones on their way come last, at the time `now`, written by `viewer`.
 */
function linesOf(
  messages: ChatMessage[],
  outbox: Outgoing[],
  viewer: MessageAuthor,
  now: string,
): Line[] {
  const keys = new Set(messages.map((message) => message.requestKey))
  return [
    ...messages.map((message) => ({
      key: message.requestKey ?? String(message.id),
      author: message.author,
      mine: message.mine,
      text: message.text,
      createdAt: message.createdAt,
      state: 'sent' as const,
      problem: null,
    })),
    ...outbox
      .filter((outgoing) => !keys.has(outgoing.requestKey))
      .map((outgoing) => ({
        key: outgoing.requestKey,
        author: viewer,
        mine: true,
        text: outgoing.text,
        createdAt: now,
        state: outgoing.problem === null ? ('sending' as const) : ('failed' as const),
        problem: outgoing.problem,
      })),
  ]
}

function continues(group: ChatGroup, line: Line): boolean {
  const last = group.messages.at(-1)!
  return (
    line.author !== 'system' &&
    line.author === group.author &&
    line.mine === group.mine &&
    // "Tentar de novo" and "Descartar" are under the message they speak of.
    last.state !== 'failed' &&
    Date.parse(line.createdAt) - Date.parse(last.createdAt) < GROUP_MS
  )
}

/** The whole chat. `messages` are the ones of the server, oldest first; `viewer` is who is reading. */
export function chatDays(
  messages: ChatMessage[],
  outbox: Outgoing[],
  viewer: MessageAuthor,
  now: string,
): ChatDay[] {
  const answered = outbox.flatMap(({ sent }) => (sent ? [sent] : []))
  const days: (ChatDay & { date: string })[] = []
  for (const line of linesOf(mergeMessages(messages, answered), outbox, viewer, now)) {
    let day = days.at(-1)
    if (!day || !isSameDay(day.date, line.createdAt)) {
      day = { date: line.createdAt, label: dayText(line.createdAt, now), groups: [] }
      days.push(day)
    }
    const { author, mine, ...message } = line
    const group = day.groups.at(-1)
    if (group && continues(group, line)) group.messages.push(message)
    else day.groups.push({ author, mine, messages: [message] })
  }
  return days.map(({ label, groups }) => ({ label, groups }))
}
