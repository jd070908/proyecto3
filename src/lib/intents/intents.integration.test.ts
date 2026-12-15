import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import * as schema from "@/db/schema";

import { getOrderIntentCutoff, recordOrderIntent } from "./intents";

const connectionString = process.env.TEST_DATABASE_URL;

if (!connectionString) {
  throw new Error("TEST_DATABASE_URL no está definida. Agrégala en .env.local.");
}

const client = postgres(connectionString, { prepare: false, max: 1 });
const db = drizzle(client, { schema });

async function resetDatabase() {
  await db.execute(sql`TRUNCATE TABLE order_intents RESTART IDENTITY CASCADE`);
}

beforeAll(async () => {
  await migrate(db, { migrationsFolder: "./drizzle" });
});

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await client.end();
});

describe("intents de compra", () => {
  const now = new Date("2026-12-15T12:00:00.000Z");

  it("registra eventos agregados sin datos personales", async () => {
    await recordOrderIntent(
      db,
      { event: "cart_validated", itemCount: 2, totalCents: 9000 },
      now,
    );
    await recordOrderIntent(
      db,
      { event: "whatsapp_click", itemCount: 1, totalCents: 4500 },
      now,
    );

    const rows = await db.select().from(schema.orderIntents);

    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({
      event: "cart_validated",
      itemCount: 2,
      totalCents: 9000,
      currency: "USD",
    });
    expect(rows[0]).not.toHaveProperty("ip");
    expect(rows[0]).not.toHaveProperty("email");
  });

  it("purga eventos con más de 90 días al registrar", async () => {
    const oldDate = new Date(now.getTime() - 91 * 24 * 60 * 60 * 1000);
    const recentDate = new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000);

    await db.insert(schema.orderIntents).values([
      {
        event: "cart_validated",
        itemCount: 1,
        totalCents: 1000,
        createdAt: oldDate,
      },
      {
        event: "cart_validated",
        itemCount: 1,
        totalCents: 2000,
        createdAt: recentDate,
      },
    ]);

    await recordOrderIntent(
      db,
      { event: "whatsapp_click", itemCount: 1, totalCents: 3000 },
      now,
    );

    const rows = await db.select().from(schema.orderIntents);
    expect(rows.map((row) => row.totalCents).sort((a, b) => a - b)).toEqual([2000, 3000]);
    expect(getOrderIntentCutoff(now).toISOString()).toBe(
      new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString(),
    );
  });

  it("rechaza entradas inválidas antes de tocar la base", async () => {
    await expect(
      recordOrderIntent(db, { event: "whatsapp_click", itemCount: 0, totalCents: 100 }),
    ).rejects.toThrow(RangeError);
    await expect(
      recordOrderIntent(db, { event: "whatsapp_click", itemCount: 1, totalCents: -1 }),
    ).rejects.toThrow(RangeError);
  });
});
