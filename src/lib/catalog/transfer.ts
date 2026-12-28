import { sql } from "drizzle-orm";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { z } from "zod";

import * as schema from "../../db/schema";

export type TransferDatabase = PostgresJsDatabase<typeof schema>;

export const CATALOG_TRANSFER_VERSION = 1;

const isoDateSchema = z
  .string()
  .refine((value) => !Number.isNaN(Date.parse(value)), "Fecha ISO inválida");

const base64Schema = z
  .string()
  .refine(
    (value) =>
      value.length % 4 === 0 &&
      (value.length === 0 || /^[A-Za-z0-9+/]+={0,2}$/.test(value)),
    "Contenido base64 inválido",
  );

const brandSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  slug: z.string().min(1),
  logoUrl: z.string().nullable(),
  logoMimeType: z.literal("image/webp").nullable(),
  logoData: base64Schema.nullable(),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
});

const familySchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().nullable(),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
});

const productSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  slug: z.string().min(1),
  brandId: z.uuid(),
  familyId: z.uuid(),
  type: z.enum(["arabe", "disenador"]),
  gender: z.enum(["femenino", "masculino", "unisex"]).nullable(),
  concentration: z.enum(["edc", "edt", "edp", "parfum", "extrait"]).nullable(),
  notesTop: z.array(z.string()),
  notesHeart: z.array(z.string()),
  notesBase: z.array(z.string()),
  description: z.string().nullable(),
  status: z.enum(["draft", "published", "archived"]),
  featured: z.boolean(),
  version: z.number().int().min(1),
  publishedAt: isoDateSchema.nullable(),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
});

const variantSchema = z.object({
  id: z.uuid(),
  productId: z.uuid(),
  sizeMl: z.number().int().min(1),
  priceCents: z.number().int().min(0),
  stock: z.number().int().min(0),
  sku: z.string().min(1),
  isActive: z.boolean(),
  version: z.number().int().min(1),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
});

const imageSchema = z.object({
  id: z.uuid(),
  productId: z.uuid(),
  storageKey: z.string().min(1),
  url: z.string().min(1),
  alt: z.string().min(1),
  position: z.number().int().min(0),
  isPrimary: z.boolean(),
  mimeType: z.literal("image/jpeg").nullable(),
  data: base64Schema.nullable(),
  createdAt: isoDateSchema,
});

const faqSchema = z.object({
  id: z.uuid(),
  question: z.string().min(1),
  answer: z.string().min(1),
  category: z.string().nullable(),
  position: z.number().int().min(0),
  isPublished: z.boolean(),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
});

const countsSchema = z.object({
  brands: z.number().int().min(0),
  families: z.number().int().min(0),
  products: z.number().int().min(0),
  variants: z.number().int().min(0),
  images: z.number().int().min(0),
  faqs: z.number().int().min(0),
});

export type CatalogTransferCounts = z.infer<typeof countsSchema>;

export const catalogTransferSchema = z
  .object({
    version: z.literal(CATALOG_TRANSFER_VERSION),
    exportedAt: isoDateSchema,
    counts: countsSchema,
    brands: z.array(brandSchema),
    families: z.array(familySchema),
    products: z.array(productSchema),
    variants: z.array(variantSchema),
    images: z.array(imageSchema),
    faqs: z.array(faqSchema),
  })
  .superRefine((data, ctx) => {
    const expectedCounts: CatalogTransferCounts = {
      brands: data.brands.length,
      families: data.families.length,
      products: data.products.length,
      variants: data.variants.length,
      images: data.images.length,
      faqs: data.faqs.length,
    };

    for (const key of Object.keys(expectedCounts) as Array<keyof CatalogTransferCounts>) {
      if (data.counts[key] !== expectedCounts[key]) {
        ctx.addIssue({
          code: "custom",
          path: ["counts", key],
          message: `El conteo de ${key} no coincide con las filas exportadas`,
        });
      }
    }

    const brandIds = new Set(data.brands.map((brand) => brand.id));
    const familyIds = new Set(data.families.map((family) => family.id));
    const productIds = new Set(data.products.map((product) => product.id));

    for (const [index, product] of data.products.entries()) {
      if (!brandIds.has(product.brandId)) {
        ctx.addIssue({
          code: "custom",
          path: ["products", index, "brandId"],
          message: "La marca referenciada no existe en la exportación",
        });
      }
      if (!familyIds.has(product.familyId)) {
        ctx.addIssue({
          code: "custom",
          path: ["products", index, "familyId"],
          message: "La familia referenciada no existe en la exportación",
        });
      }
    }

    for (const [index, variant] of data.variants.entries()) {
      if (!productIds.has(variant.productId)) {
        ctx.addIssue({
          code: "custom",
          path: ["variants", index, "productId"],
          message: "El producto de la variante no existe en la exportación",
        });
      }
    }

    for (const [index, image] of data.images.entries()) {
      if (!productIds.has(image.productId)) {
        ctx.addIssue({
          code: "custom",
          path: ["images", index, "productId"],
          message: "El producto de la imagen no existe en la exportación",
        });
      }
      if ((image.data === null) !== (image.mimeType === null)) {
        ctx.addIssue({
          code: "custom",
          path: ["images", index, "data"],
          message: "La imagen debe tener data y mimeType juntos o ambos nulos",
        });
      }
    }

    for (const [index, brand] of data.brands.entries()) {
      if ((brand.logoData === null) !== (brand.logoMimeType === null)) {
        ctx.addIssue({
          code: "custom",
          path: ["brands", index, "logoData"],
          message: "La marca debe tener logoData y logoMimeType juntos o ambos nulos",
        });
      }
    }
  });

