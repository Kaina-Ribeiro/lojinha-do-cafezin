// "Termos de compra" (task 5.2): the text the owner keeps in the settings.
import type { Metadata } from 'next'
import { LegalPage } from '@/features/legal/components/LegalPage'
import { legalPages } from '@/features/legal/domain/legal-pages'
import { getSettings } from '@/features/settings/server/queries'

const { title, lead } = legalPages.terms

export const metadata: Metadata = { title, description: lead }

/** The page of the terms of purchase. */
export default async function TermsRoute() {
  const settings = await getSettings()
  return (
    <LegalPage
      page="terms"
      markdown={settings?.termsText ?? null}
      updatedAt={settings?.termsUpdatedAt ?? null}
    />
  )
}
