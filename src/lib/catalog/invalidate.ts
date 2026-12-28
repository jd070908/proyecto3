import { updateTag } from "next/cache";

import { CATALOG_CACHE_TAG } from "./cache-tags";

/**
 * Invalida todas las lecturas públicas del catálogo (listado, ficha, filtros,
 * sitemap). Debe llamarse solo desde Server Actions después de una mutación
 * exitosa.
 */
export function invalidatePublicCatalog(): void {
  updateTag(CATALOG_CACHE_TAG);
}
