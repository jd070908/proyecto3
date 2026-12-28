# ADR-0004 — Catálogo público: consultas, caché, búsqueda y 404 HTTP

- **Estado:** aceptado (2026-12-14)
- **Fecha:** 2026-12-14
- **Decisores:** desarrollador + IA

## Contexto

F4 incorpora las primeras lecturas públicas de la base: listado filtrable,
búsqueda, ficha de producto y sitemap. La app usa Next.js 16 con
`cacheComponents` y `partialPrefetching`, por lo que toda lectura de datos debe
declarar cómo participa del shell estático. Además:

- Las mutaciones admin ya existen y deben reflejarse en el público sin esperar
  un revalidate largo.
- El catálogo debe filtrar por marca, tipo y familia, buscar sin distinguir
  acentos y paginar sin duplicados en el uso normal.
- El modelo original proponía paginación por cursor, pero el requisito RF-01 y
  la URL pública (`?pagina=`) piden navegación por páginas.
- No hay credenciales de UploadThing todavía; las imágenes son metadatos con
  placeholder local o URL `https://`.
- Con Cache Components, un `notFound()` dentro de un segmento que hace streaming
  responde 200 con HTML de 404; RF-09 exige un 404 HTTP real.

## Decisión

1. **Separar consultas puras y funciones cacheadas.**
   - `src/lib/catalog/queries.ts` recibe un `Database` y se prueba contra
     Postgres real.
   - `src/lib/catalog/cached.ts` cachea solo la ficha de producto con
     `"use cache"`, `cacheLife("hours")` y la etiqueta `catalog`.
   - El listado `/catalogo` y las opciones de filtros se consultan en cada
     request dentro de `<Suspense>` (streaming), sin caché de datos. Así el
     catálogo refleja siempre el estado de la base y no hay invalidaciones
     globales que puedan quedar obsoletas.
2. **Invalidación por etiqueta para la ficha y el sitemap.** Toda Server Action
   admin llama a `updateTag("catalog")` después de una mutación exitosa, además
   de los `revalidatePath` del panel. La ficha de producto y el sitemap usan la
   etiqueta `catalog`; el listado público ya es dinámico.
3. **Paginación por página.** Se usa `pagina` (1-based) con 12 productos por
   página, orden estable `published_at DESC, id DESC` y conteo total. Es
   suficiente para el catálogo v1; el cursor queda como evolución si el
   catálogo crece o aparecen inserciones concurrentes que dupliquen resultados.
4. **Búsqueda con `pg_trgm` + `unaccent`.** Una migración manual crea
   `public.immutable_unaccent(text)` y `public.immutable_search_text(text)`
   (minúsculas, sin acentos y solo alfanumérico) e índices GIN trigram sobre
   `products.name` y `brands.name`. La consulta normaliza el término en
   JavaScript con la misma regla y escapa comodines de `LIKE`. Así “jadore”
   encuentra “J'adore” y “oud mood” encuentra “Oud Mood”.
5. **Caché con etiqueta en el sitemap.** `sitemap.ts` es async, usa `"use cache"`,
   `cacheLife("hours")` y `cacheTag("catalog")`; solo incluye productos
   publicados y las rutas estáticas home/catálogo.
6. **Imágenes.** Se usa `next/image` con `fill` y `sizes`. Las rutas internas se
   optimizan; las URLs externas se renderizan con `unoptimized` hasta que
   UploadThing y sus hosts permitidos se configuren en F4.1. Esto evita romper
   la ficha por un host no declarado en `remotePatterns`.
7. **404 real con Proxy.** `src/proxy.ts` hace una consulta liviana por slug
   publicado en `GET /perfumes/:slug`. Si no existe, está en borrador o está
   archivado, responde directamente HTML 404 con `noindex` y sin datos del
   producto; si existe, deja pasar el render. Si la base falla, deja pasar el
   request para mostrar el estado de error de la página.
8. **Build y base de datos.** El build consulta la base para
   `generateStaticParams` (con placeholder si no hay productos) y el sitemap.
   Por eso CI ejecuta `pnpm db:migrate` antes de `pnpm build` en ambos jobs, y
   el runbook documenta que el build local requiere migraciones aplicadas.

## Consecuencias

- **Positivas:** el catálogo siempre muestra datos vigentes; la ficha y el
  sitemap se prerenderizan y se invalidan al mutar; búsqueda sin dependencias
  externas; consultas puras testeables contra Postgres real; 404 HTTP real.
- **Negativas:** el catálogo golpea la base en cada request (aceptable para
  v1 y hasta ~5k productos con índices); el build requiere la base disponible;
  el Proxy suma una consulta por ficha; la paginación por página puede duplicar
  un producto si se publica uno nuevo mientras un usuario navega.
- **Neutrales:** la etiqueta `catalog` invalida ficha y sitemap juntos; el
  listado y los filtros no dependen de invalidación.

## Alternativas consideradas

| Alternativa | Por qué se descartó |
| --- | --- |
| Cachear también el listado y los filtros | En e2e y operación normal cualquier cambio fuera de las Server Actions deja datos viejos; además complica la invalidación global |
| `revalidatePath` únicamente | No invalida datos cacheados por etiqueta usados en varias rutas |
| Cursor opaco en la URL | Más robusto, pero contradice `?pagina=` del requisito y complica la UI v1 |
| Índice GIN con `unaccent(name)` directo | `unaccent` no es `IMMUTABLE`; Postgres rechaza el índice |
| `remotePatterns` con `**` | Permitiría optimizar cualquier host externo; riesgo SSRF y configuración prematura sin UploadThing |
| Dejar el 404 como soft 404 (200 + noindex) | Incumple RF-09 y complica monitoreo/analítica |

## Seguimiento

- [x] Implementar consultas, filtros, búsqueda, ficha y SEO.
- [x] Migración de funciones e índices trigram en `drizzle/0001_search_indexes.sql`.
- [x] Invalidación de etiqueta `catalog` en todas las acciones admin.
- [x] Proxy para 404 HTTP real.
- [x] Tests unitarios, de integración, e2e y axe.
- [ ] F4.1: configurar UploadThing y hosts permitidos en `next.config.ts`.
- [ ] Reevaluar paginación por cursor si el catálogo supera ~1.000 productos.
