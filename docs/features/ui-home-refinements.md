# UI — Refinamientos de home, carrito y filtros

- **Fecha:** 2026-12-27
- **Estado:** implementado y verificado en `feat/ui-home-cart-slider`.
- **Requisitos:** [requisitos-home-refinamientos.md](../00-discovery/requisitos-home-refinamientos.md)
  (`HR-01` a `HR-09`).
- **Referencias:** identidad editorial y proyecto Stitch
  `SESGO-PERFUM-Hero-V3` (`projects/5373669839693998369`); esta iteración ajusta
  componentes existentes sin nueva pantalla de Stitch. **No se usa Nano Banana**
  (Q-30 diferida).

## Resultado observable

La home se siente más limpia y rápida: sin modelos 3D, sin buscador inline, con
imágenes cuadradas, un fondo parallax vertical que recorre toda la página y
ventanas enmarcadas con topografía sutil en lugar de cortes entre secciones. El
botón “Agregar” se convierte en selector de cantidad con resorte y anuncio
accesible. La sidebar de filtros es compacta y usa un slider de presupuesto con
burbuja formateada; el rango de precios del catálogo sigue siendo real y
dinámico.

## Criterios y cambios implementados

| Requisito | Implementación | Tests principales |
| --- | --- | --- |
| HR-01 Retiro 3D | Se eliminó `src/components/product/perfume-unfold.tsx`, su import/render en `src/app/perfumes/[slug]/page.tsx` y todo el CSS `.product-3d-*`/`.bottle-*` de `globals.css`. | `e2e/design-quality.spec.ts` (sin test 3D), `e2e/product.spec.ts` |
| HR-02 Buscador único | Se eliminó la sección `aria-label="Buscar fragancias"` de `src/app/page.tsx`; `HeaderSearch` y su diálogo siguen en el header. | `e2e/home-redesign.spec.ts` (ausencia de `#home-search` y flujo del buscador del tope), `e2e/design-quality.spec.ts` |
| HR-03 Cuadrados | `HeroProductStage` usa escenario `aspect-square` y slides `aspect-square` con transformaciones `translate(-50%,-50%)`; `ProductCard` usa `aspect-square` en imagen y el skeleton de catálogo se alineó. | `e2e/design-quality.spec.ts` (medidas de slide y tarjeta ≈ 1:1), revisión visual 390/1440 px |
| HR-04 Parallax único | Nuevo `src/components/home/hero-parallax-background.tsx` (cliente): degradado base, `HeroTopography`, `hero-mesh` y marca de agua en un solo contenedor; `useEffect` con `requestAnimationFrame` actualiza `--hero-parallax` según scroll y se desactiva con `prefers-reduced-motion`. `HeroProductStage` ya no renderiza fondos por producto; CSS añade `background-attachment: fixed` y traslaciones suaves. | `e2e/design-quality.spec.ts` (attachment fixed, `hero-parallax` y variable tras scroll), `e2e/design-quality.spec.ts` reduced motion |
| HR-05 Sidebar compacta | `category-sidebar.tsx`: diálogo `max-w-[22.5rem]`, paddings `px-4/5 py-4/5`, cabecera más baja, formulario `space-y-3.5`, controles `py-2.5`, Tipo/Género en grid de 2 columnas, navegación móvil en 3 columnas. | `e2e/design-quality.spec.ts` (apertura, animación 0.22 s, Escape y foco), `e2e/home-redesign.spec.ts`, `e2e/filters.spec.ts` |
| HR-06 Slider presupuesto | `GET /api/catalog/filters` añade `priceRange: { minCents, maxCents }` calculado en `listCatalogFilterOptions` (variantes activas con precio > 0 de publicados). `CategorySidebar` reemplaza inputs numéricos por `input[type="range"]` con `--p`, pista degradada, thumb 24 px con halo que crece al arrastrar, burbuja `Intl.NumberFormat` (`formatBudgetUsd`) arriba del thumb que escala a 1.12 mientras se arrastra y `aria-valuetext`. Envía `precioMax` solo si el valor es menor al máximo del rango. | `e2e/filters.spec.ts` (filtra por presupuesto y conserva URL), `e2e/home-redesign.spec.ts` (slider, burbuja, `--p`, persistencia), `e2e/design-quality.spec.ts` (burbuja sobre thumb, halo/escala al arrastrar), `e2e/api.spec.ts`, `catalog.integration.test.ts`, `money.test.ts` |
| HR-07 Carrito desde home | `CatalogProductCard` expone `defaultVariantId`/`defaultVariantSizeMl` (variante activa disponible más económica) calculados en `loadCatalogCards`; `AddToCartButton` cliente usa `useCart` y monta un botón/selector con transición de ancho de 450 ms `cubic-bezier(.3,1.35,.5,1)`, salida con blur, animaciones de número 300 ms (`qty-in/out-up/down`) y región `aria-live="polite"` con el total. `ProductCard` acepta `action` para inyectarlo solo en home; en catálogo conserva “Ver ficha”. | `e2e/home-redesign.spec.ts` (agregar, sumar, restar, volver a Agregar, total y `aria-live`), `e2e/design-quality.spec.ts` (transición, blur, animaciones 0.3 s, aria-live), `catalog.integration.test.ts` (variante por defecto), axe home |
| HR-08 Animaciones y calidad | `Logo` y migas “Inicio” usan `prefetch={false}` para no descargar chunks de la home en otras rutas; presupuesto JS ≤ 180 KB; nuevas reglas de movimiento reducidas en `globals.css`; test de diseño actualizado a 11 pruebas (se retiró 3D y se añadió botón de carrito). | `pnpm test:design`, e2e, axe, Lighthouse, audit |
| HR-09 Parallax vertical y ventanas | `HomeParallaxBackground` pasa a ser fondo absoluto de toda la home (`[data-testid="home-parallax"]`) con progreso `--home-parallax` sobre la altura total, topografía principal en el hero, topografía secundaria inferior, mesh y marca de agua en el área del hero. `TopographyWindow` envuelve Recién llegados, Marcas, Manifiesto y Asesoría (4 ventanas) con patrón SVG sutil, gradientes únicos (`window-topography-gold-*`), máscara y esquinas doradas. Se quitaron `border-b` de secciones y la banda `bg-ivory` de asesoría; `HeroTopography` acepta `testId`/`gradientId` para no duplicar IDs. | `e2e/design-quality.spec.ts` (altura del fondo = altura de la home, 4 ventanas con topografía, secciones sin `border-b`, asesoría sin fondo marfil, parallax al scroll), `e2e/home.spec.ts`, axe y Lighthouse |

