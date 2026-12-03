'use client'
// The chat of an open page: asks for what is new every 4 seconds while the page is visible, and sends
// messages. The rules that keep it from losing one are in ../domain/messages.ts.
import { useRouter } from 'next/navigation'
import { useEffect, useEffectEvent, useState } from 'react'
import { lastId, mergeMessages, type ChatMessage } from '../domain/messages'

/** How long after one answer the next question goes (decision 14). */
const POLL_MS = 4_000
/** A question without an answer is given up after this, and asked again. */
const TIMEOUT_MS = 15_000

/** Why a message was not sent [proposal], in the words of the checkout and the login. */
const FAILED = 'Não deu para enviar. Confira a internet e tente de novo.'
const TOO_MANY = 'Muitas mensagens seguidas. Espere um minuto e tente de novo.'

/**
 * The messages of the order. `page` and `pageNow` are what the server drew the page with; a step of the
 * order that arrives in the chat draws the page again. `send` answers null, or why it did not go.
 */
export function useChat(order: number, page: ChatMessage[], pageNow: string) {
  const router = useRouter()
  const [polled, setPolled] = useState<ChatMessage[]>([])
  const [sent, setSent] = useState<ChatMessage[]>([])
  const [polledNow, setPolledNow] = useState(pageNow)
  const address = `/api/orders/${order}/messages`

  const ask = useEffectEvent(async (signal: AbortSignal) => {
    const response = await fetch(`${address}?after=${lastId(page, polled)}`, {
      signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
    })
    // The login ended, or the account lost the order: the server draws what it may still see.
    if (response.status === 401 || response.status === 403) return router.refresh()
    if (!response.ok) return
    const answer = (await response.json()) as { messages: ChatMessage[]; now: string }
    if (signal.aborted) return
    setPolledNow(answer.now)
    if (answer.messages.length === 0) return
    setPolled((before) => mergeMessages(before, answer.messages))
    if (answer.messages.some((message) => message.author === 'system')) router.refresh()
  })

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    let running: AbortController | undefined
    function stop() {
      clearTimeout(timer)
      running?.abort()
    }
    async function run() {
      const own = (running = new AbortController())
      // Without a connection there is nothing to say: the next question brings what was missed.
      await ask(own.signal).catch(() => {})
      if (!own.signal.aborted) timer = setTimeout(run, POLL_MS)
    }
    function onVisibility() {
      stop()
      if (!document.hidden) void run()
    }
    if (!document.hidden) timer = setTimeout(run, POLL_MS)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      stop()
    }
  }, [])

  async function send(text: string): Promise<string | null> {
    try {
      const response = await fetch(address, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text }),
      })
      if (response.status === 201) {
        const { message } = (await response.json()) as { message: ChatMessage }
        setSent((before) => [...before, message])
        return null
      }
      if (response.status === 401 || response.status === 403) router.refresh()
      return response.status === 429 ? TOO_MANY : FAILED
    } catch {
      return FAILED
    }
  }

  return {
    messages: mergeMessages(page, polled, sent),
    /** The server's clock at the last answer. */
    now: polledNow > pageNow ? polledNow : pageNow,
    send,
  }
}
