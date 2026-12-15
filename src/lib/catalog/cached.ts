import { cacheLife, cacheTag } from "next/cache";

import { db } from "@/db/client";

import { CATALOG_CACHE_TAG } from "./cache-tags";
import { getCatalogProductBySlug } from "./queries";
import type { CatalogProductDetail } from "./types";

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
