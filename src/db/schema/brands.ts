import { sql } from "drizzle-orm";
import {
  check,
  customType,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType() {
    return "bytea";
  },
});

export const brands = pgTable(
  "brands",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    logoUrl: text("logo_url"),
    logoMimeType: text("logo_mime_type"),
    logoData: bytea("logo_data"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("brands_name_key").on(sql`lower(${table.name})`),
    uniqueIndex("brands_slug_key").on(table.slug),
    check(
      "brands_logo_mime_type_check",
      sql`${table.logoMimeType} is null or ${table.logoMimeType} = 'image/webp'`,
    ),
    check(
      "brands_logo_upload_data_check",
      sql`(${table.logoData} is null) = (${table.logoMimeType} is null)`,
    ),
  ],
);

export type Brand = typeof brands.$inferSelect;
export type NewBrand = typeof brands.$inferInsert;
