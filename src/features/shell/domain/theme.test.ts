// The theme rules: light unless the visitor chose dark or OLED, the menu's order and words, and the
// boot script that applies the saved choice before the first paint (run here against a fake
// document and localStorage).
import { describe, expect, it } from 'vitest'
import {
  THEMES,
  THEME_STORAGE_KEY,
  nextTheme,
  parseTheme,
  themeAttributes,
  themeBootScript,
  themeLabel,
  themeName,
  themeOf,
} from './theme'

/** Runs the boot script with `storage` as window.localStorage; returns the html attributes set. */
function boot(storage: { getItem(key: string): string | null }) {
  const attributes: Record<string, string> = {}
  const document = {
    documentElement: {
      setAttribute: (name: string, value: string) => {
        attributes[name] = value
      },
    },
  }
  new Function('document', 'localStorage', themeBootScript)(document, storage)
  return attributes
}

const stored = (value: string) => ({
  getItem: (key: string) => (key === THEME_STORAGE_KEY ? value : null),
})

describe('parseTheme', () => {
  it('knows the three themes', () => {
    expect(parseTheme('dark')).toBe('dark')
    expect(parseTheme('oled')).toBe('oled')
    expect(parseTheme('light')).toBe('light')
  })

  it('falls back to light for a missing, unknown or tampered value', () => {
    for (const value of [null, undefined, '', 'DARK', 'OLED', 'blue', '<script>']) {
      expect(parseTheme(value)).toBe('light')
    }
  })
})

describe('the menu', () => {
  it('lists Claro, Escuro and OLED, in that order', () => {
    expect(THEMES.map((row) => row.name)).toEqual(['Claro', 'Escuro', 'OLED'])
    expect(themeName('oled')).toBe('OLED')
  })

  it('the button says which theme is on', () => {
    expect(themeLabel('light')).toBe('Tema: Claro')
    expect(themeLabel('dark')).toBe('Tema: Escuro')
    expect(themeLabel('oled')).toBe('Tema: OLED')
  })

  it('the arrows move to the next row and wrap around', () => {
    expect(nextTheme('light', 1)).toBe('dark')
    expect(nextTheme('oled', 1)).toBe('light')
    expect(nextTheme('light', -1)).toBe('oled')
  })
})

describe('the attributes of <html>', () => {
  it('OLED is the dark theme plus the OLED tone', () => {
    expect(themeAttributes('light')).toEqual({ theme: 'light', tone: null })
    expect(themeAttributes('dark')).toEqual({ theme: 'dark', tone: null })
    expect(themeAttributes('oled')).toEqual({ theme: 'dark', tone: 'oled' })
  })

  it('reads them back', () => {
    for (const { theme } of THEMES) {
      const { theme: dataTheme, tone } = themeAttributes(theme)
      expect(themeOf(dataTheme, tone)).toBe(theme)
    }
    expect(themeOf('light', 'oled')).toBe('light')
    expect(themeOf(null, null)).toBe('light')
  })
})

describe('themeBootScript', () => {
  it('applies a saved dark theme to <html>', () => {
    expect(boot(stored('dark'))).toEqual({ 'data-theme': 'dark' })
  })

  it('applies a saved OLED theme as dark plus the OLED tone', () => {
    expect(boot(stored('oled'))).toEqual({ 'data-theme': 'dark', 'data-tone': 'oled' })
  })

  it('leaves the server default (light) alone when nothing or junk is stored', () => {
    expect(boot({ getItem: () => null })).toEqual({})
    expect(boot(stored('blue'))).toEqual({})
    expect(boot(stored('light'))).toEqual({})
  })

  it('never throws when storage is blocked', () => {
    const blocked = {
      getItem: () => {
        throw new Error('SecurityError')
      },
    }
    expect(() => boot(blocked)).not.toThrow()
    expect(boot(blocked)).toEqual({})
  })
})
