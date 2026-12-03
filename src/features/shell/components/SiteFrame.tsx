// The site's header and footer around a page: of every page of the store, and of the 404 of any address.
import { connection } from 'next/server'
import type { ReactNode } from 'react'
import { rolesThat } from '@/features/auth/domain/access'
import { getAccountSummary, getCurrentUser } from '@/features/auth/server/session'
import { getPanelCounts } from '@/features/orders/server/panel'
import { getSettings } from '@/features/settings/server/queries'
import { SiteFooter } from './SiteFooter'
import { SiteHeader, type PanelLink } from './SiteHeader'
import { SitePage } from './SitePage'

/** The way to the panel of who may open it, or null. */
async function panelLink(): Promise<PanelLink | null> {
  const user = await getCurrentUser()
  const may = (roles: readonly string[]) => user !== null && roles.includes(user.role)
  if (!may(rolesThat.usePanel)) return null
  return { toSend: (await getPanelCounts(user)).toSend, buysToo: may(rolesThat.createOrders) }
}

/**
 * The header shows who is logged in and the footer the store settings, so it renders on each request
 * (`connection()`): the Docker build has no database to read at build time.
 */
export async function SiteFrame({ children }: { children: ReactNode }) {
  await connection()
  const [settings, account, panel] = await Promise.all([
    getSettings(),
    getAccountSummary(),
    panelLink(),
  ])
  return (
    <SitePage>
      <a href="#conteudo" className="it-skip">
        Pular para o conteúdo
      </a>
      <SiteHeader account={account} panel={panel} />
      <main id="conteudo" tabIndex={-1}>
        {children}
      </main>
      <SiteFooter settings={settings} />
    </SitePage>
  )
}
