# Directorio público de marcas (`/marcas`)

- **Fecha:** 2026-12-28
- **Estado:** implementado en `feat/pagina-marcas`.
- **Requisitos:** [requisitos-directorio-marcas.md](../00-discovery/requisitos-directorio-marcas.md)
  (`DM-01..DM-06`).
- **Relacionados:** [admin-isotipo-marca.md](admin-isotipo-marca.md),
  [ADR-0009](../adr/0009-isotipo-marca-postgres.md),
  [requisitos-home-rediseno.md](../00-discovery/requisitos-home-rediseno.md)
  (`RH-07`).

## Resultado observable

En la home, el botón **Explorar todas las marcas** de la sección de marcas
navega a `/marcas` en lugar de al catálogo general. `/marcas` lista las casas con
perfumes publicados en tarjetas editoriales: muestra el isotipo (subido en admin
o logo estático por slug; el nombre en Bodoni si no hay logo), un texto pequeño y
discreto con la cantidad de perfumes publicados (“3 perfumes”) y enlaza cada
tarjeta a `/catalogo?marca=<slug>`. La página tiene canonical, Open Graph,
entrada en el sitemap y estado vacío.

## Diseño implementado

| Área | Cambio |
| --- | --- |
| Home | `ButtonLink` “Explorar todas las marcas” cambia `href="/catalogo"` por `href="/marcas"`. La sección y los contadores de “disponibles” de la home no cambian. |
| Datos | `BrandCatalogSummary` añade `productCount`; `listBrandCatalogSummaries` calcula `count(distinct products.id)` de productos publicados por marca y conserva `availableCount`. Sigue cacheada con `getCachedBrandCatalogSummaries` (`"use cache"`, `cacheTag("catalog")`) e invalidada por las mutaciones del admin. |
| Página | `src/app/marcas/page.tsx` (Server Component, sin JS cliente nuevo): encabezado editorial, resumen `N marcas · M perfumes`, panel `TopographyWindow variant="brands"` y grilla responsive 1/2/3/4 columnas. Orden alfabético en español. |
| Tarjetas | `Link` a `/catalogo?marca=<slug>` con `data-testid="brand-directory-card"`; isotipo en `brand-isotipo` con `next/image`, `sizes`, `object-contain` y `alt=""` porque el nombre visible actúa como etiqueta; fallback al nombre en display si no hay logo; conteo `data-testid="brand-directory-count"` en `text-[0.55rem] tracking-[0.24em] text-muted/90 uppercase` (contraste ≥ 4.5:1 sobre `surface`); borde y líneas doradas en hover/focus; flecha `ArrowRightIcon`. |
| SEO | Metadata `title: "Marcas de perfumes"`, description propia, canonical `/marcas`, `robots index/follow`, Open Graph; `/marcas` añadido a `sitemap.xml` con prioridad 0.8; enlace “Volver al inicio” con `prefetch={false}` para no cargar el chunk de home en esta ruta. |
| UI | Se reutilizan tokens (`ink`, `surface`, `gold`, `muted`, `line`), Bodoni Moda + DM Sans, `TopographyWindow` y el patrón de tarjetas de marca aprobado; no se generó una pantalla nueva de Stitch ni assets con Nano Banana (Q-30 diferida). |

## Pruebas y evidencia

- **Integración:** `src/lib/catalog/catalog.integration.test.ts` valida
  `productCount` (Lattafa 3 publicados, Dior 2 publicados) junto a
  `availableCount` y `logoUrl`; el total de integración sigue en 54.
- **E2E:** `e2e/marcas.spec.ts` (2): la home enlaza a `/marcas`, la página lista
  tarjetas con isotipo cargado, conteo `N perfumes` discreto, enlace
  `/catalogo?marca=<slug>` y navegación al catálogo filtrado; test `@a11y` con
  axe sin violaciones críticas/serias. `e2e/home-redesign.spec.ts` actualizado
  al nuevo `href`; `e2e/seo.spec.ts` valida canonical, indexación y sitemap de
  `/marcas`.
- **Gates:** `pnpm format:check`, `pnpm lint`, `pnpm typecheck`,
  `pnpm test` (86), `pnpm test:integration` (54), `pnpm build`,
  `CI=1 pnpm test:e2e` (68), `CI=1 pnpm test:a11y` (10),
  `CI=1 pnpm test:design` (11) y `pnpm audit --prod --audit-level=high`.

## Pendientes y riesgos

- Si se quiere que `/marcas` aparezca también en la navegación principal o en el
  footer, es un cambio de copy/navegación posterior no incluido en este pedido.
- El conteo visible corresponde a perfumes **publicados** (no solo con stock),
  mientras la home mantiene “disponibles” con stock real; ambos datos salen de
  la misma consulta cacheada.
- El enlace de vuelta a la home usa `prefetch={false}` para no sumar el chunk de
  home al presupuesto JS de esta ruta.
