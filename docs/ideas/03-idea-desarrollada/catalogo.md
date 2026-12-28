# Catálogo público — wiki operativa

- **Propósito:** cómo funcionan `/catalogo`, `/perfumes/[slug]`, filtros, SEO y
  caché.
- **Alcance:** F4 + filtros Q-12 (género y disponibilidad).
- **Fuentes:** [f4-catalogo-publico.md](../../features/f4-catalogo-publico.md),
  [ADR-0004](../../adr/0004-catalogo-publico-cache-busqueda.md),
  [plan funcional](../../00-discovery/plan-funcional.md).

## Rutas

| Ruta | Contenido |
| --- | --- |
| `/catalogo` | Listado de productos publicados, filtros, búsqueda y paginación |
| `/perfumes/[slug]` | Ficha completa; 404 HTTP si no existe/no está publicado |

## Filtros y URL

Parámetros soportados (todos opcionales, combinación AND):

| Parámetro | Valores | Ejemplo |
| --- | --- | --- |
| `marca` | slug de marca | `/catalogo?marca=lattafa` |
| `tipo` | `arabe` \| `disenador` | `/catalogo?tipo=arabe` |
| `familia` | slug de familia | `/catalogo?familia=oriental` |
| `genero` | `femenino` \| `masculino` \| `unisex` | `/catalogo?genero=unisex` |
| `disponible` | `1` (variante activa con precio > 0 y stock > 0) | `/catalogo?disponible=1` |
| `q` | texto ≤ 80 caracteres | `/catalogo?q=oud` |
| `pagina` | entero ≥ 1 (12 por página) | `/catalogo?pagina=2` |

- Valores inválidos o repetidos se sanean/descartan (`parseCatalogFilters`);
  nunca rompen la página.
- “Limpiar” vuelve a `/catalogo`; la paginación conserva filtros.
- La búsqueda busca en nombre de producto y nombre de marca sin distinguir
  mayúsculas, acentos, apóstrofes ni espacios (`immutable_search_text` +
  índices trigram).

## Estados

- **Carga:** `CatalogLoadingState` en `<Suspense>` (shell estático).
- **Vacío:** `CatalogEmptyState` con “Limpiar filtros” o “Ir a contacto” según
  haya filtros o catálogo vacío.
- **Error:** `CatalogErrorState` en `error.tsx` con botón “Reintentar”.
- **Sin stock:** la card y la ficha informan “Sin stock”; el CTA queda
  deshabilitado. No se expone la cantidad exacta de stock (Q-11).

## Ficha de producto

- Galería con imagen principal + secundarias (`next/image`, `alt`, `sizes`,
  `preload` en la principal).
- Datos: marca (enlaza a filtro), familia (enlaza a filtro), tipo, género,
  concentración, descripción y notas de salida/corazón/fondo si existen.
- Selector de variantes activas con precio > 0: muestra precio y
  Disponible/Sin stock; “Agregar al carrito” agrega la variante elegida y abre
  el drawer (F5). Sin stock queda deshabilitado.
- `Product` + `Offer` por variante y `BreadcrumbList` en JSON-LD; home incluye
  `Organization`.

## SEO

- `/catalogo`: title/description/canonical `/catalogo`; filtros o página > 1
  llevan `noindex, follow` para evitar duplicados.
- `/perfumes/[slug]`: canonical propio, OG/Twitter con imagen principal,
  `robots index`; borradores/archivados/inexistentes responden 404 vía Proxy.
- `/sitemap.xml`: home, catálogo y productos publicados (cacheado con tag
  `catalog`).
- `/robots.txt`: permite público y bloquea `/admin` y `/api`.

## Caché e invalidación

- Listado y filtros: consulta directa a la base en cada request dentro de
  `<Suspense>` (sin caché de datos).
- Ficha y sitemap: `"use cache"` + `cacheLife("hours")` + `cacheTag("catalog")`.
- Las Server Actions admin llaman a `updateTag("catalog")` después de mutar; al
  archivar/despublicar, la ficha pasa a 404 y el sitemap se regenera.
- Imágenes externas (`https://`) se renderizan con `next/image unoptimized`
  hasta configurar UploadThing y `remotePatterns` (F4.1).

## Tests

- Unit: `src/lib/catalog/filters.test.ts`, `jsonld.test.ts`.
- Componente: `src/components/catalog/catalog-states.test.tsx`.
- Integración: `src/lib/catalog/catalog.integration.test.ts`.
- E2E: `e2e/catalog.spec.ts`, `filters.spec.ts`, `search.spec.ts`,
  `product.spec.ts`, `seo.spec.ts` (incluye axe y 404 HTTP).
- Los e2e de producción requieren `pnpm db:migrate` y `pnpm build` previos.
