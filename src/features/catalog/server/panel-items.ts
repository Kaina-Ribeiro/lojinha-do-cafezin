import 'server-only'

// What the panel reads of the items and kits: a seller sees the own ones, the owner everyone's, always
// inside the current game server. Unlike the shop's reads, hidden and sold-out ones are here too.
import { and, asc, eq, ne, type SQL } from 'drizzle-orm'
import { alias } from 'drizzle-orm/pg-core'
import { db } from '@/db/client'
import { categories, items, kitPieces, sellers } from '@/db/schema'
import { AccessError, canEditItem, isOwner, rolesThat } from '@/features/auth/domain/access'
import type { User } from '@/features/auth/domain/account'
import { requireRole } from '@/features/auth/server/session'
import { getCurrentGameServer } from '@/features/game-servers/server/queries'
import type { Attribute, PieceRole, Quality } from '../domain/card'
import { KIT_CATEGORY } from '../domain/item-form'
import { toImage, type CatalogImage } from './cards'
import { availableStockSql, kitPiecesOf, separatePriceCentsSql } from './queries'

/** One line of the panel's list. Its state, the filters and the counters: ../domain/panel-items.ts. */
export type PanelItem = {
  id: number
  kind: 'item' | 'kit'
  name: string
  slug: string
  category: string
  quality: Quality
  level: number | null
  saleUnit: string | null
  sellerName: string
  priceCents: number
  /** The item's stock, or for a kit what its pieces allow. It may be 0 here. */
  availableStock: number
  active: boolean
  /** Its place in the owner's best sellers (`rankingOf`). */
  rankingPosition: number | null
  image: CatalogImage | null
}

/** An item that is, or may become, a piece of a kit. */
export type PieceItem = {
  id: number
  name: string
  quality: Quality
  priceCents: number
  stock: number
  active: boolean
  image: CatalogImage | null
}

/** Everything the edit page of an item or kit shows. */
export type PanelItemPage = PanelItem & {
  sellerId: number
  categorySlug: string
  attributes: Attribute[]
  imageKey: string | null
  /** A kit's pieces bought one by one; null for an item. */
  separatePriceCents: number | null
  pieces: (PieceItem & { role: PieceRole })[]
  /** The kits this item is a piece of. They go on selling it when it is hidden. */
  inKits: { id: number; name: string }[]
}

const columns = {
  id: items.id,
  kind: items.kind,
  name: items.name,
  slug: items.slug,
  category: categories.name,
  quality: items.quality,
  level: items.level,
  saleUnit: items.saleUnit,
  sellerName: sellers.name,
  priceCents: items.priceCents,
  availableStock: availableStockSql,
  active: items.active,
  rankingPosition: items.rankingPosition,
  imageKey: items.imageKey,
}

/** The items this person works with: the own ones, or everyone's for the owner. */
const itemsOf = (user: User): SQL | undefined =>
  isOwner(user) ? undefined : eq(sellers.userId, user.id)

/** The items and kits of the panel, in the order they were added. */
export async function getPanelItems(user: User | null): Promise<PanelItem[]> {
  const person = requireRole(user, rolesThat.usePanel)
  const gameServer = await getCurrentGameServer()
  if (!gameServer) return []
  const rows = await db
    .select(columns)
    .from(items)
    .innerJoin(categories, eq(categories.id, items.categoryId))
    .innerJoin(sellers, eq(sellers.id, items.sellerId))
    .where(and(eq(items.gameServerId, gameServer.id), itemsOf(person)))
    .orderBy(asc(items.id))
  return rows.map(({ imageKey, ...item }) => ({ ...item, image: toImage(imageKey) }))
}

/** One item or kit to edit. An AccessError for someone else's, and the same for one that does not exist. */
export async function getPanelItem(user: User | null, id: number): Promise<PanelItemPage> {
  const person = requireRole(user, rolesThat.usePanel)
  const gameServer = await getCurrentGameServer()
  if (!gameServer) throw new AccessError(403)
  const [row] = await db
    .select({
      sellerUserId: sellers.userId,
      item: {
        ...columns,
        sellerId: items.sellerId,
        categorySlug: categories.slug,
        attributes: items.attributes,
        separatePriceCents: separatePriceCentsSql,
      },
    })
    .from(items)
    .innerJoin(categories, eq(categories.id, items.categoryId))
    .innerJoin(sellers, eq(sellers.id, items.sellerId))
    .where(and(eq(items.gameServerId, gameServer.id), eq(items.id, id)))
  if (!row || !canEditItem(person, row)) throw new AccessError(403)
  const { item } = row
  const [pieces, inKits] = await Promise.all([
    item.kind === 'kit' ? kitPiecesOf(id) : [],
    item.kind === 'item' ? kitsWith(id) : [],
  ])
  return {
    ...item,
    image: toImage(item.imageKey),
    pieces: pieces.map((piece) => ({
      id: piece.id,
      role: piece.role,
      name: piece.name,
      quality: piece.quality,
      priceCents: piece.priceCents,
      stock: piece.stock,
      active: piece.active,
      image: toImage(piece.imageKey),
    })),
    inKits,
  }
}

function kitsWith(pieceId: number): Promise<{ id: number; name: string }[]> {
  const kit = alias(items, 'kit')
  return db
    .select({ id: kit.id, name: kit.name })
    .from(kitPieces)
    .innerJoin(kit, eq(kit.id, kitPieces.kitId))
    .where(eq(kitPieces.pieceId, pieceId))
    .orderBy(asc(kit.id))
}

/** The choices of the item form: the categories, and who sells the item when the owner adds one. */
export async function getItemFormOptions(user: User | null): Promise<{
  categories: { slug: string; name: string }[]
  sellers: { id: number; name: string }[]
}> {
  const person = requireRole(user, rolesThat.usePanel)
  const [allCategories, allSellers] = await Promise.all([
    db
      .select({ slug: categories.slug, name: categories.name })
      .from(categories)
      .where(ne(categories.slug, KIT_CATEGORY))
      .orderBy(asc(categories.sortOrder), asc(categories.id)),
    isOwner(person)
      ? db
          .select({ id: sellers.id, name: sellers.name })
          .from(sellers)
          .where(eq(sellers.active, true))
          .orderBy(asc(sellers.name), asc(sellers.id))
      : [],
  ])
  return { categories: allCategories, sellers: allSellers }
}

/**
 * What can be a piece of a kit: the items of one seller, hidden ones too. The kit is sold by who sells its
 * pieces, so editing one passes its `sellerId`; without it the owner gets the items of every seller.
 */
export async function getPieceOptions(
  user: User | null,
  sellerId?: number,
): Promise<(PieceItem & { sellerId: number; category: string })[]> {
  const person = requireRole(user, rolesThat.usePanel)
  const gameServer = await getCurrentGameServer()
  if (!gameServer) return []
  const rows = await db
    .select({
      id: items.id,
      sellerId: items.sellerId,
      name: items.name,
      quality: items.quality,
      category: categories.name,
      priceCents: items.priceCents,
      stock: items.stock,
      active: items.active,
      imageKey: items.imageKey,
    })
    .from(items)
    .innerJoin(categories, eq(categories.id, items.categoryId))
    .innerJoin(sellers, eq(sellers.id, items.sellerId))
    .where(
      and(
        eq(items.gameServerId, gameServer.id),
        eq(items.kind, 'item'),
        itemsOf(person),
        sellerId === undefined ? undefined : eq(items.sellerId, sellerId),
      ),
    )
    .orderBy(asc(items.name), asc(items.id))
  return rows.map(({ imageKey, ...item }) => ({ ...item, image: toImage(imageKey) }))
}
