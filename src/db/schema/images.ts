import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  customType,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { products } from "./products";

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType() {
    return "bytea";
  },
});

export const productImages = pgTable(
  "product_images",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    storageKey: text("storage_key").notNull(),
    url: text("url").notNull(),
    alt: text("alt").notNull(),
    position: integer("position").notNull().default(0),
    isPrimary: boolean("is_primary").notNull().default(false),
    mimeType: text("mime_type"),
    data: bytea("data"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("images_storage_key_key").on(table.storageKey),
    uniqueIndex("images_product_position_key").on(table.productId, table.position),
    uniqueIndex("images_one_primary_per_product")
      .on(table.productId)
      .where(sql`${table.isPrimary} = true`),
    index("images_product_position_idx").on(table.productId, table.position),
    check(
      "product_images_mime_type_check",
      sql`${table.mimeType} is null or ${table.mimeType} = 'image/jpeg'`,
    ),
    check(
      "product_images_upload_data_check",
      sql`(${table.data} is null) = (${table.mimeType} is null)`,
    ),
  ],
);

export type ProductImage = typeof productImages.$inferSelect;
export type NewProductImage = typeof productImages.$inferInsert;
