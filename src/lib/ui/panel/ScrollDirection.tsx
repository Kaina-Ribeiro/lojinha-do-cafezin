'use client'
// Tells the CSS that the page is going down: `is-going-down` on <html> while she scrolls down past the
// top, gone at the first scroll up. On a phone the panel's menu slides away then and leaves the "Salvar"
// alone at the bottom (panel-save.css); only a class changes, the slide is a `transform`.
// The "Salvar" takes the menu's place only while it floats (`is-stuck`): at the end of its form it stays
// where it is, over nothing that follows it.
import { useEffect } from 'react'

/** Below this the page counts as at the top: the menu stays. */
const TOP = 80
/** A smaller move is the finger shaking, not a direction. */
const STEP = 4
/** The height of the phone's menu (panel.css), the line the "Salvar" floats on. */
const MENU = 64

/** The box the "Salvar" floats in: its parent, or the first one up that draws a box. */
function boxOf(bar: HTMLElement) {
  let box = bar.parentElement
  while (box && getComputedStyle(box).display === 'contents') box = box.parentElement
  return box
}

export function ScrollDirection() {
  useEffect(() => {
    const root = document.documentElement
    let last = window.scrollY
    function onScroll() {
      const bar = document.querySelector<HTMLElement>('.pn-save:not(.is-free), .pn-dock')
      const box = bar && boxOf(bar)
      // Its box goes on below the menu's line: the bar floats there, it is not at its own place yet.
      if (bar && box)
        bar.classList.toggle('is-stuck', box.getBoundingClientRect().bottom > innerHeight - MENU)
      const now = window.scrollY
      if (Math.abs(now - last) < STEP) return
      root.classList.toggle('is-going-down', now > last && now > TOP)
      last = now
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      root.classList.remove('is-going-down')
    }
  }, [])
  return null
}
