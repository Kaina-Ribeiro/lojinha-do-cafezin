// One kit (task 1.6): Kit.dc.html from 600 px, KitCelular.dc.html below. An unknown or inactive
// slug, or a single item's, answers 404 with the site's not-found page.
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { KitDetail } from '@/features/catalog/components/KitDetail'
import { ProductData } from '@/features/catalog/components/ProductData'
import { itemHref, itemSummary } from '@/features/catalog/domain/item-page'
import { getItemPage, getMoreItems } from '@/features/catalog/server/item-page'
import { getCurrentGameServer } from '@/features/game-servers/server/queries'
import { ItemReviews } from '@/features/reviews/components/ItemReviews'
import { getItemReviews } from '@/features/reviews/server/queries'
import { deliveryTimeText } from '@/features/settings/domain/store-hours'
import { getSettings } from '@/features/settings/server/queries'
import { env } from '@/lib/env'
// Its screen's stylesheets, on top of index.css (src/styles/index.css says why).
import '@/styles/reviews.css'

/** Title and description from the kit's own data. */
export async function generateMetadata({ params }: PageProps<'/kit/[slug]'>): Promise<Metadata> {
  const [{ slug }, gameServer] = await Promise.all([params, getCurrentGameServer()])
  const kit = gameServer && (await getItemPage(gameServer.id, 'kit', slug))
  return kit
    ? {
        title: kit.name,
        description: itemSummary(kit),
        alternates: { canonical: itemHref(kit) },
      }
    : {}
}

/** The kit page. */
export default async function KitRoute({ params }: PageProps<'/kit/[slug]'>) {
  const [{ slug }, gameServer, settings] = await Promise.all([
    params,
    getCurrentGameServer(),
    getSettings(),
  ])
  const kit = gameServer && (await getItemPage(gameServer.id, 'kit', slug))
  if (!kit) notFound()
  const [more, list] = await Promise.all([getMoreItems(gameServer.id, kit), getItemReviews(kit.id)])
  return (
    <>
      <ProductData item={kit} siteUrl={env.siteUrl} />
      <KitDetail
        kit={kit}
        more={more}
        reviews={<ItemReviews kind="kit" count={kit.rating?.count ?? 0} {...list} />}
        deliveryTimeText={settings ? deliveryTimeText(settings) : ''}
      />
    </>
  )
}
