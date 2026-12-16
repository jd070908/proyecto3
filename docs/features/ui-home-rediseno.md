# UI — Rediseño de home, búsqueda, categorías, precios y lista de deseos

- **Fecha:** 2026-12-15
- **Estado:** implementado y verificado en `feat/ui-home-redesign`.
- **Requisitos:** [requisitos-home-rediseno.md](../00-discovery/requisitos-home-rediseno.md)
  (`RH-01` a `RH-11`).
- **Referencia de inspiración (no copiada):**
  <https://elisiroficial.com/home>, consultada el 2026-12-15.
- **Diseño de referencia:** proyecto Stitch
  `SESGO-PERFUM-Home-Redesign` (`projects/12959137756807729709`); pantallas y
  revisión de calidad en
  [ui-design-tools.md](../metodologia/ui-design-tools.md).

## Resultado observable

La home y el catálogo ofrecen una experiencia editorial coherente con SESGO
PERFUM: logo centrado, hero creativo con topografía dorada y fotografías reales
de fragancias, sellos “100% originales” y “Envíos a todo el país”, buscador bajo
el hero y botón de búsqueda en el header, barra lateral de categorías/filtros
oculta por defecto (activada con 3 rayas horizontales, con rango de precios),
“Recién llegados”, marcas con conteo de disponibles y lista de deseos
persistente sin cuentas.

## Criterios y cambios implementados

| Requisito | Implementación | Tests principales |
| --- | --- | --- |
| RH-01 Logo centrado | `src/components/layout/site-header.tsx`: logo centrado absoluto en la fila principal, trigger de 3 rayas a la izquierda y acciones a la derecha; nav desktop desde `lg`. | `e2e/design-quality.spec.ts` (logo centrado desktop/móvil, 3 líneas, acciones y sin overflow), `e2e/home.spec.ts` |
| RH-02 Hero creativo | `src/app/page.tsx`, `src/components/home/hero-topography.tsx` (SVG de contornos generados propios, degradado negro→marfil), `src/components/home/hero-showcase.tsx` (fotografías reales de productos en marcos editoriales), badges con iconos propios. | `e2e/design-quality.spec.ts` (topografía, degradado, productos, sellos, orden respecto al buscador), `e2e/home-redesign.spec.ts`, axe |
| RH-03 Sidebar categorías/filtros | `src/components/catalog/category-sidebar.tsx` + provider/trigger, `<dialog>` nativo oculto por defecto, apertura con 3 rayas, cierre con X/Escape/backdrop, restauración de foco, búsqueda, marca, tipo, familia, género, disponibilidad y rango de precios. Opciones dinámicas vía `GET /api/catalog/filters` (rate limit 60/60 s). | `src/lib/catalog/filters.test.ts`, `src/lib/catalog/catalog.integration.test.ts`, `e2e/filters.spec.ts`, `e2e/home-redesign.spec.ts`, `e2e/design-quality.spec.ts` |
| RH-03 Rango de precios | `CatalogFilters.minPriceCents/maxPriceCents`; parseo URL `precioMin`/`precioMax` (USD, enteros o decimales, ignora inválidos, invierte rangos), SQL `EXISTS` sobre variantes activas con precio > 0 dentro del rango inclusivo; combinable con disponibilidad. | `filters.test.ts` (parseo, decimales, ceros, rangos invertidos, URLs), `catalog.integration.test.ts` (inclusivo, inactivas, stock), `e2e/filters.spec.ts` |
| RH-04 Buscador | Formulario inline `role="search"` bajo el hero (`action="/catalogo"`), y `HeaderSearch` con diálogo accesible en la esquina superior derecha junto a carrito/wishlist. | `e2e/home-redesign.spec.ts`, `e2e/design-quality.spec.ts` |
| RH-05 Lista de deseos | `src/lib/wishlist/storage.ts` + tests, `WishlistProvider`, `WishlistButton`, `WishlistDrawer`, `WishlistToggle` en tarjetas y ficha; `localStorage` con snapshot mínimo sin datos personales; política de privacidad/cookies actualizada. | `src/lib/wishlist/storage.test.ts`, `e2e/wishlist.spec.ts` (persistencia, drawer, quitar, ficha, axe), `e2e/legal.spec.ts` |
| RH-06 Recién llegados | Sección en home con `getCachedRecentCatalogProducts(4)` (publicados ordenados por `publishedAt` DESC), tarjetas con wishlist, CTA y estado vacío. | `catalog.integration.test.ts` (orden y límite), `e2e/home-redesign.spec.ts` |
| RH-07 Marcas | `listBrandCatalogSummaries` con conteo de publicados que tienen variante activa, precio > 0 y stock > 0; sección home con tarjetas por marca, conteos y botón “Explorar todas las marcas”; cache `catalog`. | `catalog.integration.test.ts` (borradores, sin stock, inactivas), `e2e/home-redesign.spec.ts` |
| RH-08 Metadatos/footer/copy | Metadata de home actualizada con “100% originales” y “Envíos a todo el país”; canonical, OG, JSON-LD Organization y footer conservados; copy en español neutro. | `e2e/design-quality.spec.ts`, `e2e/seo.spec.ts`, `e2e/home.spec.ts` |
| RH-09 Animaciones/sombras | Animación topográfica lenta (16 s) y drawers 220 ms con `ease-out`; `prefers-reduced-motion` desactiva animaciones; tarjetas/header sin sombras difusas. | `e2e/design-quality.spec.ts` (animación, reducción de movimiento, sombras) |
| RH-10 Creatividad/no genericidad | Identidad oscura editorial, topografía dorada propia, marcos rectos, Fraunces + Manrope, sin gradientes violetas; revisión de referencia y rúbrica documentada en `ui-design-tools.md`. | `e2e/design-quality.spec.ts` (tokens, fuentes, radios, sombras, ausencia de violetas) + revisión manual documentada |
| RH-11 Pipeline de tests | `pnpm test:design` + specs `design-quality`, `home-redesign` y `wishlist`, más unit/integración/e2e/axe/Lighthouse actualizados; matriz en `testing.md`. | Todos los comandos de verificación |

