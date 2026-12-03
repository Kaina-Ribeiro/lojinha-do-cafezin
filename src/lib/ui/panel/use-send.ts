'use client'
// How a button of the panel asks the server for something.
import { startTransition, useState, useTransition } from 'react'

const OFFLINE = 'Não deu para enviar. Confira a internet e tente de novo.'

/**
 * `send(action, done)` runs a server action, one at a time, and `done` gets its answer together with the page
 * the server drew again. Without a connection nothing changes: `problem` says so, for <SendProblem>.
 */
export function useSend() {
  const [pending, startSending] = useTransition()
  const [problem, setProblem] = useState<string | null>(null)

  function send<Answer>(action: () => Promise<Answer>, done: (answer: Answer) => void) {
    if (pending) return
    setProblem(null)
    startSending(async () => {
      try {
        const answer = await action()
        startTransition(() => done(answer))
      } catch (error) {
        // What fetch() throws when the connection drops. Anything else, the redirect included, goes on.
        if (!(error instanceof TypeError)) throw error
        startTransition(() => setProblem(OFFLINE))
      }
    })
  }
  return { pending, problem, send }
}
