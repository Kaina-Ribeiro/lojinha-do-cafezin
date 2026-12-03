'use client'
// The message of the panel: what was just done, at the bottom of the computer's screen and under the phone's
// header, where it never covers a button of the order. There is one, for every screen of the panel.
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

/** A message; with `undo` it has the button "Desfazer". */
export type ToastMessage = { text: string; undo?: () => void }

const ToastContext = createContext<(message: ToastMessage) => void>(() => {})

/** Shows a message, in the place of the one before. */
export const useToast = () => useContext(ToastContext)

/** Long enough to read, and longer when there is something to press. */
const READ_MS = 5_000
const UNDO_MS = 8_000

/** Goes around the panel (its layout), so a message outlives the screen that sent it. */
export function ToastProvider({ children }: { children: ReactNode }) {
  // The text stays while the message fades out.
  const [message, setMessage] = useState<ToastMessage>({ text: '' })
  const [shown, setShown] = useState(false)
  // It waits while the mouse or the focus is on it.
  const [held, setHeld] = useState(false)

  useEffect(() => {
    if (!shown || held) return
    const timer = setTimeout(() => setShown(false), message.undo ? UNDO_MS : READ_MS)
    return () => clearTimeout(timer)
  }, [message, shown, held])

  function show(next: ToastMessage) {
    setMessage(next)
    setHeld(false)
    setShown(true)
  }
  const { text, undo } = message
  return (
    <ToastContext value={show}>
      {children}
      <div
        className={shown ? 'pn-toast on' : 'pn-toast'}
        role="status"
        onMouseEnter={() => setHeld(true)}
        onMouseLeave={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={() => setHeld(false)}
      >
        <span>{text}</span>
        {undo ? (
          <button
            type="button"
            onClick={() => {
              setShown(false)
              undo()
            }}
          >
            Desfazer
          </button>
        ) : null}
      </div>
    </ToastContext>
  )
}
