// "Privacidade" (task 5.2): the text the owner keeps in the settings.
import type { Metadata } from 'next'
import { LegalPage } from '@/features/legal/components/LegalPage'
import { legalPages } from '@/features/legal/domain/legal-pages'
import { getSettings } from '@/features/settings/server/queries'

const { title, lead } = legalPages.privacy

export const metadata: Metadata = { title, description: lead }

/** The page of the privacy policy. */
export default async function PrivacyRoute() {
  const settings = await getSettings()
  return (
    <LegalPage
      page="privacy"
      markdown={settings?.privacyText ?? null}
      updatedAt={settings?.privacyUpdatedAt ?? null}
    />
  )
}