## No objetivos

- Cuentas de cliente, pagos online, multi-idioma o app móvil.
- Sustituir fotos reales por imágenes generadas.
- Añadir dependencias de animación, slider o 3D.
- Cambiar el contrato de validación del carrito o el checkout por WhatsApp.

## Evidencia de verificación

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm build`.
- `pnpm test` (**68** unitarios/componente; incluye `formatBudgetUsd`).
- `pnpm test:integration` (**52**; incluye `priceRange` y variante por defecto).
- `CI=1 pnpm test:e2e` (**62**), `CI=1 pnpm test:a11y` (**9**),
  `pnpm test:design` (**11**).
- `pnpm test:lighthouse` (4 URLs; JS **177.6 / 175.2 / 173.5 / 169.7 KB**;
  performance **95/98/100/100**; LCP 2.80/2.25/1.44/0.92 s; CLS 0; accesibilidad
  100 en las 4). El fondo parallax de página completa y las ventanas
  topográficas mantienen el presupuesto JS y pasan los guards de CI (performance
  ≥ 0.85, LCP ≤ 3 s, TBT 101/72/14/10 ms).
- `pnpm audit --prod --audit-level=high` sin vulnerabilidades conocidas.
- Capturas locales revisadas: home desktop 1440 px y móvil 390 px con el fondo
  continuo, ventanas topográficas y sin cortes entre secciones; tarjeta con
  stepper; sidebar normal y arrastrando el slider; ficha sin bloque 3D.

## Riesgos y pendientes

- **Rango del slider:** depende de la respuesta de `/api/catalog/filters`; si
  falla, la UI muestra un rango de respaldo 0–100 USD y mantiene el resto de
  filtros. El rango se recalcula al abrir la sidebar, no en tiempo real.
- **Presupuesto JS:** home quedó en 177.6 KB y catálogo en 175.2 KB; vigilar
  cualquier isla cliente nueva con `pnpm test:lighthouse`.
- **UAT móvil real** y resto de pendientes del plan (F4.1, Q-20/Q-22,
  Q-15/Q-16, Q-10, staging/ZAP/release); Q-30/Nano Banana sigue diferida.