export type CatalogTransferFile = z.infer<typeof catalogTransferSchema>;

export class CatalogImportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CatalogImportError";
  }
}

export type ImportCatalogOptions = {
  replace?: boolean;
  dryRun?: boolean;
};

export type ImportCatalogResult = {
  dryRun: boolean;
  replaced: boolean;
  before: CatalogTransferCounts;
  imported: CatalogTransferCounts;
};

function toBase64(value: Buffer | null): string | null {
  return value ? value.toString("base64") : null;
}

function fromBase64(value: string | null): Buffer | null {
  return value === null ? null : Buffer.from(value, "base64");
}

function toIso(value: Date): string {
  return value.toISOString();
}

function toNullableIso(value: Date | null): string | null {
  return value ? value.toISOString() : null;
}

async function readCatalogCounts(
  executor: Pick<TransferDatabase, "select">,
): Promise<CatalogTransferCounts> {
  const count = sql<number>`count(*)::int`;
  const [brandRow] = await executor.select({ value: count }).from(schema.brands);
  const [familyRow] = await executor
    .select({ value: count })
    .from(schema.olfactoryFamilies);
  const [productRow] = await executor.select({ value: count }).from(schema.products);
  const [variantRow] = await executor
    .select({ value: count })
    .from(schema.productVariants);
  const [imageRow] = await executor.select({ value: count }).from(schema.productImages);
  const [faqRow] = await executor.select({ value: count }).from(schema.faqs);

  return {
    brands: brandRow?.value ?? 0,
    families: familyRow?.value ?? 0,
    products: productRow?.value ?? 0,
    variants: variantRow?.value ?? 0,
    images: imageRow?.value ?? 0,
    faqs: faqRow?.value ?? 0,
  };
}

export async function exportCatalog(
  database: TransferDatabase,
): Promise<CatalogTransferFile> {
  return database.transaction(async (tx) => {
    const brands = await tx.select().from(schema.brands);
    const families = await tx.select().from(schema.olfactoryFamilies);
    const products = await tx.select().from(schema.products);
    const variants = await tx.select().from(schema.productVariants);
    const images = await tx.select().from(schema.productImages);
    const faqs = await tx.select().from(schema.faqs);

    return catalogTransferSchema.parse({
      version: CATALOG_TRANSFER_VERSION,
      exportedAt: new Date().toISOString(),
      counts: {
        brands: brands.length,
        families: families.length,
        products: products.length,
        variants: variants.length,
        images: images.length,
        faqs: faqs.length,
      },
      brands: brands.map((brand) => ({
        id: brand.id,
        name: brand.name,
        slug: brand.slug,
        logoUrl: brand.logoUrl,
        logoMimeType: brand.logoMimeType,
        logoData: toBase64(brand.logoData),
        createdAt: toIso(brand.createdAt),
        updatedAt: toIso(brand.updatedAt),
      })),
      families: families.map((family) => ({
        id: family.id,
        name: family.name,
        slug: family.slug,
        description: family.description,
        createdAt: toIso(family.createdAt),
        updatedAt: toIso(family.updatedAt),
      })),
      products: products.map((product) => ({
        id: product.id,
        name: product.name,
        slug: product.slug,
        brandId: product.brandId,
        familyId: product.familyId,
        type: product.type,
        gender: product.gender,
        concentration: product.concentration,
        notesTop: product.notesTop,
        notesHeart: product.notesHeart,
        notesBase: product.notesBase,
        description: product.description,
        status: product.status,
        featured: product.featured,
        version: product.version,
        publishedAt: toNullableIso(product.publishedAt),
        createdAt: toIso(product.createdAt),
        updatedAt: toIso(product.updatedAt),
      })),
      variants: variants.map((variant) => ({
        id: variant.id,
        productId: variant.productId,
        sizeMl: variant.sizeMl,
        priceCents: variant.priceCents,
        stock: variant.stock,
        sku: variant.sku,
        isActive: variant.isActive,
        version: variant.version,
        createdAt: toIso(variant.createdAt),
        updatedAt: toIso(variant.updatedAt),
      })),
      images: images.map((image) => ({
        id: image.id,
        productId: image.productId,
        storageKey: image.storageKey,
        url: image.url,
        alt: image.alt,
        position: image.position,
        isPrimary: image.isPrimary,
        mimeType: image.mimeType,
        data: toBase64(image.data),
        createdAt: toIso(image.createdAt),
      })),
      faqs: faqs.map((faq) => ({
        id: faq.id,
        question: faq.question,
        answer: faq.answer,
        category: faq.category,
        position: faq.position,
        isPublished: faq.isPublished,
        createdAt: toIso(faq.createdAt),
        updatedAt: toIso(faq.updatedAt),
      })),
    });
  });
}

