'use client'
// The theme button of the header and its menu (approved 11/12/2026): the round button shows the
// current theme's icon (sun, moon, filled moon) and opens a menu with Claro, Escuro and OLED, in the
// look of the account menu. The choice sets `data-theme` / `data-tone` on <html> and is remembered;
// the inline boot script (domain/theme.ts) applies it again on the next visit before the first
// paint. The three icons are drawn and shell.css shows the current one, so the icon is right even
// before React hydrates; the label and the ✓ follow once React reads the attributes.
//
// Keyboard (WAI-ARIA menu button): Enter, Space or ↓ open the menu on the chosen row, ↑ on the
// last; ↑ ↓ Home End move; Enter or Space choose; Esc closes; focus goes back to the button.
//
// A page that fails or calls notFound() arrives as an empty document that React draws in the
// browser, <html> included, and a script drawn by React does not run: there the menu applies
// the saved theme itself, before the paint.
import {
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
} from 'react'
import {
  THEMES,
  THEME_STORAGE_KEY,
  nextTheme,
  parseTheme,
  themeAttributes,
  themeLabel,
  themeOf,
  type Theme,
} from '../domain/theme'
import { CheckIcon, MoonFilledIcon, MoonIcon, SunIcon } from './icons'
import { useDismiss } from './use-dismiss'

/** Re-renders when anything (this menu, another tab's script) changes the theme of <html>. */
function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme', 'data-tone'],
  })
  return () => observer.disconnect()
}

function currentTheme(): Theme {
  const html = document.documentElement
  return themeOf(html.getAttribute('data-theme'), html.getAttribute('data-tone'))
}

/** The server always renders the default theme. */
function serverTheme(): Theme {
  return 'light'
}

/** Puts a theme on <html>. */
function applyTheme(theme: Theme) {
  const html = document.documentElement
  const { theme: dataTheme, tone } = themeAttributes(theme)
  html.setAttribute('data-theme', dataTheme)
  if (tone) html.setAttribute('data-tone', tone)
  else html.removeAttribute('data-tone')
}

const ICONS = { light: SunIcon, dark: MoonIcon, oled: MoonFilledIcon }

/** The theme button and its menu of three themes. */
export function ThemeMenu() {
  const theme = useSyncExternalStore(subscribe, currentTheme, serverTheme)
  const label = themeLabel(theme)
  const [open, setOpen] = useState(false)
  const menuId = useId()
  const boxRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const rowRefs = useRef<Partial<Record<Theme, HTMLButtonElement | null>>>({})
  const close = useCallback(() => setOpen(false), [])
  useDismiss(open, close, boxRef, buttonRef)

  useLayoutEffect(() => {
    try {
      applyTheme(parseTheme(localStorage.getItem(THEME_STORAGE_KEY)))
    } catch {
      // Storage blocked: the page stays in the theme it opened with.
    }
  }, [])

  /** Opens the menu with the focus on a row (the chosen one, unless the keys asked for another). */
  function openOn(row: Theme) {
    setOpen(true)
    // The rows are drawn but hidden until the next paint: focus them right after it.
    requestAnimationFrame(() => rowRefs.current[row]?.focus())
  }

  function choose(next: Theme) {
    applyTheme(next)
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // Storage blocked (private window): the theme still changes for this visit.
    }
    setOpen(false)
    buttonRef.current?.focus()
  }

  function onButtonKey(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      openOn(theme)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      openOn(THEMES[THEMES.length - 1]!.theme)
    }
  }

  function onRowKey(event: KeyboardEvent<HTMLButtonElement>, row: Theme) {
    const moves: Record<string, Theme | undefined> = {
      ArrowDown: nextTheme(row, 1),
      ArrowUp: nextTheme(row, -1),
      Home: THEMES[0]!.theme,
      End: THEMES[THEMES.length - 1]!.theme,
    }
    const target = moves[event.key]
    if (target) {
      event.preventDefault()
      rowRefs.current[target]?.focus()
    } else if (event.key === 'Tab') {
      close()
    }
  }

  return (
    <div className="tm-box" ref={boxRef}>
      <button
        ref={buttonRef}
        type="button"
        className="btn btn-theme it-thm"
        onClick={() => (open ? close() : openOn(theme))}
        onKeyDown={onButtonKey}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={label}
        title={label}
      >
        <SunIcon className="ic-sun" />
        <MoonIcon className="ic-moon" />
        <MoonFilledIcon className="ic-oled" />
      </button>
      <div id={menuId} className="tm-drop" role="menu" aria-label="Tema" hidden={!open}>
        {THEMES.map(({ theme: row, name }) => {
          const Icon = ICONS[row]
          return (
            <button
              key={row}
              ref={(node) => {
                rowRefs.current[row] = node
              }}
              type="button"
              role="menuitemradio"
              aria-checked={row === theme}
              tabIndex={-1}
              className="tm-op"
              onClick={() => choose(row)}
              onKeyDown={(event) => onRowKey(event, row)}
            >
              <Icon />
              <span>{name}</span>
              <CheckIcon className="tm-ck" />
            </button>
          )
        })}
      </div>
    </div>
  )
}
