import { and, asc, desc, eq, gt, inArray, sql } from "drizzle-orm";

import type { Database } from "@/db/client";
import {
  brands,
  olfactoryFamilies,
  productImages,
  productVariants,
  products,
} from "@/db/schema";

import { CATALOG_PAGE_SIZE, type CatalogFilters } from "./filters";
import type {
  BrandCatalogSummary,
  CatalogFilterOption,
  CatalogPage,
  CatalogPriceRange,
  CatalogProductCard,
  CatalogProductDetail,
} from "./types";

const PLACEHOLDER_IMAGE = "/img/products/placeholder.jpg";

function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

function escapeLikePattern(value: string): string {
  return value.replace(/[!%_]/g, "!$&");
}

type CatalogCardRow = {
  id: string;
  name: string;
  slug: string;
  type: CatalogProductCard["type"];
  brandName: string;
  brandSlug: string;
  familyName: string;
  familySlug: string;
};

async function loadCatalogCards(
  database: Database,
  rows: CatalogCardRow[],
): Promise<CatalogProductCard[]> {
  if (rows.length === 0) {
    return [];
  }

  const productIds = rows.map((row) => row.id);
  const [variantRows, imageRows] = await Promise.all([
    database
      .select({
        id: productVariants.id,
        productId: productVariants.productId,
        sizeMl: productVariants.sizeMl,
        priceCents: productVariants.priceCents,
        stock: productVariants.stock,
      })
      .from(productVariants)
      .where(
        and(
          inArray(productVariants.productId, productIds),
          eq(productVariants.isActive, true),
          gt(productVariants.priceCents, 0),
        ),
      ),
    database
      .select({
        productId: productImages.productId,
        url: productImages.url,
        alt: productImages.alt,
        isPrimary: productImages.isPrimary,
        position: productImages.position,
      })
      .from(productImages)
      .where(inArray(productImages.productId, productIds))
      .orderBy(asc(productImages.position)),
  ]);

  const variantsByProduct = new Map<
    string,
    { id: string; sizeMl: number; priceCents: number; stock: number }[]
  >();
  for (const variant of variantRows) {
    const list = variantsByProduct.get(variant.productId) ?? [];
    list.push({
      id: variant.id,
      sizeMl: variant.sizeMl,
      priceCents: variant.priceCents,
      stock: variant.stock,
    });
    variantsByProduct.set(variant.productId, list);
  }

  const primaryImageByProduct = new Map<string, { url: string; alt: string }>();
  for (const image of imageRows) {
    const current = primaryImageByProduct.get(image.productId);
    if (!current || image.isPrimary) {
      primaryImageByProduct.set(image.productId, { url: image.url, alt: image.alt });
    }
  }

  return rows.map((row) => {
    const variants = variantsByProduct.get(row.id) ?? [];
    const prices = variants.map((variant) => variant.priceCents);
    const image = primaryImageByProduct.get(row.id);
    const defaultVariant = variants
      .filter((variant) => variant.stock > 0)
      .sort(
        (left, right) =>
          left.priceCents - right.priceCents ||
          left.sizeMl - right.sizeMl ||
          left.id.localeCompare(right.id),
      )[0];

    return {
      ...row,
      priceFromCents: prices.length > 0 ? Math.min(...prices) : null,
      variantCount: variants.length,
      inStock: variants.some((variant) => variant.stock > 0),
      defaultVariantId: defaultVariant?.id ?? null,
      defaultVariantSizeMl: defaultVariant?.sizeMl ?? null,
      primaryImage: image ?? {
        url: PLACEHOLDER_IMAGE,
        alt: `Imagen de referencia de ${row.name}`,
      },
    };
  });
}

/**
 * Consultas públicas del catálogo. No usan caché de Next para poder probarse
 * contra Postgres real; las funciones cacheadas viven en `cached.ts`.
 */
