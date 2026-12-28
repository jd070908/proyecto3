import { randomUUID } from "node:crypto";

import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import * as schema from "@/db/schema";

import { normalizeCatalogFilters, parseCatalogFilters } from "./filters";
import {
  getCatalogProductBySlug,
  getUploadedBrandLogoById,
  listBrandCatalogSummaries,
  listCatalogFilterOptions,
  listCatalogProducts,
  listFeaturedCatalogProducts,
  listPublishedProductSlugs,
  listPublishedProductSitemapEntries,
} from "./queries";

const connectionString = process.env.TEST_DATABASE_URL;

if (!connectionString) {
  throw new Error("TEST_DATABASE_URL no está definida. Agrégala en .env.local.");
}

const client = postgres(connectionString, { prepare: false, max: 1 });
const db = drizzle(client, { schema });

let brandId: string;
let familyId: string;
let otherBrandId: string;
let otherFamilyId: string;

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

  const [brand] = await db
    .insert(schema.brands)
    .values({ name: "Lattafa", slug: "lattafa" })
    .returning();
  const [otherBrand] = await db
    .insert(schema.brands)
    .values({ name: "Dior", slug: "dior" })
    .returning();
  const [family] = await db
    .insert(schema.olfactoryFamilies)
    .values({ name: "Oriental", slug: "oriental" })
    .returning();
  const [otherFamily] = await db
    .insert(schema.olfactoryFamilies)
    .values({ name: "Fresca", slug: "fresca" })
    .returning();

  brandId = brand.id;
  otherBrandId = otherBrand.id;
  familyId = family.id;
  otherFamilyId = otherFamily.id;
}

type ProductFixture = {
  name: string;
  slug: string;
  brandId?: string;
  familyId?: string;
  type?: "arabe" | "disenador";
  gender?: "femenino" | "masculino" | "unisex" | null;
  status?: "draft" | "published" | "archived";
  publishedAt?: Date | null;
  description?: string | null;
  notesTop?: string[];
  featured?: boolean;
  variants?: {
    sizeMl: number;
    priceCents: number;
    stock: number;
    sku?: string;
    isActive?: boolean;
  }[];
  images?: { alt: string; position?: number; isPrimary?: boolean }[];
};

