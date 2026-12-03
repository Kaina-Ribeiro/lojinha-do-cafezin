// Root layout: the one <html> element of the app, with the font, the theme, and the site header
// and footer around every page (task 1.4). Page bodies are built by the store tasks (1.5, 1.6).
import type { Metadata } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import { connection } from 'next/server'
import type { ReactNode } from 'react'
import { getAccountSummary } from '@/features/auth/server/session'
import { getSettings } from '@/features/settings/server/queries'
import { SiteFooter } from '@/features/shell/components/SiteFooter'
import { SiteHeader } from '@/features/shell/components/SiteHeader'
import { SitePage } from '@/features/shell/components/SitePage'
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
 * server's). The header shows who is logged in and the footer the store settings, so the layout renders on each request
 * (`connection()`): the Docker build has no database to read at build time.
 */
export default async function RootLayout({ children }: { children: ReactNode }) {
  await connection()
  const [settings, account] = await Promise.all([getSettings(), getAccountSummary()])

  return (
    <html
      lang="pt-BR"
      data-theme="light"
      className={plusJakartaSans.variable}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body>
        <SitePage>
          <a href="#conteudo" className="it-skip">
            Pular para o conteúdo
          </a>
          <SiteHeader account={account} />
          <main id="conteudo" tabIndex={-1}>
            {children}
          </main>
          <SiteFooter settings={settings} />
        </SitePage>
      </body>
    </html>
  )
}
