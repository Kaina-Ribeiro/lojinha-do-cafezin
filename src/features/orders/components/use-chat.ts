'use client'
// The messages the server has, on an open page: asks for what is new every 4 seconds while the page is
// visible. The rules that keep it from losing one are in ../domain/messages.ts.
import { useRouter } from 'next/navigation'
import { useEffect, useEffectEvent, useState } from 'react'
import { lastId, mergeMessages, type ChatMessage } from '../domain/messages'

/** How long after one answer the next question goes (decision 14). */
const POLL_MS = 4_000
/** A question without an answer is given up after this, and asked again. */
const TIMEOUT_MS = 15_000

/**
 * The messages of the order. `page` and `pageNow` are what the server drew the page with; a step of the
 * order that arrives in the chat draws the page again.
 */
export function useChat(order: number, page: ChatMessage[], pageNow: string) {
  const router = useRouter()
  const [polled, setPolled] = useState<ChatMessage[]>([])
  const [polledNow, setPolledNow] = useState(pageNow)

  const ask = useEffectEvent(async (signal: AbortSignal) => {
    const after = lastId(page, polled)
    const response = await fetch(`/api/orders/${order}/messages?after=${after}`, { signal })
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
    let stopped = document.hidden
    let timer: ReturnType<typeof setTimeout> | undefined
    let running: AbortController | undefined

    function stop() {
      stopped = true
      clearTimeout(timer)
      running?.abort()
    }
    async function run() {
      const own = (running = new AbortController())
      const tooLong = setTimeout(() => own.abort(), TIMEOUT_MS)
      // Without a connection there is nothing to say: the next question brings what was missed.
      await ask(own.signal).catch(() => {})
      clearTimeout(tooLong)
      // `own` is another one when the page was hidden and shown again meanwhile.
      if (!stopped && running === own) timer = setTimeout(run, POLL_MS)
    }
    function onVisibility() {
      stop()
      if (document.hidden) return
      stopped = false
      void run()
    }

    if (!stopped) timer = setTimeout(run, POLL_MS)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      stop()
    }
  }, [])

  return {
    messages: mergeMessages(page, polled),
    /** The server's clock at the last answer. */
    now: polledNow > pageNow ? polledNow : pageNow,
  }
}
