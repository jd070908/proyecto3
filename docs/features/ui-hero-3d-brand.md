# UI — Hero de productos, tipografía, marcas y despliegue 3D

- **Fecha:** 2026-12-24 (actualizado 2026-12-27: modelo 3D por capas).
- **Estado:** implementado y verificado en `feat/ui-hero-3d-brand`.
- **Requisitos:** [requisitos-hero-3d-marca.md](../00-discovery/requisitos-hero-3d-marca.md)
  (`HM-01` a `HM-09`).
- **Referencia visual:** proyecto Stitch `SESGO-PERFUM-Hero-V3`
  (`projects/5373669839693998369`), design system
  `assets/69ddec59e1d44be4a8d357077e90f736`; ver
  [ui-design-tools.md](../metodologia/ui-design-tools.md).
- **Herramientas:** Google Stitch como referencia; **no se usa Nano Banana**
  (Q-30 diferida por instrucción del desarrollador).

## Resultado observable

La home abre con una vitrina rotativa de fragancias reales sobre fondos que
cambian de tono, la tipografía editorial pasa a Bodoni Moda + DM Sans, todas las
llamadas a WhatsApp son iconos accesibles y las marcas muestran sus logos
oficiales en dorado. La barra de navegación marca la sección activa con una
línea animada y la ficha suma un despliegue 3D ilustrativo con las
especificaciones reales del perfume, manteniendo el presupuesto de JS y los
gates de accesibilidad/rendimiento. El frasco 3D se compone de **9 capas
superpuestas en profundidad** que generan el sombreado y el grosor visible al
girar.

## Criterios y cambios implementados

| Requisito | Implementación | Tests principales |
| --- | --- | --- |
| HM-01 Hero de productos | `src/app/page.tsx` reescrita; `src/components/home/hero-product-stage.tsx` (cliente) con crossfade de fondos, topografía, controles, pausa y `prefers-reduced-motion`; `getCachedFeaturedCatalogProducts` en `src/lib/catalog/cached.ts` y `listFeaturedCatalogProducts` en `queries.ts` con fallback a recientes y estado vacío. Se eliminó `hero-showcase.tsx`. | `e2e/home.spec.ts`, `e2e/design-quality.spec.ts`, `src/lib/catalog/catalog.integration.test.ts` |
| HM-02 Tipografía | `src/app/layout.tsx` cambia a `Bodoni_Moda` (normal + italic) y `DM_Sans`; `globals.css` actualiza variables y utilidades. | `e2e/design-quality.spec.ts` (Bodoni Moda/DM Sans en home e interiores) |
| HM-03 WhatsApp con icono | `WhatsAppIcon` en `src/components/ui/icons.tsx`; `WhatsAppLink` en `src/components/ui/whatsapp-link.tsx` (enlace cuadrado con `aria-label`/`title`, sin texto visible); aplicado en header, footer, FAQ, contacto, legales, hero y `cart-drawer.tsx`. | `e2e/home.spec.ts`, `e2e/design-quality.spec.ts`, `e2e/cart.spec.ts`, `e2e/faq.spec.ts`, `e2e/legal.spec.ts` |
| HM-04 Logos de marca | `public/img/brands/{afnan,armaf,lattafa}.webp` normalizados a WebP transparente dorado; `src/lib/catalog/brand-logos.ts` mapea slug → logo; home renderiza `next/image` con `alt="Logo de <marca>"` y fallback textual; tarjeta con sello SESGO y conteo de disponibles. | `e2e/design-quality.spec.ts` (imagen cargada con `naturalWidth > 0`), `e2e/home-redesign.spec.ts` |
| HM-05 Footer y OG | `src/components/layout/site-footer.tsx` elimina el disclaimer de imágenes de referencia; `src/app/opengraph-image.tsx` y metadata usan “100% originales · Envíos a todo el país”; enlaces legales y copyright intactos. | `e2e/design-quality.spec.ts`, `e2e/seo.spec.ts`, `e2e/legal.spec.ts` |
| HM-06 Logos SESGO | Header centrado (`Logo`), footer editorial y marca en la esquina de la escena 3D (`PerfumeUnfold`) con `SESGO` como etiqueta del frasco ilustrativo. | `e2e/design-quality.spec.ts`, `e2e/home.spec.ts` |
| HM-07 Navegación activa | `src/components/layout/site-nav.tsx` cliente con `aria-current="page"`, barra `scale-x` animada, hover/focus y sincronización con URL; `site-header.tsx` lo integra junto al trigger de filtros. | `e2e/design-quality.spec.ts` (barra activa en `/catalogo` y `aria-current` en `/contacto`) |
| HM-08 Despliegue 3D | `src/components/product/perfume-unfold.tsx` (Server Component) con frasco CSS 3D, giro hover/focus, flotación, topografía, especificaciones reales y aviso de modelo ilustrativo; estilos en `src/app/globals.css` con reglas `prefers-reduced-motion`; CTA WhatsApp con icono. | `e2e/design-quality.spec.ts` (sección, specs, giro), axe ficha |
| HM-09 Calidad, rendimiento y CI | `e2e/design-quality.spec.ts` ampliado a 11 tests; `.github/workflows/ci.yml` ejecuta `pnpm db:seed` antes de build/e2e; `CategorySidebarMount` importa el panel de filtros solo al abrirlo para recuperar presupuesto JS; el script de Umami usa `<script defer>` nativo en lugar del runtime de `next/script`. | Todos los gates de verificación |
| HM-10 Modelo 3D por capas | `PerfumeUnfold` renderiza 9 `span.bottle-layer` con variables CSS por capa (`--layer-alpha`, `--layer-mid-alpha`, `--layer-light-alpha`, `--layer-border-alpha`, `--layer-shadow-alpha`) y `translateZ` escalonado; `globals.css` define el degradado, borde y sombra de cada capa; `.bottle-front-detail` mantiene etiqueta y brillo al frente; cuello y tapa usan bandas repetidas. Se eliminaron las caras planas front/back/right anteriores. | `e2e/design-quality.spec.ts` (9 capas, 9 `transform` únicos, ≥4 fondos/bordes distintos, giro) |