async function insertFixture(fixture: ProductFixture) {
  const [product] = await db
    .insert(schema.products)
    .values({
      name: fixture.name,
      slug: fixture.slug,
      brandId: fixture.brandId ?? brandId,
      familyId: fixture.familyId ?? familyId,
      type: fixture.type ?? "arabe",
      gender: fixture.gender ?? null,
      status: fixture.status ?? "published",
      publishedAt:
        fixture.status === "draft"
          ? null
          : (fixture.publishedAt ?? new Date("2026-12-13T12:00:00Z")),
      description: fixture.description ?? "Descripción de prueba.",
      notesTop: fixture.notesTop ?? ["Oud"],
      notesHeart: ["Rosa"],
      notesBase: ["Ámbar"],
      featured: fixture.featured ?? false,
    })
    .returning();

  const variants = fixture.variants ?? [
    { sizeMl: 50, priceCents: 4500, stock: 5, sku: `SKU-${randomUUID()}` },
  ];

  for (const variant of variants) {
    await db.insert(schema.productVariants).values({
      productId: product.id,
      sizeMl: variant.sizeMl,
      priceCents: variant.priceCents,
      stock: variant.stock,
      sku: variant.sku ?? `SKU-${randomUUID()}`,
      isActive: variant.isActive ?? true,
    });
  }

  const images = fixture.images ?? [{ alt: `Imagen de ${fixture.name}` }];
  for (const [index, image] of images.entries()) {
    await db.insert(schema.productImages).values({
      productId: product.id,
      storageKey: `products/test/${randomUUID()}`,
      url: "/img/products/placeholder.jpg",
      alt: image.alt,
      position: image.position ?? index,
      isPrimary: image.isPrimary ?? index === 0,
    });
  }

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

describe("consultas públicas del catálogo", () => {
  it("solo devuelve productos publicados con precio mínimo y disponibilidad", async () => {
    await insertFixture({ name: "Oud Mood", slug: "publicado" });
    await insertFixture({ name: "Borrador", slug: "borrador", status: "draft" });
    await insertFixture({ name: "Archivado", slug: "archivado", status: "archived" });

    const page = await listCatalogProducts(db, { page: 1 });

    expect(page.total).toBe(1);
    expect(page.items).toHaveLength(1);
    expect(page.items[0]).toMatchObject({
      name: "Oud Mood",
      slug: "publicado",
      brandName: "Lattafa",
      familyName: "Oriental",
      priceFromCents: 4500,
      variantCount: 1,
      inStock: true,
      defaultVariantId: expect.any(String),
      defaultVariantSizeMl: 50,
      primaryImage: { url: "/img/products/placeholder.jpg" },
    });
    expect(page.items[0]).not.toHaveProperty("stock");
  });

  it("combina filtros de marca, tipo y familia con AND", async () => {
    await insertFixture({ name: "Árabe oriental", slug: "arabe-oriental" });
    await insertFixture({
      name: "Árabe fresco",
      slug: "arabe-fresco",
      familyId: otherFamilyId,
    });
    await insertFixture({
      name: "Diseñador oriental",
      slug: "disenador-oriental",
      brandId: otherBrandId,
      type: "disenador",
    });

    const byBrand = await listCatalogProducts(
      db,
      parseCatalogFilters({ marca: "lattafa" }),
    );
    expect(byBrand.items.map((item) => item.slug).sort()).toEqual([
      "arabe-fresco",
      "arabe-oriental",
    ]);

    const combined = await listCatalogProducts(
      db,
      parseCatalogFilters({
        marca: "lattafa",
        tipo: "arabe",
        familia: "oriental",
      }),
    );
    expect(combined.items.map((item) => item.slug)).toEqual(["arabe-oriental"]);

    const designer = await listCatalogProducts(
      db,
      parseCatalogFilters({ tipo: "disenador" }),
    );
    expect(designer.items.map((item) => item.slug)).toEqual(["disenador-oriental"]);
  });

  it("busca por nombre o marca sin distinguir mayúsculas ni acentos", async () => {
    await insertFixture({ name: "J'adore", slug: "dior-jadore", brandId: otherBrandId });
    await insertFixture({ name: "Sauvage", slug: "dior-sauvage", brandId: otherBrandId });
    await insertFixture({ name: "Ámbar Real", slug: "lattafa-ambar" });

    const byName = await listCatalogProducts(
      db,
      normalizeCatalogFilters({ q: "JADORE" }),
    );
    expect(byName.items.map((item) => item.slug)).toEqual(["dior-jadore"]);

    const byAccent = await listCatalogProducts(
      db,
      normalizeCatalogFilters({ q: "ambar" }),
    );
    expect(byAccent.items.map((item) => item.slug)).toEqual(["lattafa-ambar"]);

    const byBrand = await listCatalogProducts(
      db,
      normalizeCatalogFilters({ q: "lattafa" }),
    );
    expect(byBrand.items.map((item) => item.slug)).toEqual(["lattafa-ambar"]);

    const withWildcard = await listCatalogProducts(
      db,
      normalizeCatalogFilters({ q: "%" }),
    );
    expect(withWildcard.total).toBe(0);
  });

  it("filtra por género y disponibilidad real de variantes activas", async () => {
    await insertFixture({
      name: "Femenino disponible",
      slug: "femenino-disponible",
      gender: "femenino",
    });
    await insertFixture({
      name: "Masculino sin stock",
      slug: "masculino-sin-stock",
      gender: "masculino",
      variants: [{ sizeMl: 50, priceCents: 4500, stock: 0 }],
    });
    await insertFixture({
      name: "Unisex inactivo",
      slug: "unisex-inactivo",
      gender: "unisex",
      variants: [{ sizeMl: 50, priceCents: 4500, stock: 5, isActive: false }],
    });
    await insertFixture({
      name: "Femenino precio cero",
      slug: "femenino-precio-cero",
      gender: "femenino",
      variants: [{ sizeMl: 50, priceCents: 0, stock: 5 }],
    });

    const byGender = await listCatalogProducts(
      db,
      parseCatalogFilters({ genero: "femenino" }),
    );
    expect(byGender.items.map((item) => item.slug).sort()).toEqual([
      "femenino-disponible",
      "femenino-precio-cero",
    ]);

    const available = await listCatalogProducts(
      db,
      parseCatalogFilters({ disponible: "1" }),
    );
    expect(available.items.map((item) => item.slug)).toEqual(["femenino-disponible"]);
    expect(available.items[0]?.inStock).toBe(true);

    const combined = await listCatalogProducts(
      db,
      parseCatalogFilters({ genero: "femenino", disponible: "true" }),
    );
    expect(combined.items.map((item) => item.slug)).toEqual(["femenino-disponible"]);
  });

  it("filtra por rango de precios inclusivo sobre variantes activas", async () => {
    await insertFixture({
      name: "Precio debajo",
      slug: "precio-debajo",
      variants: [{ sizeMl: 50, priceCents: 3000, stock: 5 }],
    });
    await insertFixture({
      name: "Precio mínimo exacto",
      slug: "precio-min-exacto",
      variants: [{ sizeMl: 50, priceCents: 4000, stock: 5 }],
    });
    await insertFixture({
      name: "Precio máximo exacto",
      slug: "precio-max-exacto",
      variants: [{ sizeMl: 50, priceCents: 7000, stock: 0 }],
    });
    await insertFixture({
      name: "Precio arriba",
      slug: "precio-arriba",
      variants: [{ sizeMl: 50, priceCents: 7100, stock: 5 }],
    });
    await insertFixture({
      name: "Variante inactiva en rango",
      slug: "precio-inactivo",
      variants: [{ sizeMl: 50, priceCents: 5000, stock: 5, isActive: false }],
    });
    await insertFixture({
      name: "Dos variantes una en rango",
      slug: "precio-mixto",
      variants: [
        { sizeMl: 30, priceCents: 3500, stock: 5 },
        { sizeMl: 100, priceCents: 6500, stock: 5 },
      ],
    });

    const inRange = await listCatalogProducts(
      db,
      parseCatalogFilters({ precioMin: "40", precioMax: "70" }),
    );
    expect(inRange.items.map((item) => item.slug).sort()).toEqual([
      "precio-max-exacto",
      "precio-min-exacto",
      "precio-mixto",
    ]);

    const availableInRange = await listCatalogProducts(
      db,
      parseCatalogFilters({ precioMin: "40", precioMax: "70", disponible: "1" }),
    );
    expect(availableInRange.items.map((item) => item.slug).sort()).toEqual([
      "precio-min-exacto",
      "precio-mixto",
    ]);

    const onlyMin = await listCatalogProducts(
      db,
      parseCatalogFilters({ precioMin: "70" }),
    );
    expect(onlyMin.items.map((item) => item.slug).sort()).toEqual([
      "precio-arriba",
      "precio-max-exacto",
    ]);

    const invalidRange = parseCatalogFilters({ precioMin: "abc", precioMax: "-5" });
    expect(invalidRange).toEqual({ page: 1 });
  });

  it("neutraliza intentos de inyección SQL en búsqueda y filtros", async () => {
    await insertFixture({ name: "Oud Mood", slug: "lattafa-oud-mood" });

    const payloads = [
      "%' OR 1=1 --",
      "'; DROP TABLE products; --",
      "' UNION SELECT password FROM account --",
      "\\'; SELECT pg_sleep(1); --",
    ];

    for (const q of payloads) {
      const result = await listCatalogProducts(db, normalizeCatalogFilters({ q }));
      expect(result.total).toBe(0);
    }

    const byBrand = await listCatalogProducts(db, {
      page: 1,
      brand: "lattafa' OR '1'='1",
    });
    expect(byBrand.total).toBe(0);

    const byFamily = await listCatalogProducts(db, {
      page: 1,
      family: "oriental'; DELETE FROM products; --",
    });
    expect(byFamily.total).toBe(0);

    const intact = await listCatalogProducts(db, normalizeCatalogFilters({ q: "oud" }));
    expect(intact.total).toBe(1);
    expect(intact.items[0]?.slug).toBe("lattafa-oud-mood");
  });

  it("pagina de 12 en 12 sin duplicados y ordena por publicación", async () => {
    for (let index = 0; index < 13; index += 1) {
      await insertFixture({
        name: `Perfume ${String(index).padStart(2, "0")}`,
        slug: `perfume-${String(index).padStart(2, "0")}`,
        publishedAt: new Date(Date.UTC(2026, 11, 1, 12, index)),
      });
    }

    const first = await listCatalogProducts(db, { page: 1 });
    const second = await listCatalogProducts(db, { page: 2 });
    const third = await listCatalogProducts(db, { page: 3 });
    const recent = await listCatalogProducts(db, { page: 1 }, 4);

    expect(recent.items.map((item) => item.slug)).toEqual([
      "perfume-12",
      "perfume-11",
      "perfume-10",
      "perfume-09",
    ]);
    expect(first.total).toBe(13);
    expect(first.pageCount).toBe(2);
    expect(first.items).toHaveLength(12);
    expect(second.items).toHaveLength(1);
    expect(third.items).toHaveLength(0);

    const allSlugs = [...first.items, ...second.items].map((item) => item.slug);
    expect(new Set(allSlugs).size).toBe(13);
    expect(allSlugs[0]).toBe("perfume-12");
    expect(allSlugs[12]).toBe("perfume-00");
  });

  it("arma la ficha solo con variantes activas y precios mayores a cero", async () => {
    await insertFixture({
      name: "Oud Mood",
      slug: "lattafa-oud-mood",
      variants: [
        { sizeMl: 100, priceCents: 7500, stock: 0 },
        { sizeMl: 50, priceCents: 4500, stock: 4 },
        { sizeMl: 30, priceCents: 0, stock: 4 },
        { sizeMl: 200, priceCents: 12000, stock: 2, isActive: false },
      ],
      images: [
        { alt: "Imagen principal", isPrimary: true, position: 0 },
        { alt: "Imagen secundaria", isPrimary: false, position: 1 },
      ],
    });
    await insertFixture({ name: "Borrador", slug: "solo-borrador", status: "draft" });
    await insertFixture({
      name: "Archivado",
      slug: "solo-archivado",
      status: "archived",
    });

    const detail = await getCatalogProductBySlug(db, "lattafa-oud-mood");

    expect(detail).not.toBeNull();
    expect(detail?.variants).toEqual([
      { id: expect.any(String), sizeMl: 50, priceCents: 4500, available: true },
      { id: expect.any(String), sizeMl: 100, priceCents: 7500, available: false },
    ]);
    expect(detail?.variants[0]).not.toHaveProperty("stock");
    expect(detail?.images[0]?.alt).toBe("Imagen principal");
    expect(detail?.images[1]?.isPrimary).toBe(false);

    expect(await getCatalogProductBySlug(db, "solo-borrador")).toBeNull();
    expect(await getCatalogProductBySlug(db, "solo-archivado")).toBeNull();
    expect(await getCatalogProductBySlug(db, "no-existe")).toBeNull();
  });

  it("lista solo marcas y familias con productos publicados y su rango de precio", async () => {
    await insertFixture({ name: "Oud Mood", slug: "oud-mood" });
    await insertFixture({
      name: "Khamrah",
      slug: "khamrah",
      variants: [{ sizeMl: 100, priceCents: 5500, stock: 2 }],
    });
    await insertFixture({
      name: "Sauvage",
      slug: "sauvage",
      brandId: otherBrandId,
      familyId: otherFamilyId,
      status: "draft",
      variants: [{ sizeMl: 100, priceCents: 9900, stock: 2 }],
    });

    const options = await listCatalogFilterOptions(db);

    expect(options.brands).toEqual([{ name: "Lattafa", slug: "lattafa" }]);
    expect(options.families).toEqual([{ name: "Oriental", slug: "oriental" }]);
    expect(options.priceRange).toEqual({ minCents: 4500, maxCents: 5500 });
  });

  it("lista destacados publicados ordenados por publicación con límite", async () => {
    await insertFixture({
      name: "Destacado antiguo",
      slug: "destacado-antiguo",
      publishedAt: new Date("2026-12-01T12:00:00Z"),
      featured: true,
    });
    await insertFixture({
      name: "Destacado reciente",
      slug: "destacado-reciente",
      publishedAt: new Date("2026-12-10T12:00:00Z"),
      featured: true,
    });
    await insertFixture({
      name: "Sin destacar",
      slug: "sin-destacar",
      publishedAt: new Date("2026-12-11T12:00:00Z"),
      featured: false,
    });
    await insertFixture({
      name: "Destacado borrador",
      slug: "destacado-borrador",
      status: "draft",
      featured: true,
    });

    const featured = await listFeaturedCatalogProducts(db, 3);
    expect(featured.map((item) => item.slug)).toEqual([
      "destacado-reciente",
      "destacado-antiguo",
    ]);

    const limited = await listFeaturedCatalogProducts(db, 1);
    expect(limited.map((item) => item.slug)).toEqual(["destacado-reciente"]);
  });

  it("cuenta fragancias disponibles por marca solo con publicados y stock real", async () => {
    await insertFixture({ name: "Lattafa disponible 1", slug: "lattafa-disp-1" });
    await insertFixture({
      name: "Lattafa disponible 2",
      slug: "lattafa-disp-2",
      variants: [{ sizeMl: 50, priceCents: 5500, stock: 1 }],
    });
    await insertFixture({
      name: "Lattafa sin stock",
      slug: "lattafa-sin-stock",
      variants: [{ sizeMl: 50, priceCents: 4500, stock: 0 }],
    });
    await insertFixture({
      name: "Dior disponible",
      slug: "dior-disponible",
      brandId: otherBrandId,
      variants: [{ sizeMl: 50, priceCents: 8000, stock: 3 }],
    });
    await insertFixture({
      name: "Dior borrador",
      slug: "dior-borrador",
      brandId: otherBrandId,
      status: "draft",
    });
    await insertFixture({
      name: "Dior variante inactiva",
      slug: "dior-inactivo",
      brandId: otherBrandId,
      variants: [{ sizeMl: 50, priceCents: 5000, stock: 3, isActive: false }],
    });

    const logoBytes = Buffer.from([0x52, 0x49, 0x46, 0x46, 0x01, 0x02]);
    await db
      .update(schema.brands)
      .set({
        logoUrl: `/api/brand-logo/${otherBrandId}`,
        logoData: logoBytes,
        logoMimeType: "image/webp",
      })
      .where(eq(schema.brands.id, otherBrandId));

    const summaries = await listBrandCatalogSummaries(db);

    expect(summaries).toEqual([
      {
        name: "Lattafa",
        slug: "lattafa",
        availableCount: 2,
        productCount: 3,
        logoUrl: null,
      },
      {
        name: "Dior",
        slug: "dior",
        availableCount: 1,
        productCount: 2,
        logoUrl: `/api/brand-logo/${otherBrandId}`,
      },
    ]);

    const uploadedLogo = await getUploadedBrandLogoById(db, otherBrandId);
    expect(uploadedLogo?.mimeType).toBe("image/webp");
    expect(uploadedLogo?.data.equals(logoBytes)).toBe(true);
    expect(await getUploadedBrandLogoById(db, brandId)).toBeNull();
  });

  it("expone slugs y entradas de sitemap solo de publicados", async () => {
    await insertFixture({ name: "Oud Mood", slug: "oud-mood" });
    await insertFixture({ name: "Borrador", slug: "borrador", status: "draft" });
    await insertFixture({ name: "Archivado", slug: "archivado", status: "archived" });

    expect(await listPublishedProductSlugs(db)).toEqual(["oud-mood"]);
    const entries = await listPublishedProductSitemapEntries(db);
    expect(entries.map((entry) => entry.slug)).toEqual(["oud-mood"]);
    expect(typeof entries[0]?.updatedAt).toBe("string");
  });

  it("soporta actualizar el estado y ver el cambio en consultas", async () => {
    const product = await insertFixture({
      name: "Oud Mood",
      slug: "oud-mood",
      status: "draft",
    });

    expect((await listCatalogProducts(db, { page: 1 })).total).toBe(0);

    await db
      .update(schema.products)
      .set({ status: "published", publishedAt: new Date() })
      .where(eq(schema.products.id, product.id));

    expect((await listCatalogProducts(db, { page: 1 })).total).toBe(1);
  });
});
