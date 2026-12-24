import { cacheLife, cacheTag } from "next/cache";

import { db } from "@/db/client";

import { CATALOG_CACHE_TAG } from "./cache-tags";
import {
  getCatalogProductBySlug,
  listBrandCatalogSummaries,
  listCatalogProducts,
  listFeaturedCatalogProducts,
} from "./queries";
import type {
  BrandCatalogSummary,
  CatalogProductCard,
  CatalogProductDetail,
} from "./types";

/**
 * La ficha de producto se cachea con la etiqueta `catalog`; las mutaciones
 * admin la invalidan con `updateTag`. El listado y los filtros se consultan en
 * cada request detrás de `<Suspense>` para mostrar siempre el catálogo vigente.
 */
export async function getCachedCatalogProduct(
  slug: string,
): Promise<CatalogProductDetail | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_CACHE_TAG);

  return getCatalogProductBySlug(db, slug);
}

export async function getCachedRecentCatalogProducts(
  limit = 4,
): Promise<CatalogProductCard[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_CACHE_TAG);

  const page = await listCatalogProducts(db, { page: 1 }, limit);
  return page.items;
}

export async function getCachedFeaturedCatalogProducts(
  limit = 3,
): Promise<CatalogProductCard[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_CACHE_TAG);

  return listFeaturedCatalogProducts(db, limit);
}

export async function getCachedBrandCatalogSummaries(): Promise<BrandCatalogSummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_CACHE_TAG);

  return listBrandCatalogSummaries(db);
}