## Fuentes de logos de marca

Los logos se descargaron de las tiendas oficiales de cada marca, se
recortaron/normalizaron a WebP transparente y se tiñeron en monocromo dorado
para las tarjetas oscuras; no se copió código ni assets de otros catálogos:

- Afnan: `https://afnan.com/cdn/shop/files/white_afnan_logo.png?v=1727709400&width=600`
- Armaf: `https://armaf.com/cdn/shop/files/Armaf_Black_Logo-removebg-preview_1.png?v=1765219631&width=600`
- Lattafa: `https://www.lattafa-usa.com/cdn/shop/files/Logo_07f1bbc2-d14d-487f-b177-17d76faa8469.png?v=1749241065&width=600`

## No objetivos

- Cuentas de cliente, pagos online, multi-idioma, marketplace o app móvil.
- Sustituir fotos reales por imágenes generadas o inventar productos, precios
  o stock.
- Añadir Three.js, librerías de animación o iconos como dependencia.
- Cambiar la lógica de carrito, validación o administración.

## Evidencia de verificación

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm build`.
- `pnpm test` (66 unitarios/componente), `pnpm test:integration` (52).
- `CI=1 pnpm test:e2e` (61), `CI=1 pnpm test:a11y` (9),
  `pnpm test:design` (11).
- `pnpm test:lighthouse` (4 URLs; JS 175.9 / 179.1 / 177.4 / 173.6 KB bajo el
  límite de 180 KB; performance 97/98/100/100; LCP 2.63/2.43/1.58/0.91 s; CLS 0;
  accesibilidad 100 en las 4).
- `pnpm audit --prod --audit-level=high` sin vulnerabilidades conocidas.
- Capturas locales revisadas en desktop (1440 px) y móvil (390 px) para home y
  ficha; logos de marca cargando y despliegue 3D visible.
- **Actualización 2026-12-27:** `pnpm format:check`, `pnpm lint`,
  `pnpm typecheck`, `pnpm build`, `pnpm test` (66), `pnpm test:integration`
  (52), `CI=1 pnpm test:e2e` (61), `CI=1 pnpm test:a11y` (9),
  `pnpm test:design` (11) y `pnpm test:lighthouse` (JS 175.9 / 179.1 / 177.4 /
  173.6 KB) pasan; capturas locales de la escena 3D en reposo y hover revisadas
  con las 9 capas visibles en el borde.

## Riesgos y pendientes

- **Q-30/Nano Banana:** diferida por instrucción explícita; no se generaron
  assets con IA. Los recursos visuales son SVG/CSS propios, fotos reales del
  catálogo y logos oficiales normalizados.
- **Presupuesto JS:** `/catalogo` quedó en 179.1 KB, muy cerca del límite de
  180 KB; cualquier isla cliente nueva debe evaluarse con `pnpm test:lighthouse`
  y, si es un overlay oculto, cargarse solo al abrirse como
  `CategorySidebarMount`.
- **LCP de home:** 2.63 s en la simulación móvil local (límite de CI 3 s);
  vigilar al añadir más imágenes al hero.
- **UAT visual** en dispositivo móvil real con el desarrollador y resto de
  pendientes del plan (F4.1, Q-20/Q-22, staging/ZAP/release).
