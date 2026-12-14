import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { products } from "./products";

export const productVariants = pgTable(
  "product_variants",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    sizeMl: integer("size_ml").notNull(),
    priceCents: integer("price_cents").notNull(),
    stock: integer("stock").notNull().default(0),
    sku: text("sku").notNull(),
    isActive: boolean("is_active").notNull().default(true),
    version: integer("version").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("variants_sku_key").on(table.sku),
    uniqueIndex("variants_product_size_key").on(table.productId, table.sizeMl),
    index("variants_product_idx").on(table.productId),
    index("variants_price_idx").on(table.priceCents),
    index("variants_active_stock_idx").on(table.isActive, table.stock),
    check("variants_size_positive", sql`${table.sizeMl} > 0`),
    check("variants_price_non_negative", sql`${table.priceCents} >= 0`),
    check("variants_stock_non_negative", sql`${table.stock} >= 0`),
    check("variants_version_positive", sql`${table.version} > 0`),
  ],
);

export type ProductVariant = typeof productVariants.$inferSelect;
export type NewProductVariant = typeof productVariants.$inferInsert;