export async function importCatalog(
  database: TransferDatabase,
  payload: unknown,
  options: ImportCatalogOptions = {},
): Promise<ImportCatalogResult> {
  const parsed = catalogTransferSchema.safeParse(payload);
  if (!parsed.success) {
    throw new CatalogImportError(
      `El archivo de catálogo no es válido: ${parsed.error.issues[0]?.message ?? "formato inesperado"}`,
    );
  }
  const data = parsed.data;

  return database.transaction(async (tx) => {
    const before = await readCatalogCounts(tx);
    const hasExistingData = Object.values(before).some((count) => count > 0);

    if (hasExistingData && !options.replace && !options.dryRun) {
      throw new CatalogImportError(
        "La base destino ya tiene datos de catálogo. Usa --replace solo si quieres reemplazarlos.",
      );
    }

    if (options.dryRun) {
      return {
        dryRun: true,
        replaced: hasExistingData,
        before,
        imported: {
          brands: data.brands.length,
          families: data.families.length,
          products: data.products.length,
          variants: data.variants.length,
          images: data.images.length,
          faqs: data.faqs.length,
        },
      };
    }

    if (hasExistingData) {
      await tx.execute(
        sql`TRUNCATE TABLE product_images, product_variants, products, faqs, olfactory_families, brands RESTART IDENTITY`,
      );
    }

    if (data.brands.length > 0) {
      await tx.insert(schema.brands).values(
        data.brands.map((brand) => ({
          id: brand.id,
          name: brand.name,
          slug: brand.slug,
          logoUrl: brand.logoUrl,
          logoMimeType: brand.logoMimeType,
          logoData: fromBase64(brand.logoData),
          createdAt: new Date(brand.createdAt),
          updatedAt: new Date(brand.updatedAt),
        })),
      );
    }

    if (data.families.length > 0) {
      await tx.insert(schema.olfactoryFamilies).values(
        data.families.map((family) => ({
          id: family.id,
          name: family.name,
          slug: family.slug,
          description: family.description,
          createdAt: new Date(family.createdAt),
          updatedAt: new Date(family.updatedAt),
        })),
      );
    }

    if (data.products.length > 0) {
      await tx.insert(schema.products).values(
        data.products.map((product) => ({
          id: product.id,
          name: product.name,
          slug: product.slug,
          brandId: product.brandId,
          familyId: product.familyId,
          type: product.type,
          gender: product.gender,
          concentration: product.concentration,
          notesTop: product.notesTop,
          notesHeart: product.notesHeart,
          notesBase: product.notesBase,
          description: product.description,
          status: product.status,
          featured: product.featured,
          version: product.version,
          publishedAt: product.publishedAt ? new Date(product.publishedAt) : null,
          createdAt: new Date(product.createdAt),
          updatedAt: new Date(product.updatedAt),
        })),
      );
    }

    if (data.variants.length > 0) {
      await tx.insert(schema.productVariants).values(
        data.variants.map((variant) => ({
          id: variant.id,
          productId: variant.productId,
          sizeMl: variant.sizeMl,
          priceCents: variant.priceCents,
          stock: variant.stock,
          sku: variant.sku,
          isActive: variant.isActive,
          version: variant.version,
          createdAt: new Date(variant.createdAt),
          updatedAt: new Date(variant.updatedAt),
        })),
      );
    }

    if (data.images.length > 0) {
      await tx.insert(schema.productImages).values(
        data.images.map((image) => ({
          id: image.id,
          productId: image.productId,
          storageKey: image.storageKey,
          url: image.url,
          alt: image.alt,
          position: image.position,
          isPrimary: image.isPrimary,
          mimeType: image.mimeType,
          data: fromBase64(image.data),
          createdAt: new Date(image.createdAt),
        })),
      );
    }

    if (data.faqs.length > 0) {
      await tx.insert(schema.faqs).values(
        data.faqs.map((faq) => ({
          id: faq.id,
          question: faq.question,
          answer: faq.answer,
          category: faq.category,
          position: faq.position,
          isPublished: faq.isPublished,
          createdAt: new Date(faq.createdAt),
          updatedAt: new Date(faq.updatedAt),
        })),
      );
    }

    const after = await readCatalogCounts(tx);
    const expected: CatalogTransferCounts = {
      brands: data.brands.length,
      families: data.families.length,
      products: data.products.length,
      variants: data.variants.length,
      images: data.images.length,
      faqs: data.faqs.length,
    };

    if (JSON.stringify(after) !== JSON.stringify(expected)) {
      throw new CatalogImportError(
        "Los conteos importados no coinciden con el archivo; se revirtió la transacción.",
      );
    }

    return {
      dryRun: false,
      replaced: hasExistingData,
      before,
      imported: after,
    };
  });
}
