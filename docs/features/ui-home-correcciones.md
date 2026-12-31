# Correcciones de home: CTA del hero, swipe y CTA de Recién llegados

- **Fecha:** 2026-12-31
- **Estado:** implementado en `feat/home-hero-swipe-cta`.
- **Requisitos:** [requisitos-correcciones-home.md](../00-discovery/requisitos-correcciones-home.md)
  (`CH-01..CH-04`).
- **Relacionados:** [ui-home-rediseno.md](ui-home-rediseno.md),
  [ui-home-refinements.md](ui-home-refinements.md).

## Resultado observable

- El botón principal del hero dice **“Explorar fragancias”** y lleva a
  `/catalogo`.
- El área de fragancias destacadas admite **swipe táctil** y **arrastre con
  ratón** para cambiar de fragancia, sin romper el clic en la tarjeta cuando no
  hay arrastre.
- **Recién llegados** reemplaza el enlace pequeño del encabezado por un botón
  outline centrado **“Ver catálogo completo”** al final de la sección.

## Diseño implementado

| Área | Cambio |
| --- | --- |
| Hero (`HeroProductStage`) | `ButtonLink` principal: texto “Explorar fragancias” y `href="/catalogo"`. Se conserva el enlace individual de cada slide a `/perfumes/[slug]`. |
| Swipe | Pointer Events en `[data-testid="hero-product-stage"]` con `touch-action: pan-y` y `select-none`; `onDragStart` cancela el arrastre nativo de enlaces/imágenes para que el swipe con ratón funcione en escritorio. En `pointerdown` se guarda origen; en `pointerup` se exige `|Δx| ≥ 45 px` y `|Δx| > 1,2·|Δy|`; izquierda avanza, derecha retrocede. `pointercancel`/salida del ratón cancelan. Un guard de 350 ms en `onClickCapture` evita navegar tras un swipe. |
| Recién llegados (`src/app/page.tsx`) | Se elimina el enlace del encabezado “Ver todo el catálogo”; al final de la ventana, si hay recientes, se añade `<div className="mt-8 flex flex-col items-center gap-3 text-center">` con `ButtonLink href="/catalogo" variant="outline"` “Ver catálogo completo”, mismo patrón que marcas. |
| UI/A11y | Se reutilizan tokens, botones, foco visible y `prefers-reduced-motion` existentes; sin JS cliente adicional más allá del ya presente en `HeroProductStage`; sin assets nuevos (Stitch/Nano Banana no requeridos, Q-30 diferida). |

## Pruebas y evidencia

- `e2e/home.spec.ts`: el CTA del hero es “Explorar fragancias” con
  `href="/catalogo"`.
- `e2e/home-redesign.spec.ts`: CTA inferior “Ver catálogo completo” en la
  sección de Recién llegados; nuevo test de swipe con ratón (escritorio 1440 px,
  sin navegación accidental) y pointer events táctiles (incluido viewport móvil
  390 px).
- Gates: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (101),
  `pnpm test:integration` (56), `pnpm build`, `CI=1 pnpm test:e2e` (70),
  `CI=1 pnpm test:a11y` (10), `CI=1 pnpm test:design` (11) y
  `pnpm audit --prod --audit-level=high`.

## Límites

- El swipe se detecta al soltar el puntero (no hay arrastre visual progresivo
  de la slide); los botones anterior/siguiente e indicadores siguen siendo la
  alternativa accesible por teclado.
- No se cambió la rotación automática de 6 s ni se añadió pausa específica para
  gestos táctiles.
