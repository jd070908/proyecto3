import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * Eventos agregados de intención de compra. No guardan datos personales,
 * IPs, sesiones ni contenido de conversaciones. Retención máxima: 90 días.
 */
export const orderIntents = pgTable(
  "order_intents",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    event: text("event").notNull(),
    itemCount: integer("item_count").notNull(),
    totalCents: integer("total_cents").notNull(),
    currency: text("currency").notNull().default("USD"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("order_intents_created_at_idx").on(table.createdAt),
    index("order_intents_event_created_at_idx").on(table.event, table.createdAt),
    check(
      "order_intents_event_check",
      sql`${table.event} in ('cart_validated', 'whatsapp_click')`,
    ),
    check("order_intents_item_count_positive", sql`${table.itemCount} >= 1`),
    check("order_intents_total_non_negative", sql`${table.totalCents} >= 0`),
    check("order_intents_currency_usd", sql`${table.currency} = 'USD'`),
  ],
);

export type OrderIntent = typeof orderIntents.$inferSelect;
export type NewOrderIntent = typeof orderIntents.$inferInsert;