## Fuera de alcance / no objetivos

- Cuentas de cliente, sincronización de wishlist en servidor, pagos online,
  notificaciones de reposición, multi-idioma, cupones o cuotas.
- Sustituir fotos reales por imágenes generadas o inventar precios, stock,
  horarios, courier o datos fiscales.
- Cambiar el checkout por WhatsApp o el contrato de validación del carrito.

## Evidencia de verificación

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`.
- `pnpm test` (66 unitarios/componente), `pnpm test:integration` (51).
- `pnpm build`, `CI=1 pnpm test:e2e` (56), `CI=1 pnpm test:a11y` (9),
  `pnpm test:design` (6), `pnpm test:lighthouse` (4 URLs; JS 173.6 / 179.2 /
  177.5 / 173.6 KB; performance 100/99/100/100; LCP 0.93–2.24 s; CLS 0;
  accesibilidad 100 en las 4).
- `pnpm audit --prod --audit-level=high` sin vulnerabilidades conocidas.

## Riesgos y pendientes

- **Actualización 2026-12-15:** la revisión visual de FAQ, contacto, legales y
  panel admin se completó en [ui-pages-polish.md](ui-pages-polish.md); Nano
  Banana queda diferido por instrucción del desarrollador (seguir con Stitch,
  no usar Nano Banana).
- **Q-30:** Nano Banana 3 sigue bloqueado por facturación paid tier; no se
  generaron assets de apoyo con IA en esta iteración.
- **MCP en OpenCode:** las tools de esta sesión requieren reiniciar la app para
  heredar las claves cargadas después de iniciar el proceso (ERR-038); las
  integraciones se validaron con llamadas HTTP autenticadas directas.
- El JS del catálogo quedó en 179.2 KB transferidos (límite 180 KB); cualquier
  componente cliente nuevo debe vigilarse o dividirse con carga diferida.
- La revisión visual final con el desarrollador en dispositivo móvil real queda
  como paso de UAT.
