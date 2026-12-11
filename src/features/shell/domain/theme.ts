// The three themes (approved 11/12/2026): light, dark café and OLED. The site opens light; the
// theme button of the header opens a menu with the three, and the choice is kept in localStorage
// and applied by a tiny inline script before the first paint, so a dark visitor never sees a
// light flash (node_modules/next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md,
// "Themes"). OLED is the dark theme plus `data-tone="oled"` on <html> (tokens.css, OLED block).

/** The themes, in the menu's order; light is the default. */
export type Theme = 'light' | 'dark' | 'oled'

/** The menu's rows: the theme and its name on the screen. */
export const THEMES: readonly { theme: Theme; name: string }[] = [
  { theme: 'light', name: 'Claro' },
  { theme: 'dark', name: 'Escuro' },
  { theme: 'oled', name: 'OLED' },
]

/** localStorage key that remembers the visitor's choice. */
export const THEME_STORAGE_KEY = 'theme'

/** The stored value as a theme: only "dark" and "oled" count, anything else (or nothing) is light. */
export function parseTheme(value: string | null | undefined): Theme {
  return value === 'dark' || value === 'oled' ? value : 'light'
}

/** The theme <html> shows, read from its two attributes. */
export function themeOf(dataTheme: string | null, dataTone: string | null): Theme {
  if (dataTheme !== 'dark') return 'light'
  return dataTone === 'oled' ? 'oled' : 'dark'
}

/** The two attributes of <html> for a theme; `tone` null means the attribute is removed. */
export function themeAttributes(theme: Theme): { theme: 'light' | 'dark'; tone: 'oled' | null } {
  return { theme: theme === 'light' ? 'light' : 'dark', tone: theme === 'oled' ? 'oled' : null }
}

/** The theme's name on the screen. */
export function themeName(theme: Theme): string {
  return THEMES.find((row) => row.theme === theme)?.name ?? 'Claro'
}

/** The button's accessible name and tooltip: it says which theme is on, and that it opens the choice. */
export function themeLabel(current: Theme): string {
  return `Tema: ${themeName(current)}`
}

/** The theme the arrow keys move to in the menu, wrapping around. */
export function nextTheme(current: Theme, step: 1 | -1): Theme {
  const at = THEMES.findIndex((row) => row.theme === current)
  const index = (at + step + THEMES.length) % THEMES.length
  return THEMES[index]!.theme
}

/**
 * Inline script for <head>: sets `data-theme="dark"` (and `data-tone="oled"`) when the visitor
 * chose dark or OLED. It writes only fixed values (never the stored text) and swallows a blocked
 * localStorage (private windows, strict privacy settings), so the page then simply opens light.
 * ThemeMenu does the same for the documents that React draws in the browser (404 and error pages).
 */
export const themeBootScript = `try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(t==="dark"||t==="oled"){var h=document.documentElement;h.setAttribute("data-theme","dark");if(t==="oled")h.setAttribute("data-tone","oled")}}catch(e){}`
