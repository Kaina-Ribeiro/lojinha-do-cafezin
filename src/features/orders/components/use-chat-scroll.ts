'use client'
// Where the chat is scrolled to: whoever is at the end follows the conversation, whoever scrolled up to
// read stays there.
import { useEffect, useLayoutEffect, useRef, type UIEvent } from 'react'

/** This close to the end is at the end. */
const NEAR_END = 40
/** A screen that loses this much height at once has a keyboard on it, not only the browser's bars. */
const KEYBOARD = 120

/** Give `log` and `onScroll` to the list, and `form` to the form with the field under it. */
export function useChatScroll() {
  const log = useRef<HTMLDivElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const atEnd = useRef(true)

  // After every drawing: the last message may be new, or have grown its buttons.
  useLayoutEffect(() => {
    const box = log.current
    if (box && atEnd.current) box.scrollTop = box.scrollHeight
  })

  useEffect(() => {
    const box = log.current!
    const observer = new ResizeObserver(() => {
      if (atEnd.current) box.scrollTop = box.scrollHeight
    })
    observer.observe(box)
    return () => observer.disconnect()
  }, [])

  // The phone's keyboard: the browser brings the text field into view, but may leave its frame and the
  // button behind the keyboard. The whole form goes right above it, with the last message on top.
  useEffect(() => {
    const screen = window.visualViewport
    if (!screen) return
    let height = screen.height
    function onResize() {
      const lost = height - screen!.height
      height = screen!.height
      const box = form.current
      if (lost < KEYBOARD || !box?.contains(document.activeElement)) return
      const hidden = box.getBoundingClientRect().bottom - (screen!.offsetTop + screen!.height)
      if (hidden > 0) window.scrollBy(0, hidden)
    }
    screen.addEventListener('resize', onResize)
    return () => screen.removeEventListener('resize', onResize)
  }, [])

  return {
    log,
    form,
    onScroll({ currentTarget: box }: UIEvent<HTMLDivElement>) {
      atEnd.current = box.scrollHeight - box.scrollTop - box.clientHeight < NEAR_END
    },
    /** Goes to the end with the next drawing, wherever the person was. */
    followEnd() {
      atEnd.current = true
    },
  }
}
