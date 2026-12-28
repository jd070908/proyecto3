import { randomUUID } from "node:crypto";

import { asc, eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import * as schema from "@/db/schema";
import { getUploadedBrandLogoById } from "@/lib/catalog/queries";

import { createBrand, deleteBrand, updateBrand } from "./brands";
import { createFamily, deleteFamily, updateFamily } from "./families";
import { createFaq, deleteFaq, updateFaq } from "./faqs";
import {
  archiveProduct,
  createImage,
  createProduct,
  createUploadedImage,
  createVariant,
  deleteImage,
  deleteProduct,
  deleteVariant,
  moveImage,
  publishProduct,
  setPrimaryImage,
  unpublishProduct,
  updateImage,
  updateProduct,
  updateVariant,
} from "./products";
import { getDashboardStats, listAdminProducts } from "./queries";
import type { ImageInput, ProductInput, VariantInput } from "./schemas";

const connectionString = process.env.TEST_DATABASE_URL;

if (!connectionString) {
  throw new Error("TEST_DATABASE_URL no está definida. Agrégala en .env.local.");
}

const client = postgres(connectionString, { prepare: false, max: 1 });
const db = drizzle(client, { schema });

let actorId: string;
let brandId: string;
let familyId: string;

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

  actorId = randomUUID();
  await db.insert(schema.user).values({
    id: actorId,
    name: "Admin de prueba",
    email: `admin-${actorId}@example.com`,
    role: "owner",
    isActive: true,
  });

  const [brand] = await db
    .insert(schema.brands)
    .values({ name: "Lattafa", slug: "lattafa" })
    .returning();
  const [family] = await db
    .insert(schema.olfactoryFamilies)
    .values({ name: "Oriental", slug: "oriental", description: "Cálida y resinosa." })
    .returning();

  brandId = brand.id;
  familyId = family.id;
}

function productInput(overrides: Partial<ProductInput> = {}): ProductInput {
  return {
    name: "Oud Mood",
    slug: "lattafa-oud-mood",
    brandId,
    familyId,
    type: "arabe",
    gender: "unisex",
    concentration: "edp",
    notesTop: ["Oud", "Azafrán"],
    notesHeart: ["Rosa"],
    notesBase: ["Ámbar"],
    description: "Un oud envolvente.",
    featured: true,
    ...overrides,
  };
}

function variantInput(overrides: Partial<VariantInput> = {}): VariantInput {
  return {
    sizeMl: 50,
    priceCents: 4500,
    stock: 6,
    sku: "LAT-OUD-50",
    isActive: true,
    ...overrides,
  };
}

function imageInput(overrides: Partial<ImageInput> = {}): ImageInput {
  return {
    url: "/img/products/placeholder.jpg",
    alt: "Oud Mood de referencia",
    isPrimary: false,
    ...overrides,
  };
}

async function insertProductRow(
  overrides: Partial<typeof schema.products.$inferInsert> = {},
) {
  const [product] = await db
    .insert(schema.products)
    .values({
      name: "Producto directo",
      slug: "producto-directo",
      brandId,
      familyId,
      type: "arabe",
      ...overrides,
    })
    .returning();

  return product;
}

async function insertVariantRow(
  productId: string,
  overrides: Partial<typeof schema.productVariants.$inferInsert> = {},
) {
  const [variant] = await db
    .insert(schema.productVariants)
    .values({
      productId,
      sizeMl: 50,
      priceCents: 4500,
      stock: 4,
      sku: `SKU-${randomUUID()}`,
      ...overrides,
    })
    .returning();

  return variant;
}

async function getAuditRows() {
  return db.select().from(schema.auditLog).orderBy(asc(schema.auditLog.createdAt));
}

