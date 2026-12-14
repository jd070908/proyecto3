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

import { brands } from "./brands";
import {
  concentrationEnum,
  genderEnum,
  productStatusEnum,
  productTypeEnum,
} from "./enums";
import { olfactoryFamilies } from "./families";

export const products = pgTable(
  "products",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    brandId: uuid("brand_id")
      .notNull()
      .references(() => brands.id, { onDelete: "restrict" }),
    familyId: uuid("family_id")
      .notNull()
      .references(() => olfactoryFamilies.id, { onDelete: "restrict" }),
    type: productTypeEnum("type").notNull(),
    gender: genderEnum("gender"),
    concentration: concentrationEnum("concentration"),
    notesTop: text("notes_top")
      .array()
      .notNull()
      .default(sql`ARRAY[]::text[]`),
    notesHeart: text("notes_heart")
      .array()
      .notNull()
      .default(sql`ARRAY[]::text[]`),
    notesBase: text("notes_base")
      .array()
      .notNull()
      .default(sql`ARRAY[]::text[]`),
    description: text("description"),
    status: productStatusEnum("status").notNull().default("draft"),
    featured: boolean("featured").notNull().default(false),
    version: integer("version").notNull().default(1),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("products_slug_key").on(table.slug),
    index("products_status_published_idx").on(table.status, table.publishedAt),
    index("products_brand_idx").on(table.brandId),
    index("products_family_idx").on(table.familyId),
    index("products_type_idx").on(table.type),
    index("products_featured_idx")
      .on(table.featured)
      .where(sql`${table.featured} = true`),
    check("products_version_positive", sql`${table.version} > 0`),
  ],
);

export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;