export async function listCatalogProducts(
  database: Database,
  filters: CatalogFilters,
  pageSize = CATALOG_PAGE_SIZE,
): Promise<CatalogPage> {
  const conditions = [eq(products.status, "published")];

  if (filters.brand) {
    conditions.push(eq(brands.slug, filters.brand));
  }
  if (filters.family) {
    conditions.push(eq(olfactoryFamilies.slug, filters.family));
  }
  if (filters.type) {
    conditions.push(eq(products.type, filters.type));
  }
  if (filters.gender) {
    conditions.push(eq(products.gender, filters.gender));
  }
  if (filters.available) {
    conditions.push(
      sql`exists (
        select 1
        from ${productVariants}
        where ${productVariants.productId} = ${products.id}
          and ${productVariants.isActive} = true
          and ${productVariants.priceCents} > 0
          and ${productVariants.stock} > 0
      )`,
    );
  }
  if (filters.minPriceCents || filters.maxPriceCents) {
    const minPriceCents = filters.minPriceCents;
    const maxPriceCents = filters.maxPriceCents;
    conditions.push(
      sql`exists (
        select 1
        from ${productVariants}
        where ${productVariants.productId} = ${products.id}
          and ${productVariants.isActive} = true
          and ${productVariants.priceCents} > 0
          ${minPriceCents ? sql`and ${productVariants.priceCents} >= ${minPriceCents}` : sql``}
          ${maxPriceCents ? sql`and ${productVariants.priceCents} <= ${maxPriceCents}` : sql``}
      )`,
    );
  }
  if (filters.q) {
    const normalizedQuery = normalizeSearchText(filters.q);
    if (!normalizedQuery) {
      conditions.push(sql`false`);
    } else {
      const pattern = `%${escapeLikePattern(normalizedQuery)}%`;
      conditions.push(
        sql`(
          public.immutable_search_text(${products.name}) LIKE ${pattern} ESCAPE '!'
          OR public.immutable_search_text(${brands.name}) LIKE ${pattern} ESCAPE '!'
        )`,
      );
    }
  }

  const where = and(...conditions);

  const [countRow] = await database
    .select({ total: sql<number>`count(*)::int` })
    .from(products)
    .innerJoin(brands, eq(products.brandId, brands.id))
    .innerJoin(olfactoryFamilies, eq(products.familyId, olfactoryFamilies.id))
    .where(where);

  const total = countRow?.total ?? 0;
  const pageCount = total === 0 ? 0 : Math.ceil(total / pageSize);
  const offset = (filters.page - 1) * pageSize;

  if (total === 0 || offset >= total) {
    return { items: [], total, page: filters.page, pageCount };
  }

  const rows = await database
    .select({
      id: products.id,
      name: products.name,
      slug: products.slug,
      type: products.type,
      brandName: brands.name,
      brandSlug: brands.slug,
      familyName: olfactoryFamilies.name,
      familySlug: olfactoryFamilies.slug,
    })
    .from(products)
    .innerJoin(brands, eq(products.brandId, brands.id))
    .innerJoin(olfactoryFamilies, eq(products.familyId, olfactoryFamilies.id))
    .where(where)
    .orderBy(sql`${products.publishedAt} DESC NULLS LAST`, desc(products.id))
    .limit(pageSize)
    .offset(offset);

  const items = await loadCatalogCards(database, rows);
  return { items, total, page: filters.page, pageCount };
}

export async function listFeaturedCatalogProducts(
  database: Database,
  limit = 3,
): Promise<CatalogProductCard[]> {
  const safeLimit = Math.max(1, Math.min(6, Math.trunc(limit)));
  const rows = await database
    .select({
      id: products.id,
      name: products.name,
      slug: products.slug,
      type: products.type,
      brandName: brands.name,
      brandSlug: brands.slug,
      familyName: olfactoryFamilies.name,
      familySlug: olfactoryFamilies.slug,
    })
    .from(products)
    .innerJoin(brands, eq(products.brandId, brands.id))
    .innerJoin(olfactoryFamilies, eq(products.familyId, olfactoryFamilies.id))
    .where(and(eq(products.status, "published"), eq(products.featured, true)))
    .orderBy(sql`${products.publishedAt} DESC NULLS LAST`, desc(products.id))
    .limit(safeLimit);

  return loadCatalogCards(database, rows);
}

export async function getCatalogProductBySlug(
  database: Database,
  slug: string,
): Promise<CatalogProductDetail | null> {
  const [row] = await database
    .select({
      id: products.id,
      name: products.name,
      slug: products.slug,
      description: products.description,
      type: products.type,
      gender: products.gender,
      concentration: products.concentration,
      notesTop: products.notesTop,
      notesHeart: products.notesHeart,
      notesBase: products.notesBase,
      brandName: brands.name,
      brandSlug: brands.slug,
      familyName: olfactoryFamilies.name,
      familySlug: olfactoryFamilies.slug,
    })
    .from(products)
    .innerJoin(brands, eq(products.brandId, brands.id))
    .innerJoin(olfactoryFamilies, eq(products.familyId, olfactoryFamilies.id))
    .where(and(eq(products.slug, slug), eq(products.status, "published")))
    .limit(1);

  if (!row) {
    return null;
  }

  const [variants, images] = await Promise.all([
    database
      .select({
        id: productVariants.id,
        sizeMl: productVariants.sizeMl,
        priceCents: productVariants.priceCents,
        stock: productVariants.stock,
      })
      .from(productVariants)
      .where(
        and(
          eq(productVariants.productId, row.id),
          eq(productVariants.isActive, true),
          gt(productVariants.priceCents, 0),
        ),
      )
      .orderBy(asc(productVariants.sizeMl)),
    database
      .select({
        id: productImages.id,
        url: productImages.url,
        alt: productImages.alt,
        isPrimary: productImages.isPrimary,
        position: productImages.position,
      })
      .from(productImages)
      .where(eq(productImages.productId, row.id))
      .orderBy(desc(productImages.isPrimary), asc(productImages.position)),
  ]);

  return {
    ...row,
    variants: variants.map((variant) => ({
      id: variant.id,
      sizeMl: variant.sizeMl,
      priceCents: variant.priceCents,
      available: variant.stock > 0,
    })),
    images:
      images.length > 0
        ? images.map(({ id, url, alt, isPrimary }) => ({ id, url, alt, isPrimary }))
        : [
            {
              id: "placeholder",
              url: PLACEHOLDER_IMAGE,
              alt: `Imagen de referencia de ${row.name}`,
              isPrimary: true,
            },
          ],
  };
}

