import { asc, desc, eq, sql } from "drizzle-orm";

import type { Database } from "@/db/client";
import {
  brands,
  faqs,
  olfactoryFamilies,
  productImages,
  productVariants,
  products,
} from "@/db/schema";

export async function listAdminProducts(database: Database) {
  return database
    .select({
      id: products.id,
      name: products.name,
      slug: products.slug,
      status: products.status,
      type: products.type,
      featured: products.featured,
      version: products.version,
      updatedAt: products.updatedAt,
      brandName: brands.name,
      familyName: olfactoryFamilies.name,
    })
    .from(products)
    .innerJoin(brands, eq(products.brandId, brands.id))
    .innerJoin(olfactoryFamilies, eq(products.familyId, olfactoryFamilies.id))
    .orderBy(desc(products.updatedAt), asc(products.name));
}

export async function getAdminProductDetail(database: Database, productId: string) {
  const [row] = await database
    .select({
      product: products,
      brandName: brands.name,
      familyName: olfactoryFamilies.name,
    })
    .from(products)
    .innerJoin(brands, eq(products.brandId, brands.id))
    .innerJoin(olfactoryFamilies, eq(products.familyId, olfactoryFamilies.id))
    .where(eq(products.id, productId))
    .limit(1);

  if (!row) {
    return null;
  }

  const [variants, images] = await Promise.all([
    database
      .select()
      .from(productVariants)
      .where(eq(productVariants.productId, productId))
      .orderBy(asc(productVariants.sizeMl)),
    database
      .select({
        id: productImages.id,
        productId: productImages.productId,
        storageKey: productImages.storageKey,
        url: productImages.url,
        alt: productImages.alt,
        position: productImages.position,
        isPrimary: productImages.isPrimary,
        mimeType: productImages.mimeType,
        createdAt: productImages.createdAt,
      })
      .from(productImages)
      .where(eq(productImages.productId, productId))
      .orderBy(asc(productImages.position)),
  ]);

  return {
    product: row.product,
    brandName: row.brandName,
    familyName: row.familyName,
    variants,
    images,
  };
}

export async function listAdminBrands(database: Database) {
  return database
    .select({
      id: brands.id,
      name: brands.name,
      slug: brands.slug,
      logoUrl: brands.logoUrl,
      updatedAt: brands.updatedAt,
      productCount: sql<number>`count(${products.id})::int`,
    })
    .from(brands)
    .leftJoin(products, eq(products.brandId, brands.id))
    .groupBy(brands.id)
    .orderBy(asc(brands.name));
}

export async function getBrandById(database: Database, brandId: string) {
  const [brand] = await database
    .select({
      id: brands.id,
      name: brands.name,
      slug: brands.slug,
      logoUrl: brands.logoUrl,
      logoMimeType: brands.logoMimeType,
      createdAt: brands.createdAt,
      updatedAt: brands.updatedAt,
    })
    .from(brands)
    .where(eq(brands.id, brandId))
    .limit(1);

  return brand ?? null;
}

export async function listAdminFamilies(database: Database) {
  return database
    .select({
      id: olfactoryFamilies.id,
      name: olfactoryFamilies.name,
      slug: olfactoryFamilies.slug,
      description: olfactoryFamilies.description,
      updatedAt: olfactoryFamilies.updatedAt,
      productCount: sql<number>`count(${products.id})::int`,
    })
    .from(olfactoryFamilies)
    .leftJoin(products, eq(products.familyId, olfactoryFamilies.id))
    .groupBy(olfactoryFamilies.id)
    .orderBy(asc(olfactoryFamilies.name));
}

export async function getFamilyById(database: Database, familyId: string) {
  const [family] = await database
    .select()
    .from(olfactoryFamilies)
    .where(eq(olfactoryFamilies.id, familyId))
    .limit(1);

  return family ?? null;
}

export async function listAdminFaqs(database: Database) {
  return database.select().from(faqs).orderBy(asc(faqs.position), asc(faqs.createdAt));
}

export async function getFaqById(database: Database, faqId: string) {
  const [faq] = await database.select().from(faqs).where(eq(faqs.id, faqId)).limit(1);

  return faq ?? null;
}

export async function getDashboardStats(database: Database) {
  const [productRow] = await database
    .select({
      total: sql<number>`count(*)::int`,
      published: sql<number>`count(*) filter (where ${products.status} = 'published')::int`,
      draft: sql<number>`count(*) filter (where ${products.status} = 'draft')::int`,
      archived: sql<number>`count(*) filter (where ${products.status} = 'archived')::int`,
    })
    .from(products);

  const [brandRow] = await database
    .select({ total: sql<number>`count(*)::int` })
    .from(brands);

  const [familyRow] = await database
    .select({ total: sql<number>`count(*)::int` })
    .from(olfactoryFamilies);

  const [faqRow] = await database
    .select({
      total: sql<number>`count(*)::int`,
      published: sql<number>`count(*) filter (where ${faqs.isPublished} = true)::int`,
    })
    .from(faqs);

  return {
    products: productRow ?? { total: 0, published: 0, draft: 0, archived: 0 },
    brands: brandRow?.total ?? 0,
    families: familyRow?.total ?? 0,
    faqs: faqRow ?? { total: 0, published: 0 },
  };
}
