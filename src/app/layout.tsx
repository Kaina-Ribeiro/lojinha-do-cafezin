// Root layout: the one <html> element of the app, with the font and the theme. What is around a page is of
// its part of the app: the site's header and footer ((site)/layout.tsx) or the panel (painel/layout.tsx).
import type { Metadata } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import type { ReactNode } from 'react'
import { scrollBootScript } from '@/features/shell/domain/scrolling'
import { themeBootScript } from '@/features/shell/domain/theme'
import '@/styles/index.css'

/**
 * Plus Jakarta Sans, the design system's only family, downloaded at build time and served from
 * this site by next/font (so the CSP needs no font origin). tokens.css names this variable first
 * in `--font-sans`.
 */
const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-plus-jakarta-sans',
})

/** Default page metadata; a page's own title reads "Pérola de Dano nível 4 | Lojinha do Cafezin". */
export const metadata: Metadata = {
  title: { default: 'Lojinha do Cafezin', template: '%s | Lojinha do Cafezin' },
}

/**
 * Wraps every page. The site is in Brazilian Portuguese, so `lang` is `pt-BR`. It opens light
 * (`data-theme="light"`); the inline script in <head> switches to the visitor's saved theme before
 * the first paint, hence `suppressHydrationWarning` on <html> (the attribute may differ from the
 * server's).
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="pt-BR"
      data-theme="light"
      className={plusJakartaSans.variable}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <script dangerouslySetInnerHTML={{ __html: scrollBootScript }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
