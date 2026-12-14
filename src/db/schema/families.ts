import { sql } from "drizzle-orm";
import { pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

export const olfactoryFamilies = pgTable(
  "olfactory_families",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    description: text("description"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("families_name_key").on(sql`lower(${table.name})`),
    uniqueIndex("families_slug_key").on(table.slug),
  ],
);

export type OlfactoryFamily = typeof olfactoryFamilies.$inferSelect;
export type NewOlfactoryFamily = typeof olfactoryFamilies.$inferInsert;
