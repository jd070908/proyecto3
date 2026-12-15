import { randomUUID } from "node:crypto";

import { inArray, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import * as schema from "@/db/schema";

import { validateCart } from "./validate";

const connectionString = process.env.TEST_DATABASE_URL;

if (!connectionString) {
  throw new Error("TEST_DATABASE_URL no está definida. Agregala en .env.local.");
}

const client = postgres(connectionString, { prepare: false, max: 1 });
const db = drizzle(client, { schema });

const options = {
  siteUrl: "https://sesgoperfum.test",
  whatsappPhone: "584120000000",
};

let brandId: string;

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
  const [family] = await db
    .insert(schema.olfactoryFamilies)
    .values({ name: "Oriental", slug: "oriental" })
    .returning();

  brandId = brand.id;
  return family.id;
}

async function insertProduct(options?: {
  name?: string;
  slug?: string;
  status?: "draft" | "published" | "archived";
  variants?: {
    sizeMl: number;
    priceCents: number;
    stock: number;
    isActive?: boolean;
  }[];
}) {
  const familyId = await resetDatabase();
  const [product] = await db
    .insert(schema.products)
    .values({
      name: options?.name ?? "Oud Mood",
      slug: options?.slug ?? "lattafa-oud-mood",
      brandId,
      familyId,
      type: "arabe",
      status: options?.status ?? "published",
      publishedAt: (options?.status ?? "published") === "draft" ? null : new Date(),
    })
    .returning();

  const variants = options?.variants ?? [
    { sizeMl: 50, priceCents: 4500, stock: 5 },
    { sizeMl: 100, priceCents: 7500, stock: 1 },
  ];
  const insertedVariants = [];
  for (const variant of variants) {
    const [row] = await db
      .insert(schema.productVariants)
      .values({
        productId: product.id,
        sizeMl: variant.sizeMl,
        priceCents: variant.priceCents,
        stock: variant.stock,
        sku: `SKU-${randomUUID()}`,
        isActive: variant.isActive ?? true,
      })
      .returning();
    insertedVariants.push(row);
  }

  await db.insert(schema.productImages).values({
    productId: product.id,
    storageKey: `products/test/${randomUUID()}`,
    url: "/img/products/placeholder.jpg",
    alt: "Imagen de referencia",
    position: 0,
    isPrimary: true,
  });

  return { product, variants: insertedVariants };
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

describe("validación de carrito", () => {
  it("recalcula precios y total desde la base y arma el mensaje de WhatsApp", async () => {
    const { variants } = await insertProduct();

    const result = await validateCart(
      db,
      [
        { variantId: variants[0]!.id, quantity: 2 },
        { variantId: variants[1]!.id, quantity: 1 },
      ],
      options,
    );

    expect(result.rejected).toEqual([]);
    expect(result.items).toHaveLength(2);
    expect(result.items[0]).toMatchObject({
      productName: "Oud Mood",
      brandName: "Lattafa",
      productSlug: "lattafa-oud-mood",
      sizeMl: 50,
      quantity: 2,
      unitPriceCents: 4500,
      subtotalCents: 9000,
      image: { url: "/img/products/placeholder.jpg" },
    });
    expect(result.items[1]).toMatchObject({
      sizeMl: 100,
      unitPriceCents: 7500,
      subtotalCents: 7500,
    });
    expect(result.totalCents).toBe(16500);
    expect(result.itemCount).toBe(3);
    expect(result.canCheckout).toBe(true);
    expect(result.whatsappUrl).toContain("https://wa.me/584120000000?text=");
    const message = new URL(result.whatsappUrl ?? "").searchParams.get("text") ?? "";
    expect(message).toContain("Lattafa — Oud Mood (50 ml) x2: US$ 90.00");
    expect(message).toContain("Lattafa — Oud Mood (100 ml) x1: US$ 75.00");
    expect(message).toContain("Total: US$ 165.00");
  });

  it("rechaza productos en borrador, archivados, inactivos o con precio cero", async () => {
    const draft = await insertProduct({ slug: "borrador", status: "draft" });
    const draftResult = await validateCart(
      db,
      [{ variantId: draft.variants[0]!.id, quantity: 1 }],
      options,
    );
    expect(draftResult.items).toEqual([]);
    expect(draftResult.rejected[0]).toMatchObject({
      code: "unavailable",
      message: "Producto no disponible.",
    });
    expect(draftResult.canCheckout).toBe(false);
    expect(draftResult.whatsappUrl).toBeNull();

    const archived = await insertProduct({ slug: "archivado", status: "archived" });
    const archivedResult = await validateCart(
      db,
      [{ variantId: archived.variants[0]!.id, quantity: 1 }],
      options,
    );
    expect(archivedResult.rejected[0]?.code).toBe("unavailable");

    const inactive = await insertProduct({
      slug: "inactivo",
      variants: [{ sizeMl: 50, priceCents: 4500, stock: 5, isActive: false }],
    });
    const inactiveResult = await validateCart(
      db,
      [{ variantId: inactive.variants[0]!.id, quantity: 1 }],
      options,
    );
    expect(inactiveResult.rejected[0]?.code).toBe("unavailable");

    const zeroPrice = await insertProduct({
      slug: "precio-cero",
      variants: [{ sizeMl: 50, priceCents: 0, stock: 5 }],
    });
    const zeroResult = await validateCart(
      db,
      [{ variantId: zeroPrice.variants[0]!.id, quantity: 1 }],
      options,
    );
    expect(zeroResult.rejected[0]?.code).toBe("unavailable");
  });

  it("rechaza stock cero y cantidad mayor al stock sin revelar la cantidad exacta", async () => {
    const { variants } = await insertProduct();
    const variantId = variants[0]!.id;

    await db
      .update(schema.productVariants)
      .set({ stock: 0 })
      .where(inArray(schema.productVariants.id, [variantId]));

    const outOfStock = await validateCart(db, [{ variantId, quantity: 1 }], options);
    expect(outOfStock.rejected[0]).toMatchObject({
      code: "out_of_stock",
      message: "Sin stock.",
    });
    expect(JSON.stringify(outOfStock)).not.toMatch(/"stock"\s*:/i);
    expect(outOfStock.canCheckout).toBe(false);

    const second = await insertProduct({ slug: "poco-stock" });
    const insufficient = await validateCart(
      db,
      [{ variantId: second.variants[0]!.id, quantity: 10 }],
      options,
    );
    expect(insufficient.rejected[0]).toMatchObject({
      code: "insufficient_stock",
      message: "No hay stock suficiente para la cantidad solicitada.",
    });
    expect(JSON.stringify(insufficient)).not.toMatch(/"stock"\s*:/i);
    expect(insufficient.items).toEqual([]);
    expect(insufficient.whatsappUrl).toBeNull();
  });

  it("rechaza variantes inexistentes", async () => {
    const result = await validateCart(
      db,
      [{ variantId: randomUUID(), quantity: 1 }],
      options,
    );

    expect(result.rejected).toEqual([
      {
        variantId: expect.any(String),
        code: "unavailable",
        message: "Producto no disponible.",
      },
    ]);
    expect(result.canCheckout).toBe(false);
  });

  it("si no hay número de WhatsApp válido, bloquea el checkout pero devuelve los ítems", async () => {
    const { variants } = await insertProduct();

    const result = await validateCart(db, [{ variantId: variants[0]!.id, quantity: 1 }], {
      siteUrl: options.siteUrl,
      whatsappPhone: "123",
    });

    expect(result.items).toHaveLength(1);
    expect(result.rejected).toEqual([]);
    expect(result.canCheckout).toBe(false);
    expect(result.whatsappUrl).toBeNull();
  });

  it("devuelve un resultado vacío para un carrito sin ítems", async () => {
    const result = await validateCart(db, [], options);
    expect(result).toEqual({
      items: [],
      rejected: [],
      totalCents: 0,
      itemCount: 0,
      currency: "USD",
      canCheckout: false,
      whatsappUrl: null,
    });
  });
});
