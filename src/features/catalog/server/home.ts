import 'server-only'

// The home page reads (task 1.5): the showcase, the category row, the "Mais vendidos" ranking and
// the kit block. Each takes the game server (from getCurrentGameServer()) and is memoized only
// inside one request: there is no cache across requests, so a changed price shows on the next
// visit (docs/ARCHITECTURE.md, "Rendering and cache"). Numbers that have no source yet come back
// as null and are not shown: ratings (`reviews`, phase 5), weekly sales and the up/down marker
// (`orders`, phase 3).
import { and, asc, eq, inArray, isNotNull, sql } from 'drizzle-orm'
import { cache } from 'react'
import { db } from '@/db/client'
import { categories, items, kitPieces, sellers } from '@/db/schema'
import { imageUrl } from '@/features/media/server/images'
import type { Attribute, PieceRole, Quality } from '../domain/card'
import { availableStockSql, kitPiecesOf, separatePriceCentsSql } from './queries'

/** The two same-site URLs of a stored image. */
export type HomeImage = { thumb: string; full: string }

/** One card of the showcase (and the base of a ranking row). */
export type HomeCard = {
  id: number
  kind: 'item' | 'kit'
  slug: string
  name: string
  quality: Quality
  level: number | null
  saleUnit: string | null
  attributes: Attribute[]
  priceCents: number
  /** Units that can be bought now (a kit: its scarcest piece). Always above 0 here. */
  availableStock: number
  /** A kit's pieces bought one by one; null for an item. */
  separatePriceCents: number | null
  category: { slug: string; name: string }
  sellerName: string
  /** A kit's piece roles in display order; empty for an item. */
  pieceRoles: PieceRole[]
  /** Average rating: always null until reviews exist (phase 5). */
  rating: null
  image: HomeImage | null
}

/** A category of the home's row. */
export type HomeCategory = { slug: string; name: string; icon: string | null }

/** One row of the ranking. */
export type HomeRankingEntry = HomeCard & {
  position: number
  /** Units sold in the last 7 days: null until orders exist (phase 3). */
  weeklySales: null
  /** Up or down since last week: null until orders exist (phase 3). */
  movement: null
}

/**
 * The ranking. `picks`: the owner's order (`items.rankingPosition`, decision 52), shown while
 * there are no sales; `sales` arrives with orders in phase 3.
 */
export type HomeRanking = { mode: 'picks' | 'sales'; entries: HomeRankingEntry[] }

/** The kit block: the kit, its price against the pieces bought apart, and its pieces. */
export type HomeKit = {
  slug: string
  name: string
  priceCents: number
  separatePriceCents: number
  availableStock: number
  image: HomeImage | null
  pieces: { role: PieceRole; name: string; image: HomeImage | null }[]
}

const toImage = (key: string | null): HomeImage | null =>
  key ? { thumb: imageUrl(key, 'thumb'), full: imageUrl(key, 'full') } : null

/** Active, of this game server, and with at least one unit to buy now. */
const onSale = (gameServerId: number) =>
  and(eq(items.gameServerId, gameServerId), eq(items.active, true), sql`${availableStockSql} > 0`)

const cardColumns = {
  id: items.id,
  kind: items.kind,
  slug: items.slug,
  name: items.name,
  quality: items.quality,
  level: items.level,
  saleUnit: items.saleUnit,
  attributes: items.attributes,
  priceCents: items.priceCents,
  imageKey: items.imageKey,
  rankingPosition: items.rankingPosition,
  availableStock: availableStockSql,
  separatePriceCents: separatePriceCentsSql,
  categorySlug: categories.slug,
  categoryName: categories.name,
  sellerName: sellers.name,
}

