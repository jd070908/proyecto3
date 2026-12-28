# Feature F4 — Catálogo público, ficha de producto y SEO

- **Fase:** F4
- **Estado:** completada
- **Fecha:** 2026-12-14
- **Rama:** `feat/f4-catalogo-publico`

## Resultado observable

Un visitante puede explorar los perfumes publicados en `/catalogo`, filtrar por
marca, tipo y familia olfativa, buscar por nombre o marca, paginar los
resultados y abrir la ficha completa de cada producto en `/perfumes/[slug]`;
los buscadores reciben metadata, canónica, sitemap y JSON-LD válidos, y los
productos en borrador o archivados responden 404 HTTP.

## Actor

Visitante (sin sesión). El administrador sigue usando `/admin` para publicar o
retirar productos.

## Criterios de aceptación

- **RF-01** — Dado un catálogo con más de 12 productos publicados, cuando entro
  a `/catalogo`, entonces veo 12 por página y puedo avanzar o volver sin
  duplicados y conservando filtros.
- **RF-02** — Dado `?marca=lattafa`, cuando aplico el filtro, entonces solo veo
  productos de esa marca y la URL conserva el filtro.
- **RF-03** — Dado `?tipo=arabe`, entonces todos los resultados son árabes.
- **RF-04** — Dado `?familia=oriental`, entonces todos los resultados
  pertenecen a esa familia.
- **RF-05** — Dados dos filtros activos, cuando agrego un tercero, se combinan
  con AND y «Limpiar» vuelve a `/catalogo`.
- **RF-06** — Dado «Sauvage» o «jadore», cuando busco, entonces veo
  coincidencias por nombre o marca sin distinguir mayúsculas ni acentos.
- **RF-07** — Dado un producto publicado, cuando abro `/perfumes/[slug]`,
  entonces veo imágenes, marca, notas, familia, concentración, variantes de
  tamaño, precio y disponibilidad.
- **RF-08** — Dado que ninguna variante activa tiene stock, el CTA queda
  deshabilitado y se informa «Sin stock».
- **RF-09** — Dado un slug inexistente, en borrador o archivado, entonces
  responde 404 HTTP sin filtrar datos del producto (vía `src/proxy.ts`).
- **RF-10** — Dado un filtro sin resultados o un error de carga, entonces veo
  un mensaje claro y una acción de recuperación.
- **RF-28** — Dado un producto publicado, aparece en el catálogo y en el
  sitemap; al despublicarlo o archivarlo deja de aparecer y su ficha responde
  404.
- **RF-31** — Cada página pública tiene `title`, `description`, canónica y OG
  propios; los filtros y la paginación llevan `noindex` y canónica a
  `/catalogo`.
- **RF-32** — `/sitemap.xml` incluye solo productos publicados; `/robots.txt`
  bloquea `/admin` y `/api`.
- **RF-33** — La ficha incluye JSON-LD `Product` + `Offer` y
  `BreadcrumbList`; la home incluye `Organization`.
- **RF-37** — Todas las imágenes de producto usan `next/image`, tienen `alt`
  y `sizes` responsivos.
- **Q-11** — El precio se muestra en USD y la disponibilidad se informa sin
  exponer la cantidad exacta de stock.

## No objetivos de F4

- Carrito, validación de precios en checkout y mensaje de WhatsApp (F5).
- Subida real de imágenes a UploadThing como CDN externo (la subida directa JPG
  quedó implementada el 2026-12-27 con Postgres bytea + sharp; ver ADR-0008).
- Cuentas de cliente, pagos online, favoritos o reseñas.
- Páginas públicas de marca/familia como rutas propias; los filtros usan
  `/catalogo?marca=…` y `/catalogo?familia=…`.
- FAQ pública desde la base y páginas legales definitivas (F6).

## Diseño de test

| Nivel | Test | Qué prueba |
| --- | --- | --- |
| Unit | `src/lib/catalog/filters.test.ts` | Parseo, saneamiento, serialización y paginación de filtros |
| Unit | `src/lib/catalog/jsonld.test.ts` | `Product` + `Offer`, `Organization`, `BreadcrumbList` y escape de `<` |
| Componente | `src/components/catalog/catalog-states.test.tsx` | Estados vacío, carga y error con acción de recuperación |
| Integración | `src/lib/catalog/catalog.integration.test.ts` | Solo publicados, filtros AND, búsqueda sin acentos, paginación, detalle y stock sin exponer cantidad |
| E2E | `e2e/catalog.spec.ts` | Listado, paginación, estado vacío y axe |
| E2E | `e2e/filters.spec.ts` | Marca, tipo, familia, combinación, limpiar y filtros por URL |
| E2E | `e2e/search.spec.ts` | Búsqueda por nombre/marca con y sin resultados |
| E2E | `e2e/product.spec.ts` | Detalle, variantes, sin stock, 404 HTTP de borrador/archivado/inexistente y axe |
| E2E | `e2e/seo.spec.ts` | Publicar desde admin, metadata/canónica, JSON-LD, sitemap, robots, noindex de filtros y retiro al archivar |
| E2E | `e2e/admin-crud.spec.ts` | Publicar/archivar desde admin y ver el efecto en público |
| A11y | `e2e/catalog.spec.ts`, `e2e/product.spec.ts` | axe sin violaciones críticas/serias |

## Casos borde

- Parámetros de búsqueda repetidos (`?tipo=arabe&tipo=disenador`) o inválidos.
- Página fuera de rango o no numérica.
- Producto sin descripción, sin notas o con una sola variante.
- Producto con varias variantes agotadas y una disponible.
- Producto despublicado después de estar en caché: la acción admin invalida la
  etiqueta `catalog` y el Proxy devuelve 404.
- Imagen externa (`https://`) además del placeholder local: se sirve sin
  optimizar hasta F4.1.
- Catálogo vacío en build/desarrollo: `generateStaticParams` usa un slug
  placeholder que responde 404.
- Base de datos sin migrar en CI: el build falla de forma explícita.

## Evidencia

- [x] `pnpm format:check`
- [x] `pnpm lint`
- [x] `pnpm typecheck`
- [x] `pnpm test` (47 tests)
- [x] `pnpm test:integration` (36 tests)
- [x] `pnpm build` (42 rutas; `/catalogo` parcial, `/perfumes/[slug]` con estáticos + fallback, `/sitemap.xml` en caché con tag `catalog`)
- [x] `pnpm test:e2e` contra build de producción (22 tests, incluidos axe y 404 HTTP)
- [x] Revisión de responsive en catálogo y ficha
- [x] Bitácora, errores, ADR-0004/0005, modelo y runbooks actualizados
