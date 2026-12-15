import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import * as schema from "@/db/schema";

import { listPublishedFaqs } from "./queries";

const connectionString = process.env.TEST_DATABASE_URL;

if (!connectionString) {
  throw new Error("TEST_DATABASE_URL no está definida. Agrégala en .env.local.");
}

const client = postgres(connectionString, { prepare: false, max: 1 });
const db = drizzle(client, { schema });

async function resetDatabase() {
  await db.execute(sql`
    TRUNCATE TABLE
      audit_log,
      product_images,
      product_variants,
      products,
      brands,
      olfactory_families,
      faqs,
      session,
      account,
      verification,
      "user"
    RESTART IDENTITY CASCADE
  `);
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

describe("FAQ públicas", () => {
  it("devuelve solo publicadas ordenadas por posición y fecha", async () => {
    await db.insert(schema.faqs).values([
      {
        question: "Tercera",
        answer: "Respuesta tercera de prueba.",
        position: 3,
        isPublished: true,
      },
      {
        question: "Oculta",
        answer: "Respuesta oculta de prueba.",
        position: 0,
        isPublished: false,
      },
      {
        question: "Primera",
        answer: "Respuesta primera de prueba.",
        position: 1,
        isPublished: true,
        category: "Productos",
      },
      {
        question: "Segunda",
        answer: "Respuesta segunda de prueba.",
        position: 2,
        isPublished: true,
      },
    ]);

    const faqs = await listPublishedFaqs(db);

    expect(faqs.map((faq) => faq.question)).toEqual(["Primera", "Segunda", "Tercera"]);
    expect(faqs[0]).toMatchObject({ category: "Productos", position: 1 });
    expect(faqs.some((faq) => faq.question === "Oculta")).toBe(false);
  });

  it("devuelve vacío si no hay preguntas publicadas", async () => {
    await db.insert(schema.faqs).values({
      question: "Oculta",
      answer: "Respuesta oculta de prueba.",
      position: 0,
      isPublished: false,
    });

    expect(await listPublishedFaqs(db)).toEqual([]);
  });
});