async function countRows(table: "products" | "variants" | "images" | "audit") {
  if (table === "products") {
    const [row] = await db
      .select({ total: sql<number>`count(*)::int` })
      .from(schema.products);
    return row?.total ?? 0;
  }
  if (table === "variants") {
    const [row] = await db
      .select({ total: sql<number>`count(*)::int` })
      .from(schema.productVariants);
    return row?.total ?? 0;
  }
  if (table === "images") {
    const [row] = await db
      .select({ total: sql<number>`count(*)::int` })
      .from(schema.productImages);
    return row?.total ?? 0;
  }
  const [row] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(schema.auditLog);
  return row?.total ?? 0;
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

describe("CRUD de marcas", () => {
  it("crea, actualiza y elimina una marca con auditoría", async () => {
    const created = await createBrand(db, actorId, {
      name: "Armaf",
      slug: "armaf",
      logoUrl: "",
    });

    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const updated = await updateBrand(db, actorId, created.data.id, {
      name: "Armaf París",
      slug: "armaf-paris",
      logoUrl: "https://cdn.example.com/armaf.png",
    });
    expect(updated.ok).toBe(true);

    const [brand] = await db
      .select()
      .from(schema.brands)
      .where(eq(schema.brands.id, created.data.id));
    expect(brand?.name).toBe("Armaf París");
    expect(brand?.slug).toBe("armaf-paris");
    expect(brand?.logoUrl).toBe("https://cdn.example.com/armaf.png");

    const removed = await deleteBrand(db, actorId, created.data.id);
    expect(removed.ok).toBe(true);

    const [missing] = await db
      .select()
      .from(schema.brands)
      .where(eq(schema.brands.id, created.data.id));
    expect(missing).toBeUndefined();

    const audits = await getAuditRows();
    expect(audits.map((row) => row.action)).toEqual([
      "brand.create",
      "brand.update",
      "brand.delete",
    ]);
    expect(audits.every((row) => row.actorId === actorId)).toBe(true);
    expect(audits.every((row) => row.entity === "brand")).toBe(true);
  });

  it("guarda un isotipo WebP subido en la base con URL interna y auditoría", async () => {
    const logoBytes = Buffer.from([0x52, 0x49, 0x46, 0x46, 0x01, 0x02, 0x03]);

    const created = await createBrand(
      db,
      actorId,
      { name: "Nueva Casa", slug: "nueva-casa", logoUrl: "" },
      { data: logoBytes, mimeType: "image/webp" },
    );
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const [brand] = await db
      .select()
      .from(schema.brands)
      .where(eq(schema.brands.id, created.data.id));
    expect(brand).toMatchObject({
      name: "Nueva Casa",
      slug: "nueva-casa",
      logoUrl: `/api/brand-logo/${created.data.id}`,
      logoMimeType: "image/webp",
    });
    expect(brand?.logoData?.equals(logoBytes)).toBe(true);

    const uploadedLogo = await getUploadedBrandLogoById(db, created.data.id);
    expect(uploadedLogo?.mimeType).toBe("image/webp");
    expect(uploadedLogo?.data.equals(logoBytes)).toBe(true);

    const audits = await getAuditRows();
    expect(audits[0]).toMatchObject({
      action: "brand.create",
      entity: "brand",
      entityId: created.data.id,
    });
    expect(audits[0]?.diff).toMatchObject({
      after: { uploadedLogo: true, logoBytes: logoBytes.length },
    });
  });

  it("rechaza nombre duplicado sin distinguir mayúsculas", async () => {
    const result = await createBrand(db, actorId, {
      name: "LATTAFA",
      slug: "lattafa-2",
      logoUrl: "",
    });

    expect(result).toMatchObject({
      ok: false,
      code: "duplicate",
      message: "Ya existe una marca con ese nombre.",
    });
    expect(await countRows("audit")).toBe(0);
  });

  it("no elimina una marca con productos y revierte la auditoría", async () => {
    await insertProductRow({ slug: "producto-con-marca" });

    const result = await deleteBrand(db, actorId, brandId);

    expect(result).toMatchObject({ ok: false, code: "in_use" });
    if (!result.ok) {
      expect(result.message).toMatch(/productos asociados/);
    }

    const [brand] = await db
      .select()
      .from(schema.brands)
      .where(eq(schema.brands.id, brandId));
    expect(brand).toBeDefined();
    expect(await countRows("audit")).toBe(0);
  });
});

describe("CRUD de familias olfativas", () => {
  it("crea, actualiza y elimina una familia con auditoría", async () => {
    const created = await createFamily(db, actorId, {
      name: "Amaderada",
      slug: "amaderada",
      description: "Cedro y vetiver.",
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const updated = await updateFamily(db, actorId, created.data.id, {
      name: "Amaderada intensa",
      slug: "amaderada-intensa",
      description: "",
    });
    expect(updated.ok).toBe(true);

    const [family] = await db
      .select()
      .from(schema.olfactoryFamilies)
      .where(eq(schema.olfactoryFamilies.id, created.data.id));
    expect(family?.name).toBe("Amaderada intensa");
    expect(family?.description).toBeNull();

    const removed = await deleteFamily(db, actorId, created.data.id);
    expect(removed.ok).toBe(true);

    const audits = await getAuditRows();
    expect(audits.map((row) => row.action)).toEqual([
      "family.create",
      "family.update",
      "family.delete",
    ]);
  });

  it("no elimina una familia con productos", async () => {
    await insertProductRow({ slug: "producto-con-familia" });

    const result = await deleteFamily(db, actorId, familyId);

    expect(result).toMatchObject({ ok: false, code: "in_use" });
    if (!result.ok) {
      expect(result.message).toMatch(/productos asociados/);
    }
    expect(await countRows("audit")).toBe(0);
  });
});

describe("CRUD de preguntas frecuentes", () => {
  it("crea, actualiza y elimina una FAQ con auditoría", async () => {
    const created = await createFaq(db, actorId, {
      question: "¿Hacen envíos nacionales?",
      answer: "Sí, coordinamos envíos a todo el país por WhatsApp.",
      category: "Envíos",
      position: 3,
      isPublished: true,
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const updated = await updateFaq(db, actorId, created.data.id, {
      question: "¿Hacen envíos a todo el país?",
      answer: "Sí, coordinamos envíos nacionales por WhatsApp.",
      category: "",
      position: 1,
      isPublished: false,
    });
    expect(updated.ok).toBe(true);

    const [faq] = await db
      .select()
      .from(schema.faqs)
      .where(eq(schema.faqs.id, created.data.id));
    expect(faq?.question).toBe("¿Hacen envíos a todo el país?");
    expect(faq?.category).toBeNull();
    expect(faq?.isPublished).toBe(false);

    const removed = await deleteFaq(db, actorId, created.data.id);
    expect(removed.ok).toBe(true);
    expect(await db.select().from(schema.faqs)).toHaveLength(0);

    const audits = await getAuditRows();
    expect(audits.map((row) => row.action)).toEqual([
      "faq.create",
      "faq.update",
      "faq.delete",
    ]);
  });
});

describe("creación y edición de productos", () => {
  it("crea un borrador con variante inicial, imagen placeholder y auditoría", async () => {
    const result = await createProduct(db, actorId, {
      product: productInput(),
      variant: variantInput(),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.version).toBe(1);

    const [product] = await db
      .select()
      .from(schema.products)
      .where(eq(schema.products.id, result.data.id));
    expect(product?.status).toBe("draft");
    expect(product?.featured).toBe(true);
    expect(product?.notesTop).toEqual(["Oud", "Azafrán"]);

    const variants = await db
      .select()
      .from(schema.productVariants)
      .where(eq(schema.productVariants.productId, result.data.id));
    expect(variants).toHaveLength(1);
    expect(variants[0]).toMatchObject({
      sizeMl: 50,
      priceCents: 4500,
      stock: 6,
      sku: "LAT-OUD-50",
      isActive: true,
      version: 1,
    });

    const images = await db
      .select()
      .from(schema.productImages)
      .where(eq(schema.productImages.productId, result.data.id));
    expect(images).toHaveLength(1);
    expect(images[0]).toMatchObject({
      url: "/img/products/placeholder.jpg",
      alt: "Imagen de referencia de Oud Mood",
      position: 0,
      isPrimary: true,
    });

    const audits = await getAuditRows();
    expect(audits).toHaveLength(1);
    expect(audits[0]).toMatchObject({
      actorId,
      action: "product.create",
      entity: "product",
      entityId: result.data.id,
    });
    expect(audits[0]?.diff).toMatchObject({ after: { status: "draft" } });
  });

  it("revierte todo si falla la auditoría", async () => {
    const result = await createProduct(db, randomUUID(), {
      product: productInput(),
      variant: variantInput(),
    });

    expect(result).toMatchObject({ ok: false, code: "validation" });
    if (!result.ok) {
      expect(result.message).toMatch(/sesión/);
    }
    expect(await countRows("products")).toBe(0);
    expect(await countRows("variants")).toBe(0);
    expect(await countRows("images")).toBe(0);
    expect(await countRows("audit")).toBe(0);
  });

  it("rechaza marca inexistente y slug duplicado sin persistir", async () => {
    const missingBrand = await createProduct(db, actorId, {
      product: productInput({ brandId: randomUUID() }),
      variant: variantInput(),
    });

    expect(missingBrand).toMatchObject({
      ok: false,
      code: "validation",
      message: "La marca seleccionada no existe.",
    });
    expect(await countRows("products")).toBe(0);
    expect(await countRows("audit")).toBe(0);

    const first = await createProduct(db, actorId, {
      product: productInput(),
      variant: variantInput(),
    });
    expect(first.ok).toBe(true);

    const duplicate = await createProduct(db, actorId, {
      product: productInput({ name: "Otro oud" }),
      variant: variantInput({ sku: "OTRO-SKU-50" }),
    });
    expect(duplicate).toMatchObject({
      ok: false,
      code: "duplicate",
      message: "Ya existe un producto con ese slug.",
    });
    expect(await countRows("products")).toBe(1);
    expect(await countRows("audit")).toBe(1);
  });

  it("actualiza con bloqueo optimista y rechaza versiones viejas", async () => {
    const created = await createProduct(db, actorId, {
      product: productInput(),
      variant: variantInput(),
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const updated = await updateProduct(
      db,
      actorId,
      created.data.id,
      1,
      productInput({ name: "Oud Mood Intense", notesBase: ["Ámbar", "Oud"] }),
    );
    expect(updated.ok).toBe(true);
    if (!updated.ok) return;
    expect(updated.data.version).toBe(2);

    const stale = await updateProduct(
      db,
      actorId,
      created.data.id,
      1,
      productInput({ name: "Nombre viejo" }),
    );
    expect(stale).toMatchObject({ ok: false, code: "conflict" });

    const [product] = await db
      .select()
      .from(schema.products)
      .where(eq(schema.products.id, created.data.id));
    expect(product?.name).toBe("Oud Mood Intense");
    expect(product?.version).toBe(2);
    expect(await countRows("audit")).toBe(2);
  });
});

describe("publicación y archivado", () => {
  it("publica, despublica, republica y archiva conservando publishedAt", async () => {
    const created = await createProduct(db, actorId, {
      product: productInput(),
      variant: variantInput(),
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const published = await publishProduct(db, actorId, created.data.id, 1);
    expect(published.ok).toBe(true);
    if (!published.ok) return;

    const [afterPublish] = await db
      .select()
      .from(schema.products)
      .where(eq(schema.products.id, created.data.id));
    expect(afterPublish?.status).toBe("published");
    expect(afterPublish?.publishedAt).not.toBeNull();
    expect(afterPublish?.version).toBe(2);

    const publishedAt = afterPublish.publishedAt;

    const unpublished = await unpublishProduct(db, actorId, created.data.id, 2);
    expect(unpublished.ok).toBe(true);
    if (!unpublished.ok) return;

    const republished = await publishProduct(db, actorId, created.data.id, 3);
    expect(republished.ok).toBe(true);

    const [afterRepublish] = await db
      .select()
      .from(schema.products)
      .where(eq(schema.products.id, created.data.id));
    expect(afterRepublish?.status).toBe("published");
    expect(afterRepublish?.publishedAt?.getTime()).toBe(publishedAt?.getTime());

    const archived = await archiveProduct(db, actorId, created.data.id, 4);
    expect(archived.ok).toBe(true);

    const [afterArchive] = await db
      .select()
      .from(schema.products)
      .where(eq(schema.products.id, created.data.id));
    expect(afterArchive?.status).toBe("archived");
    expect(afterArchive?.publishedAt?.getTime()).toBe(publishedAt?.getTime());

    const audits = await getAuditRows();
    expect(audits.map((row) => row.action)).toEqual([
      "product.create",
      "product.publish",
      "product.unpublish",
      "product.publish",
      "product.archive",
    ]);
  });

  it("no publica sin variante activa con precio ni sin imagen", async () => {
    const withoutPrice = await createProduct(db, actorId, {
      product: productInput(),
      variant: variantInput({ priceCents: 0 }),
    });
    expect(withoutPrice.ok).toBe(true);
    if (!withoutPrice.ok) return;

    const failedPrice = await publishProduct(db, actorId, withoutPrice.data.id, 1);
    expect(failedPrice).toMatchObject({ ok: false, code: "invariant" });
    if (!failedPrice.ok) {
      expect(failedPrice.message).toMatch(/variante activa con precio/);
    }

    const [stillDraft] = await db
      .select()
      .from(schema.products)
      .where(eq(schema.products.id, withoutPrice.data.id));
    expect(stillDraft?.status).toBe("draft");
    expect(stillDraft?.version).toBe(1);

    const product = await insertProductRow({ slug: "sin-imagen" });
    await insertVariantRow(product.id, { sku: "SIN-IMAGEN-50" });

    const failedImage = await publishProduct(db, actorId, product.id, 1);
    expect(failedImage).toMatchObject({ ok: false, code: "invariant" });
    if (!failedImage.ok) {
      expect(failedImage.message).toMatch(/imagen/);
    }
    expect(await countRows("audit")).toBe(1);
  });

  it("protege la última variante publicable de un producto publicado", async () => {
    const created = await createProduct(db, actorId, {
      product: productInput(),
      variant: variantInput(),
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const variants = await db
      .select()
      .from(schema.productVariants)
      .where(eq(schema.productVariants.productId, created.data.id));
    const firstVariant = variants[0];
    expect(firstVariant).toBeDefined();
    if (!firstVariant) return;

    const published = await publishProduct(db, actorId, created.data.id, 1);
    expect(published.ok).toBe(true);
    if (!published.ok) return;

    const disableLast = await updateVariant(db, actorId, firstVariant.id, 1, {
      ...variantInput(),
      priceCents: 0,
    });
    expect(disableLast).toMatchObject({ ok: false, code: "invariant" });

    const [unchanged] = await db
      .select()
      .from(schema.productVariants)
      .where(eq(schema.productVariants.id, firstVariant.id));
    expect(unchanged?.priceCents).toBe(4500);
    expect(unchanged?.version).toBe(1);

    const secondVariant = await createVariant(db, actorId, created.data.id, {
      sizeMl: 100,
      priceCents: 7500,
      stock: 2,
      sku: "LAT-OUD-100",
      isActive: true,
    });
    expect(secondVariant.ok).toBe(true);
    if (!secondVariant.ok) return;

    const allowed = await updateVariant(db, actorId, firstVariant.id, 1, {
      ...variantInput(),
      priceCents: 0,
    });
    expect(allowed.ok).toBe(true);

    const removeLastReady = await deleteVariant(db, actorId, secondVariant.data.id);
    expect(removeLastReady).toMatchObject({ ok: false, code: "invariant" });
  });

  it("no permite dejar un producto sin variantes", async () => {
    const created = await createProduct(db, actorId, {
      product: productInput(),
      variant: variantInput(),
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const [variant] = await db
      .select()
      .from(schema.productVariants)
      .where(eq(schema.productVariants.productId, created.data.id));
    expect(variant).toBeDefined();
    if (!variant) return;

    const result = await deleteVariant(db, actorId, variant.id);
    expect(result).toMatchObject({ ok: false, code: "invariant" });
    expect(await countRows("variants")).toBe(1);
  });
});

describe("eliminación de productos", () => {
  it("exige confirmar con el slug y borra variantes e imágenes en cascada", async () => {
    const created = await createProduct(db, actorId, {
      product: productInput(),
      variant: variantInput(),
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    await createVariant(db, actorId, created.data.id, {
      sizeMl: 100,
      priceCents: 7500,
      stock: 3,
      sku: "LAT-OUD-100",
      isActive: true,
    });
    await createImage(
      db,
      actorId,
      created.data.id,
      imageInput({ alt: "Segunda imagen" }),
    );

    const wrong = await deleteProduct(db, actorId, created.data.id, "slug-incorrecto");
    expect(wrong).toMatchObject({ ok: false, code: "validation" });
    expect(await countRows("products")).toBe(1);

    const removed = await deleteProduct(db, actorId, created.data.id, "lattafa-oud-mood");
    expect(removed.ok).toBe(true);
    expect(await countRows("products")).toBe(0);
    expect(await countRows("variants")).toBe(0);
    expect(await countRows("images")).toBe(0);

    const audits = await getAuditRows();
    expect(audits.map((row) => row.action)).toContain("product.delete");
  });
});

describe("gestión de imágenes", () => {
  it("guarda una imagen JPG subida en la base con su URL interna y auditoría", async () => {
    const created = await createProduct(db, actorId, {
      product: productInput(),
      variant: variantInput(),
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const jpgBytes = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0xff, 0xd9]);
    const uploaded = await createUploadedImage(db, actorId, created.data.id, {
      alt: "Oud Mood subido en JPG",
      isPrimary: false,
      data: jpgBytes,
      mimeType: "image/jpeg",
    });
    expect(uploaded.ok).toBe(true);
    if (!uploaded.ok) return;

    const [row] = await db
      .select()
      .from(schema.productImages)
      .where(eq(schema.productImages.id, uploaded.data.id));
    expect(row).toMatchObject({
      url: `/api/media/${uploaded.data.id}`,
      storageKey: `products/lattafa-oud-mood/${uploaded.data.id}.jpg`,
      alt: "Oud Mood subido en JPG",
      position: 1,
      isPrimary: false,
      mimeType: "image/jpeg",
    });
    expect(row?.data?.equals(jpgBytes)).toBe(true);

    const audits = await getAuditRows();
    expect(audits.map((entry) => entry.action)).toContain("image.upload");
  });

  it("crea, reordena, marca principal y elimina imágenes con auditoría", async () => {
    const created = await createProduct(db, actorId, {
      product: productInput(),
      variant: variantInput(),
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const second = await createImage(
      db,
      actorId,
      created.data.id,
      imageInput({ url: "https://cdn.example.com/oud-2.jpg", alt: "Oud Mood lateral" }),
    );
    expect(second.ok).toBe(true);
    if (!second.ok) return;

    const imagesAfterCreate = await db
      .select()
      .from(schema.productImages)
      .where(eq(schema.productImages.productId, created.data.id))
      .orderBy(asc(schema.productImages.position));
    expect(imagesAfterCreate).toHaveLength(2);
    expect(imagesAfterCreate[1]).toMatchObject({ position: 1, isPrimary: false });

    const primary = await setPrimaryImage(db, actorId, second.data.id);
    expect(primary.ok).toBe(true);

    const imagesAfterPrimary = await db
      .select()
      .from(schema.productImages)
      .where(eq(schema.productImages.productId, created.data.id))
      .orderBy(asc(schema.productImages.position));
    expect(imagesAfterPrimary.filter((image) => image.isPrimary)).toHaveLength(1);
    expect(imagesAfterPrimary[1]?.isPrimary).toBe(true);

    const moved = await moveImage(db, actorId, second.data.id, "up");
    expect(moved.ok).toBe(true);

    const imagesAfterMove = await db
      .select()
      .from(schema.productImages)
      .where(eq(schema.productImages.productId, created.data.id))
      .orderBy(asc(schema.productImages.position));
    expect(imagesAfterMove[0]?.id).toBe(second.data.id);
    expect(imagesAfterMove[0]?.position).toBe(0);
    expect(imagesAfterMove[1]?.position).toBe(1);

    const removed = await deleteImage(db, actorId, second.data.id);
    expect(removed.ok).toBe(true);

    const imagesAfterDelete = await db
      .select()
      .from(schema.productImages)
      .where(eq(schema.productImages.productId, created.data.id));
    expect(imagesAfterDelete).toHaveLength(1);
    expect(imagesAfterDelete[0]).toMatchObject({ position: 0, isPrimary: true });

    const actions = (await getAuditRows()).map((row) => row.action);
    expect(actions).toEqual([
      "product.create",
      "image.create",
      "image.primary",
      "image.reorder",
      "image.delete",
    ]);
  });

  it("no quita la imagen principal ni permite dejar sin imagen un producto publicado", async () => {
    const created = await createProduct(db, actorId, {
      product: productInput(),
      variant: variantInput(),
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const [onlyImage] = await db
      .select()
      .from(schema.productImages)
      .where(eq(schema.productImages.productId, created.data.id));
    expect(onlyImage).toBeDefined();
    if (!onlyImage) return;

    const unsetPrimary = await updateImage(db, actorId, onlyImage.id, {
      url: onlyImage.url,
      alt: onlyImage.alt,
      isPrimary: false,
    });
    expect(unsetPrimary).toMatchObject({ ok: false, code: "invariant" });

    const published = await publishProduct(db, actorId, created.data.id, 1);
    expect(published.ok).toBe(true);
    if (!published.ok) return;

    const removeOnly = await deleteImage(db, actorId, onlyImage.id);
    expect(removeOnly).toMatchObject({ ok: false, code: "invariant" });
    expect(await countRows("images")).toBe(1);
  });

  it("permite quitar la última imagen de un borrador", async () => {
    const created = await createProduct(db, actorId, {
      product: productInput(),
      variant: variantInput(),
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const [onlyImage] = await db
      .select()
      .from(schema.productImages)
      .where(eq(schema.productImages.productId, created.data.id));
    expect(onlyImage).toBeDefined();
    if (!onlyImage) return;

    const removed = await deleteImage(db, actorId, onlyImage.id);
    expect(removed.ok).toBe(true);
    expect(await countRows("images")).toBe(0);
  });
});

describe("consultas del panel", () => {
  it("lista productos y calcula métricas por estado", async () => {
    const first = await createProduct(db, actorId, {
      product: productInput(),
      variant: variantInput(),
    });
    expect(first.ok).toBe(true);
    if (!first.ok) return;

    const second = await createProduct(db, actorId, {
      product: productInput({
        name: "Asad",
        slug: "lattafa-asad",
        featured: false,
      }),
      variant: variantInput({ sizeMl: 100, sku: "LAT-ASAD-100" }),
    });
    expect(second.ok).toBe(true);
    if (!second.ok) return;

    const published = await publishProduct(db, actorId, first.data.id, 1);
    expect(published.ok).toBe(true);

    const products = await listAdminProducts(db);
    expect(products).toHaveLength(2);
    expect(products.map((product) => product.name)).toContain("Oud Mood");

    const stats = await getDashboardStats(db);
    expect(stats.products).toEqual({
      total: 2,
      published: 1,
      draft: 1,
      archived: 0,
    });
    expect(stats.brands).toBe(1);
    expect(stats.families).toBe(1);
  });
});
