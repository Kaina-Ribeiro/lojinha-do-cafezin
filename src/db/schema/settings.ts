// Table `settings`: the store values the owner changes without a programmer (dia 0,
// "configuracoes"). Exactly one row (id = 1), read through getSettings(); the seed writes the
// defaults agreed with the client (decisions 31 to 37 and 48 to 50). Global for every game server
// (decision 46).
import { sql } from 'drizzle-orm'
import { check, integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core'
import { timestamps } from './columns'

/** The single settings row. Legal texts carry a version so an order can keep the one accepted. */
export const settings = pgTable(
  'settings',
  {
    id: integer().primaryKey().default(1),
    /** "Entrega em até 30 minutos, das 9h às 23h. Fora desse horário, a partir das 9h." */
    deliveryTimeText: text().notNull(),
    minOrderCents: integer().notNull(),
    pixExpiryMinutes: integer().notNull(),
    /** Days after `shipped` until an order becomes `delivered` by itself (decision 50). */
    autoConfirmDays: integer().notNull(),
    /** "todos os dias, das 9h às 23h" */
    businessHours: text().notNull(),
    /**
     * The same hours for the code: the chat shows the notice below outside them. Every day, São Paulo
     * time. Change them together with the two texts.
     */
    opensAtHour: integer().notNull().default(9),
    closesAtHour: integer().notNull().default(23),
    /** Chat notice outside business hours: "Respondemos a partir das 9h" (decision 49). */
    offHoursNotice: text().notNull(),
    whatsappUrl: text(),
    discordUrl: text(),
    /** Footer data required by law (decision 37). */
    legalName: text(),
    legalTaxId: text(),
    legalCity: text(),
    legalEmail: text(),
    termsText: text(),
    termsVersion: integer(),
    termsUpdatedAt: timestamp({ withTimezone: true }),
    refundText: text(),
    refundVersion: integer(),
    refundUpdatedAt: timestamp({ withTimezone: true }),
    privacyText: text(),
    privacyVersion: integer(),
    privacyUpdatedAt: timestamp({ withTimezone: true }),
    ...timestamps,
  },
  () => [
    check('settings_single_row', sql`id = 1`),
    check('settings_min_order_cents_not_negative', sql`min_order_cents >= 0`),
    check('settings_pix_expiry_minutes_positive', sql`pix_expiry_minutes > 0`),
    check('settings_auto_confirm_days_positive', sql`auto_confirm_days > 0`),
    check(
      'settings_hours_of_one_day',
      sql`opens_at_hour >= 0 AND opens_at_hour < closes_at_hour AND closes_at_hour <= 24`,
    ),
  ],
)
