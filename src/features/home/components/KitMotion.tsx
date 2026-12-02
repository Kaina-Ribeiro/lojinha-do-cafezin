'use client'
// Motion of the kit window, as the script of Main.dc.html runs it:
// - KitStage: the approved piece-by-piece animation (kit.css) plays when a third of the window is
//   on screen (`pre` → `is-in`), and pauses when it leaves (`is-off`).
// - Savings: "Você economiza R$ 20,01" counts up from R$ 0,00 in 1.4 s when half of it shows.
// With "reduce motion" on, or without IntersectionObserver, both show their final state at once.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { savingsAt } from '../domain/showcase'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** The kit scene; adds the animation classes to its own element. */
export function KitStage({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const element = ref.current
    if (!element || reducedMotion() || !('IntersectionObserver' in window)) return
    const classes = element.classList
    classes.add('pre')
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return
        if (entry.isIntersecting) {
          classes.remove('pre', 'is-off')
          classes.add('is-in')
        } else if (classes.contains('is-in')) {
          classes.add('is-off')
        }
      },
      { threshold: 0.35 },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}

/** "Você economiza …", counting up once when it comes into view. */
export function Savings({ cents }: { cents: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  // The server renders the final amount, so the text is right without JavaScript.
  const [progress, setProgress] = useState(1)
  useEffect(() => {
    const element = ref.current
    if (!element || reducedMotion() || !('IntersectionObserver' in window)) return
    let frame = 0
    // Starts from zero only if it is not on screen yet; otherwise the visitor already read it.
    const startsVisible = element.getBoundingClientRect().top < window.innerHeight
    if (startsVisible) return
    setProgress(0)
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        observer.disconnect()
        const start = performance.now()
        const step = (now: number) => {
          const p = Math.min(1, (now - start) / 1400)
          setProgress(p)
          if (p < 1) frame = requestAnimationFrame(step)
        }
        frame = requestAnimationFrame(step)
      },
      { threshold: 0.5 },
    )
    observer.observe(element)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])
  return <span ref={ref}>Você economiza {savingsAt(cents, progress)}</span>
}
