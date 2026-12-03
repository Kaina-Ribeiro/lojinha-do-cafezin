'use client'
// The messages this browser tab sent in the chat of an order. Each one is on the screen from the moment it
// is sent and stays there until the server has it or the person gives it up. It lives outside the page, so
// leaving the order does not lose it, and in the tab's storage, so reloading (or logging in again) does
// not either: sending a message again with the same key never makes a second one.
import { useSyncExternalStore } from 'react'
import type { Outgoing } from '../domain/chat-view'
import { cleanMessage, type ChatMessage, type NewMessage } from '../domain/messages'

/** Why a message was not sent [proposal], in the words of the checkout and the login. */
const FAILED = 'Não deu para enviar. Confira a internet e tente de novo.'
const TOO_MANY = 'Muitas mensagens seguidas. Espere um minuto e tente de novo.'
/** A message without an answer is given up after this. */
const TIMEOUT_MS = 15_000

const NOTHING: Outgoing[] = []
const boxes = new Map<string, Outgoing[]>()
/** One message at a time, so they arrive in the order in which they were written. */
const queues = new Map<string, Promise<void>>()
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** What was not sent when the page was left. It may have arrived: the key says so when it goes again. */
function restore(box: string): Outgoing[] {
  try {
    const kept = JSON.parse(sessionStorage.getItem(box) ?? '[]') as NewMessage[]
    return kept
      .filter(({ text, requestKey }) => cleanMessage(text) !== null && Boolean(requestKey))
      .map(({ text, requestKey }) => ({ text, requestKey, problem: FAILED, sent: null }))
  } catch {
    return NOTHING
  }
}

function read(box: string): Outgoing[] {
  let list = boxes.get(box)
  if (!list) boxes.set(box, (list = restore(box)))
  return list
}

function write(box: string, list: Outgoing[]) {
  boxes.set(box, list)
  try {
    const waiting = list.filter((message) => !message.sent)
    if (waiting.length === 0) sessionStorage.removeItem(box)
    else {
      const kept = waiting.map(({ text, requestKey }) => ({ text, requestKey }))
      sessionStorage.setItem(box, JSON.stringify(kept))
    }
  } catch {
    // A browser that keeps nothing: the message is still on the screen.
  }
  listeners.forEach((listener) => listener())
}

const change = (box: string, requestKey: string, with_: Partial<Outgoing>) =>
  write(
    box,
    read(box).map((message) =>
      message.requestKey === requestKey ? { ...message, ...with_ } : message,
    ),
  )

async function post(order: number, message: NewMessage): Promise<Partial<Outgoing>> {
  try {
    const response = await fetch(`/api/orders/${order}/messages`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(message),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (response.status !== 201) return { problem: response.status === 429 ? TOO_MANY : FAILED }
    return { sent: ((await response.json()) as { message: ChatMessage }).message }
  } catch {
    return { problem: FAILED }
  }
}

/** The outbox of this order for who is reading it: two people may use the same tab, one after the other. */
export function useOutbox(order: number, viewer: string) {
  const box = `chat:${order}:${viewer}`
  const outbox = useSyncExternalStore(
    subscribe,
    () => read(box),
    () => NOTHING,
  )

  function deliver({ text, requestKey }: NewMessage) {
    const before = queues.get(box) ?? Promise.resolve()
    queues.set(
      box,
      before.then(async () => change(box, requestKey, await post(order, { text, requestKey }))),
    )
  }

  return {
    outbox,
    send(text: string) {
      const message = { text, requestKey: crypto.randomUUID() }
      write(box, [...read(box), { ...message, problem: null, sent: null }])
      deliver(message)
    },
    retry(requestKey: string) {
      const message = read(box).find((one) => one.requestKey === requestKey)
      if (!message?.problem) return
      change(box, requestKey, { problem: null })
      deliver(message)
    },
    discard(requestKey: string) {
      write(
        box,
        read(box).filter((message) => message.requestKey !== requestKey),
      )
    },
  }
}
