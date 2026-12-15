import { randomUUID } from "node:crypto";

import { config } from "dotenv";
import { inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "../../src/db/schema";

config({ path: ".env.local" });

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL no está definida. Revisá .env.local.");
}

const databaseUrl: string = connectionString;

function openDb() {
  const client = postgres(databaseUrl, { prepare: false, max: 1 });
  return { client, db: drizzle(client, { schema }) };
}

type TestDatabase = ReturnType<typeof openDb>["db"];

async function withDb<T>(fn: (db: TestDatabase) => Promise<T>): Promise<T> {
  const { client, db } = openDb();
  try {
    return await fn(db);
  } finally {
    await client.end();
  }
}

export function uniqueSuffix(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export type TestTaxonomy = {
  id: string;
  name: string;
  slug: string;
};

export type TestProduct = TestTaxonomy & {
  brand: TestTaxonomy;
  family: TestTaxonomy;
  variantIds: string[];
};

type TestVariantInput = {
  sizeMl?: number;
  priceCents?: number;
  stock?: number;
  isActive?: boolean;
};

type TestImageInput = {
  url?: string;
  alt?: string;
  isPrimary?: boolean;
};

export async function createTestBrand(overrides?: {
  name?: string;
  slug?: string;
}): Promise<TestTaxonomy> {
  const suffix = uniqueSuffix();
  const name = overrides?.name ? `${overrides.name} ${suffix}` : `Marca E2E ${suffix}`;
  const slug = overrides?.slug ?? `marca-e2e-${suffix}`;

  return withDb(async (db) => {
    const [brand] = await db.insert(schema.brands).values({ name, slug }).returning();
    return { id: brand.id, name: brand.name, slug: brand.slug };
  });
}

export async function createTestFamily(overrides?: {
  name?: string;
  slug?: string;
  description?: string;
}): Promise<TestTaxonomy> {
  const suffix = uniqueSuffix();
  const name = overrides?.name ? `${overrides.name} ${suffix}` : `Familia E2E ${suffix}`;
  const slug = overrides?.slug ?? `familia-e2e-${suffix}`;

  return withDb(async (db) => {
    const [family] = await db
      .insert(schema.olfactoryFamilies)
      .values({
        name,
        slug,
        description: overrides?.description ?? "Familia creada para pruebas E2E.",
      })
      .returning();
    return { id: family.id, name: family.name, slug: family.slug };
  });
}

export async function createTestProduct(input: {
  brand: TestTaxonomy;
  family: TestTaxonomy;
  name?: string;
  slug?: string;
  type?: "arabe" | "disenador";
  status?: "draft" | "published" | "archived";
  description?: string | null;
  notesTop?: string[];
  notesHeart?: string[];
  notesBase?: string[];
  gender?: "femenino" | "masculino" | "unisex" | null;
  concentration?: "edc" | "edt" | "edp" | "parfum" | "extrait" | null;
  featured?: boolean;
  publishedAt?: Date;
  variants?: TestVariantInput[];
  images?: TestImageInput[];
}): Promise<TestProduct> {
  const suffix = uniqueSuffix();
  const name = input.name ?? `Perfume E2E ${suffix}`;
  const slug = input.slug ?? `perfume-e2e-${suffix}`;
  const status = input.status ?? "published";
  const variants = input.variants ?? [{ sizeMl: 50, priceCents: 4500, stock: 5 }];
  const images = input.images ?? [{ alt: `Imagen de referencia de ${name}` }];

  return withDb(async (db) => {
    const [product] = await db
      .insert(schema.products)
      .values({
        name,
        slug,
        brandId: input.brand.id,
        familyId: input.family.id,
        type: input.type ?? "arabe",
        gender: input.gender === undefined ? "unisex" : input.gender,
        concentration: input.concentration === undefined ? "edp" : input.concentration,
        notesTop: input.notesTop ?? ["Oud", "Azafrán"],
        notesHeart: input.notesHeart ?? ["Rosa"],
        notesBase: input.notesBase ?? ["Ámbar"],
        description: input.description ?? "Descripción de prueba del perfume.",
        status,
        featured: input.featured ?? false,
        publishedAt: status === "draft" ? null : (input.publishedAt ?? new Date()),
      })
      .returning();

    const variantIds: string[] = [];
    for (const [index, variant] of variants.entries()) {
      const [insertedVariant] = await db
        .insert(schema.productVariants)
        .values({
          productId: product.id,
          sizeMl: variant.sizeMl ?? 50 + index * 50,
          priceCents: variant.priceCents ?? 4500 + index * 1000,
          stock: variant.stock ?? 5,
          sku: `E2E-${suffix.toUpperCase()}-${index}`,
          isActive: variant.isActive ?? true,
        })
        .returning({ id: schema.productVariants.id });
      variantIds.push(insertedVariant.id);
    }

    for (const [index, image] of images.entries()) {
      await db.insert(schema.productImages).values({
        productId: product.id,
        storageKey: `products/e2e/${randomUUID()}`,
        url: image.url ?? "/img/products/placeholder.jpg",
        alt: image.alt ?? `Imagen ${index + 1} de ${name}`,
        position: index,
        isPrimary: image.isPrimary ?? index === 0,
      });
    }

    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      brand: input.brand,
      family: input.family,
      variantIds,
    };
  });
}

export async function createTestFaq(input?: {
  question?: string;
  answer?: string;
  category?: string | null;
  position?: number;
  isPublished?: boolean;
}): Promise<{ id: string; question: string }> {
  const suffix = uniqueSuffix();
  const question = input?.question ?? `¿Pregunta demo ${suffix}?`;
  const answer = input?.answer ?? "Respuesta de demostración para pruebas e2e.";

  return withDb(async (db) => {
    const [faq] = await db
      .insert(schema.faqs)
      .values({
        question,
        answer,
        category: input?.category ?? "Productos",
        position: input?.position ?? 50,
        isPublished: input?.isPublished ?? true,
      })
      .returning({ id: schema.faqs.id, question: schema.faqs.question });

    return faq;
  });
}

export async function cleanupCatalogFixtures(input: {
  productIds?: string[];
  brandIds?: string[];
  familyIds?: string[];
  faqIds?: string[];
}): Promise<void> {
  await withDb(async (db) => {
    if (input.faqIds && input.faqIds.length > 0) {
      await db.delete(schema.faqs).where(inArray(schema.faqs.id, input.faqIds));
    }
    if (input.productIds && input.productIds.length > 0) {
      await db
        .delete(schema.products)
        .where(inArray(schema.products.id, input.productIds));
    }
    if (input.familyIds && input.familyIds.length > 0) {
      await db
        .delete(schema.olfactoryFamilies)
        .where(inArray(schema.olfactoryFamilies.id, input.familyIds));
    }
    if (input.brandIds && input.brandIds.length > 0) {
      await db.delete(schema.brands).where(inArray(schema.brands.id, input.brandIds));
    }
  });
}
