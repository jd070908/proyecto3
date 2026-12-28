import { randomUUID } from "node:crypto";

import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import * as schema from "./schema";

const connectionString = process.env.TEST_DATABASE_URL;

if (!connectionString) {
  throw new Error("TEST_DATABASE_URL no está definida. Agrégala en .env.local.");
}

const client = postgres(connectionString, { prepare: false, max: 1 });
const db = drizzle(client, { schema });

let brandId: string;
let familyId: string;

async function resetDatabase() {
  await db.execute(sql`
    TRUNCATE TABLE
      audit_log,
      order_intents,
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

  const [brand] = await db
    .insert(schema.brands)
    .values({ name: "Lattafa", slug: "lattafa" })
    .returning();

  const [family] = await db
    .insert(schema.olfactoryFamilies)
    .values({ name: "Oriental", slug: "oriental" })
    .returning();

  brandId = brand.id;
  familyId = family.id;
}

async function createProduct(
  overrides: Partial<typeof schema.products.$inferInsert> = {},
) {
  const [product] = await db
    .insert(schema.products)
    .values({
      name: "Oud Mood",
      slug: "oud-mood",
      brandId,
      familyId,
      type: "arabe",
      status: "published",
      ...overrides,
    })
    .returning();

  return product;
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

describe("constraints del catálogo", () => {
  it("rechaza precios, stock y tamaños inválidos", async () => {
    const product = await createProduct();

    await expect(
      db.insert(schema.productVariants).values({
        productId: product.id,
        sizeMl: 0,
        priceCents: 1000,
        sku: "BAD-SIZE",
      }),
    ).rejects.toThrow();

    await expect(
      db.insert(schema.productVariants).values({
        productId: product.id,
        sizeMl: 50,
        priceCents: -1,
        sku: "BAD-PRICE",
      }),
    ).rejects.toThrow();

    await expect(
      db.insert(schema.productVariants).values({
        productId: product.id,
        sizeMl: 50,
        priceCents: 1000,
        stock: -1,
        sku: "BAD-STOCK",
      }),
    ).rejects.toThrow();
  });

  it("rechaza slugs de producto duplicados", async () => {
    await createProduct();

    await expect(createProduct({ name: "Otro", slug: "oud-mood" })).rejects.toThrow();
  });

  it("rechaza SKU duplicado y tamaño duplicado por producto", async () => {
    const product = await createProduct();

    await db.insert(schema.productVariants).values({
      productId: product.id,
      sizeMl: 50,
      priceCents: 4500,
      sku: "LAT-OUD-50",
    });

    await expect(
      db.insert(schema.productVariants).values({
        productId: product.id,
        sizeMl: 50,
        priceCents: 5000,
        sku: "LAT-OUD-50-B",
      }),
    ).rejects.toThrow();

    await expect(
      db.insert(schema.productVariants).values({
        productId: product.id,
        sizeMl: 100,
        priceCents: 7500,
        sku: "LAT-OUD-50",
      }),
    ).rejects.toThrow();
  });

  it("rechaza marcas duplicadas sin distinguir mayúsculas", async () => {
    await expect(
      db.insert(schema.brands).values({ name: "LATTAFA", slug: "lattafa-2" }),
    ).rejects.toThrow();
  });

  it("impide borrar una marca con productos", async () => {
    await createProduct();

    await expect(
      db.delete(schema.brands).where(sql`${schema.brands.id} = ${brandId}`),
    ).rejects.toThrow();
  });
});

describe("borrado en cascada e imágenes", () => {
  it("borra variantes e imágenes al eliminar el producto", async () => {
    const product = await createProduct();

    await db.insert(schema.productVariants).values({
      productId: product.id,
      sizeMl: 50,
      priceCents: 4500,
      sku: "LAT-OUD-50",
    });

    await db.insert(schema.productImages).values({
      productId: product.id,
      storageKey: "products/oud-mood/1",
      url: "/img/products/placeholder.jpg",
      alt: "Imagen de referencia",
      position: 0,
      isPrimary: true,
    });

    await db.delete(schema.products).where(sql`${schema.products.id} = ${product.id}`);

    const variants = await db.select().from(schema.productVariants);
    const images = await db.select().from(schema.productImages);

    expect(variants).toHaveLength(0);
    expect(images).toHaveLength(0);
  });

  it("permite una sola imagen principal por producto", async () => {
    const product = await createProduct();

    await db.insert(schema.productImages).values({
      productId: product.id,
      storageKey: "products/oud-mood/1",
      url: "/img/products/placeholder.jpg",
      alt: "Imagen 1",
      position: 0,
      isPrimary: true,
    });

    await expect(
      db.insert(schema.productImages).values({
        productId: product.id,
        storageKey: "products/oud-mood/2",
        url: "/img/products/placeholder.jpg",
        alt: "Imagen 2",
        position: 1,
        isPrimary: true,
      }),
    ).rejects.toThrow();
  });
});

describe("usuarios administradores", () => {
  it("rechaza roles fuera de owner/admin", async () => {
    await expect(
      db.insert(schema.user).values({
        id: randomUUID(),
        name: "Intruso",
        email: "intruso@example.com",
        role: "superadmin",
      }),
    ).rejects.toThrow();
  });

  it("rechaza emails duplicados sin distinguir mayúsculas", async () => {
    await db.insert(schema.user).values({
      id: randomUUID(),
      name: "Owner",
      email: "owner@example.com",
      role: "owner",
    });

    await expect(
      db.insert(schema.user).values({
        id: randomUUID(),
        name: "Owner 2",
        email: "OWNER@example.com",
        role: "admin",
      }),
    ).rejects.toThrow();
  });
});