export async function isPublishedProductSlug(
  database: Database,
  slug: string,
): Promise<boolean> {
  const [row] = await database
    .select({ id: products.id })
    .from(products)
    .where(and(eq(products.slug, slug), eq(products.status, "published")))
    .limit(1);

  return Boolean(row);
}

export async function listCatalogFilterOptions(database: Database): Promise<{
  brands: CatalogFilterOption[];
  families: CatalogFilterOption[];
  priceRange: CatalogPriceRange;
}> {
  const [brandOptions, familyOptions, [priceRow]] = await Promise.all([
    database
      .select({ name: brands.name, slug: brands.slug })
      .from(brands)
      .innerJoin(
        products,
        and(eq(products.brandId, brands.id), eq(products.status, "published")),
      )
      .groupBy(brands.id)
      .orderBy(asc(brands.name)),
    database
      .select({ name: olfactoryFamilies.name, slug: olfactoryFamilies.slug })
      .from(olfactoryFamilies)
      .innerJoin(
        products,
        and(
          eq(products.familyId, olfactoryFamilies.id),
          eq(products.status, "published"),
        ),
      )
      .groupBy(olfactoryFamilies.id)
      .orderBy(asc(olfactoryFamilies.name)),
    database
      .select({
        minCents: sql<number | null>`min(${productVariants.priceCents})::int`,
        maxCents: sql<number | null>`max(${productVariants.priceCents})::int`,
      })
      .from(productVariants)
      .innerJoin(products, eq(productVariants.productId, products.id))
      .where(
        and(
          eq(products.status, "published"),
          eq(productVariants.isActive, true),
          gt(productVariants.priceCents, 0),
        ),
      ),
  ]);

  return {
    brands: brandOptions,
    families: familyOptions,
    priceRange: {
      minCents: priceRow?.minCents ?? null,
      maxCents: priceRow?.maxCents ?? null,
    },
  };
}

export async function listBrandCatalogSummaries(
  database: Database,
): Promise<BrandCatalogSummary[]> {
  const availableCountSql = sql<number>`(count(distinct ${products.id}) filter (where exists (
    select 1
    from ${productVariants}
    where ${productVariants.productId} = ${products.id}
      and ${productVariants.isActive} = true
      and ${productVariants.priceCents} > 0
      and ${productVariants.stock} > 0
  )))::int`;
  const productCountSql = sql<number>`count(distinct ${products.id})::int`;

  return database
    .select({
      name: brands.name,
      slug: brands.slug,
      logoUrl: brands.logoUrl,
      availableCount: availableCountSql,
      productCount: productCountSql,
    })
    .from(brands)
    .innerJoin(
      products,
      and(eq(products.brandId, brands.id), eq(products.status, "published")),
    )
    .groupBy(brands.id)
    .orderBy(desc(availableCountSql), asc(brands.name));
}

export async function getUploadedBrandLogoById(
  database: Database,
  brandId: string,
): Promise<{ data: Buffer; mimeType: string | null } | null> {
  const [brand] = await database
    .select({
      data: brands.logoData,
      mimeType: brands.logoMimeType,
    })
    .from(brands)
    .where(eq(brands.id, brandId))
    .limit(1);

  if (!brand?.data) {
    return null;
  }

  return { data: brand.data, mimeType: brand.mimeType };
}

export async function getUploadedImageById(
  database: Database,
  imageId: string,
): Promise<{ data: Buffer; mimeType: string | null } | null> {
  const [image] = await database
    .select({
      data: productImages.data,
      mimeType: productImages.mimeType,
    })
    .from(productImages)
    .where(eq(productImages.id, imageId))
    .limit(1);

  if (!image?.data) {
    return null;
  }

  return { data: image.data, mimeType: image.mimeType };
}

export async function listPublishedProductSlugs(database: Database): Promise<string[]> {
  const rows = await database
    .select({ slug: products.slug })
    .from(products)
    .where(eq(products.status, "published"))
    .orderBy(asc(products.name));

  return rows.map((row) => row.slug);
}

export async function listPublishedProductSitemapEntries(
  database: Database,
): Promise<{ slug: string; updatedAt: string }[]> {
  const rows = await database
    .select({ slug: products.slug, updatedAt: products.updatedAt })
    .from(products)
    .where(eq(products.status, "published"))
    .orderBy(sql`${products.publishedAt} DESC NULLS LAST`, desc(products.id));

  return rows.map((row) => ({
    slug: row.slug,
    updatedAt: row.updatedAt.toISOString(),
  }));
}