/** The cards on sale matching `where`, in the order given, with each kit's piece roles. */
async function cards(where: ReturnType<typeof onSale>, order: 'showcase' | 'ranking') {
  const rows = await db
    .select(cardColumns)
    .from(items)
    .innerJoin(categories, eq(categories.id, items.categoryId))
    .innerJoin(sellers, eq(sellers.id, items.sellerId))
    .where(where)
    .orderBy(...(order === 'ranking' ? [asc(items.rankingPosition)] : []), asc(items.id))

  const kitIds = rows.filter((row) => row.kind === 'kit').map((row) => row.id)
  const roles = new Map<number, PieceRole[]>()
  if (kitIds.length > 0) {
    const pieces = await db
      .select({ kitId: kitPieces.kitId, role: kitPieces.role })
      .from(kitPieces)
      .where(inArray(kitPieces.kitId, kitIds))
      .orderBy(asc(kitPieces.sortOrder), asc(kitPieces.pieceId))
    for (const piece of pieces)
      roles.set(piece.kitId, [...(roles.get(piece.kitId) ?? []), piece.role])
  }

  return rows.map((row) => ({
    card: {
      id: row.id,
      kind: row.kind,
      slug: row.slug,
      name: row.name,
      quality: row.quality,
      level: row.level,
      saleUnit: row.saleUnit,
      attributes: row.attributes,
      priceCents: row.priceCents,
      availableStock: row.availableStock,
      separatePriceCents: row.separatePriceCents,
      category: { slug: row.categorySlug, name: row.categoryName },
      sellerName: row.sellerName,
      pieceRoles: roles.get(row.id) ?? [],
      rating: null,
      image: toImage(row.imageKey),
    } satisfies HomeCard,
    rankingPosition: row.rankingPosition,
  }))
}

/** Everything on sale in the game server, items and kits, in the order they were added. */
export const getHomeShowcase = cache(async (gameServerId: number): Promise<HomeCard[]> => {
  return (await cards(onSale(gameServerId), 'showcase')).map((entry) => entry.card)
})

/** The categories that have an active item in the game server, in their order. */
export const getHomeCategories = cache(async (gameServerId: number): Promise<HomeCategory[]> => {
  const rows = await db
    .select({ slug: categories.slug, name: categories.name, icon: categories.icon })
    .from(categories)
    .where(
      sql`exists (select 1 from ${items} where ${items.categoryId} = ${categories.id}
        and ${items.gameServerId} = ${gameServerId} and ${items.active} = true)`,
    )
    .orderBy(asc(categories.sortOrder), asc(categories.id))
  return rows.map((row) => ({ ...row, icon: row.icon ? imageUrl(row.icon, 'thumb') : null }))
})

/** The ranking: in phase 1 always the owner's picks (decision 52), on sale, in her order. */
export const getHomeRanking = cache(async (gameServerId: number): Promise<HomeRanking> => {
  const rows = await cards(and(onSale(gameServerId), isNotNull(items.rankingPosition)), 'ranking')
  return {
    mode: 'picks',
    entries: rows.map((row) => ({
      ...row.card,
      position: row.rankingPosition!,
      weeklySales: null,
      movement: null,
    })),
  }
})

/** The kit block: the first kit on sale in the game server, or null when there is none. */
export const getHomeKit = cache(async (gameServerId: number): Promise<HomeKit | null> => {
  const [kit] = await db
    .select({
      id: items.id,
      slug: items.slug,
      name: items.name,
      priceCents: items.priceCents,
      imageKey: items.imageKey,
      availableStock: availableStockSql,
      separatePriceCents: separatePriceCentsSql,
    })
    .from(items)
    .where(and(onSale(gameServerId), eq(items.kind, 'kit')))
    .orderBy(asc(items.id))
    .limit(1)
  if (!kit) return null
  const pieces = await kitPiecesOf(kit.id)
  return {
    slug: kit.slug,
    name: kit.name,
    priceCents: kit.priceCents,
    separatePriceCents: kit.separatePriceCents ?? 0,
    availableStock: kit.availableStock,
    image: toImage(kit.imageKey),
    pieces: pieces.map((piece) => ({
      role: piece.role,
      name: piece.name,
      image: toImage(piece.imageKey),
    })),
  }
})
