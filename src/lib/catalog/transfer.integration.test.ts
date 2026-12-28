import { randomUUID } from "node:crypto";

import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import * as schema from "@/db/schema";

import {
  CatalogImportError,
  exportCatalog,
  importCatalog,
  type TransferDatabase,
} from "./transfer";

const connectionString = process.env.TEST_DATABASE_URL;

if (!connectionString) {
  throw new Error("TEST_DATABASE_URL no está definida. Agrégala en .env.local.");
}

const client = postgres(connectionString, { prepare: false, max: 1 });
const db = drizzle(client, { schema }) as TransferDatabase;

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
}

async function emptyCatalog() {
  await db.execute(sql`
    TRUNCATE TABLE
      product_images,
      product_variants,
      products,
      brands,
      olfactory_families,
      faqs
    RESTART IDENTITY
  `);
}

const logoBytes = Buffer.from([0x52, 0x49, 0x46, 0x46, 0x01, 0x02, 0x03]);
const imageBytes = Buffer.from([0xff, 0xd8, 0xff, 0x01, 0x02, 0x03]);

async function createCatalogFixture() {
  const userId = randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: "Owner Test",
    email: `owner-${Date.now()}@example.test`,
    emailVerified: true,
    role: "owner",
    isActive: true,
  });

  const brandId = randomUUID();
  const familyId = randomUUID();
  const productId = randomUUID();
  const variantId = randomUUID();
  const imageId = randomUUID();
  const faqId = randomUUID();

  await db.insert(schema.brands).values({
    id: brandId,
    name: "Marca Transfer",
    slug: "marca-transfer",
    logoUrl: `/api/brand-logo/${brandId}`,
    logoMimeType: "image/webp",
    logoData: logoBytes,
  });
  await db.insert(schema.olfactoryFamilies).values({
    id: familyId,
    name: "Familia Transfer",
    slug: "familia-transfer",
    description: "Descripción de familia",
  });
  await db.insert(schema.products).values({
    id: productId,
    name: "Perfume Transfer",
    slug: "perfume-transfer",
    brandId,
    familyId,
    type: "arabe",
    gender: "unisex",
    concentration: "extrait",
    notesTop: ["Canela", "Bergamota"],
    notesHeart: ["Dátiles"],
    notesBase: ["Vainilla", "Haba tonka"],
    description: "Descripción del perfume",
    status: "published",
    featured: true,
    version: 2,
    publishedAt: new Date("2026-12-14T12:00:00.000Z"),
  });
  await db.insert(schema.productVariants).values({
    id: variantId,
    productId,
    sizeMl: 100,
    priceCents: 6500,
    stock: 7,
    sku: "TRA-100",
    isActive: true,
    version: 3,
  });
  await db.insert(schema.productImages).values({
    id: imageId,
    productId,
    storageKey: "products/perfume-transfer/1.jpg",
    url: `/api/media/${imageId}`,
    alt: "Frasco de Perfume Transfer",
    position: 0,
    isPrimary: true,
    mimeType: "image/jpeg",
    data: imageBytes,
  });
  await db.insert(schema.faqs).values({
    id: faqId,
    question: "¿Pregunta transferida?",
    answer: "Respuesta transferida sin perder datos.",
    category: "Productos",
    position: 0,
    isPublished: true,
  });

  return { userId, brandId, familyId, productId, variantId, imageId, faqId };
}

describe("transferencia de catálogo local → producción", () => {
  beforeAll(async () => {
    await migrate(db, { migrationsFolder: "./drizzle" });
  });

  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await client.end();
  });

  it("exporta catálogo, imágenes y FAQs; importa en base vacía y bloquea sobrescritura sin --replace", async () => {
    const fixture = await createCatalogFixture();
    const exported = await exportCatalog(db);

    expect(exported.counts).toEqual({
      brands: 1,
      families: 1,
      products: 1,
      variants: 1,
      images: 1,
      faqs: 1,
    });
    expect(Buffer.from(exported.brands[0]?.logoData ?? "", "base64")).toEqual(logoBytes);
    expect(Buffer.from(exported.images[0]?.data ?? "", "base64")).toEqual(imageBytes);
    expect(JSON.stringify(exported)).not.toContain("Owner Test");

    const dryRun = await importCatalog(db, exported, { dryRun: true });
    expect(dryRun).toMatchObject({ dryRun: true, replaced: true });

    await emptyCatalog();
    const imported = await importCatalog(db, exported);
    expect(imported).toMatchObject({ dryRun: false, replaced: false });
    expect(imported.imported).toEqual(exported.counts);

    const [brand] = await db
      .select()
      .from(schema.brands)
      .where(eq(schema.brands.id, fixture.brandId));
    expect(brand?.logoData?.equals(logoBytes)).toBe(true);
    expect(brand?.slug).toBe("marca-transfer");

    const [product] = await db
      .select()
      .from(schema.products)
      .where(eq(schema.products.id, fixture.productId));
    expect(product).toMatchObject({
      name: "Perfume Transfer",
      status: "published",
      featured: true,
      version: 2,
    });
    expect(product?.notesBase).toEqual(["Vainilla", "Haba tonka"]);
    expect(product?.publishedAt?.toISOString()).toBe("2026-12-14T12:00:00.000Z");

    const [variant] = await db
      .select()
      .from(schema.productVariants)
      .where(eq(schema.productVariants.id, fixture.variantId));
    expect(variant).toMatchObject({ sku: "TRA-100", priceCents: 6500, stock: 7 });

    const [image] = await db
      .select()
      .from(schema.productImages)
      .where(eq(schema.productImages.id, fixture.imageId));
    expect(image?.data?.equals(imageBytes)).toBe(true);
    expect(image?.mimeType).toBe("image/jpeg");

    const [faq] = await db
      .select()
      .from(schema.faqs)
      .where(eq(schema.faqs.id, fixture.faqId));
    expect(faq?.answer).toBe("Respuesta transferida sin perder datos.");

    const [user] = await db
      .select({ id: schema.user.id })
      .from(schema.user)
      .where(eq(schema.user.id, fixture.userId));
    expect(user?.id).toBe(fixture.userId);

    await expect(importCatalog(db, exported)).rejects.toBeInstanceOf(CatalogImportError);

    await db
      .update(schema.faqs)
      .set({ answer: "Respuesta modificada en destino" })
      .where(eq(schema.faqs.id, fixture.faqId));
    const replaced = await importCatalog(db, exported, { replace: true });
    expect(replaced).toMatchObject({ dryRun: false, replaced: true });

    const [restoredFaq] = await db
      .select()
      .from(schema.faqs)
      .where(eq(schema.faqs.id, fixture.faqId));
    expect(restoredFaq?.answer).toBe("Respuesta transferida sin perder datos.");
  });

  it("rechaza archivos manipulados sin tocar el destino", async () => {
    await createCatalogFixture();
    const exported = await exportCatalog(db);
    const broken = {
      ...exported,
      products: exported.products.map((product) => ({
        ...product,
        brandId: "00000000-0000-4000-8000-000000000099",
      })),
    };

    await expect(importCatalog(db, broken, { replace: true })).rejects.toBeInstanceOf(
      CatalogImportError,
    );

    const [row] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(schema.products);
    expect(row?.count).toBe(1);
  });
});
