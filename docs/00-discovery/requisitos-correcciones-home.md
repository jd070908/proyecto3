# Requisitos — Correcciones de home: CTA del hero, swipe y CTA de Recién llegados

- **Fecha:** 2026-12-31
- **Estado:** implementado en `feat/home-hero-swipe-cta`.
- **Alcance:** ajustes puntuales en la home pública sobre el CTA del hero, la
  navegación gestual de fragancias destacadas y la ubicación del CTA de Recién
  llegados.
- **Relacionados:** [ui-home-rediseno.md](../features/ui-home-rediseno.md),
  [ui-home-refinements.md](../features/ui-home-refinements.md),
  [ui-hero-3d-brand.md](../features/ui-hero-3d-brand.md).

## Resultado observable

1. El botón principal del hero dice **“Explorar fragancias”** y enlaza a
   `/catalogo` (catálogo completo), no a la ficha de la fragancia activa.
2. Las fragancias destacadas del hero se pueden cambiar con **swipe** en móvil
   (táctil) y con arrastre de ratón en escritorio, además de los botones
   anterior/siguiente e indicadores existentes.
3. La sección **Recién llegados** muestra un botón visible **“Ver catálogo
   completo”** en su parte inferior, centrado, al estilo del botón “Explorar
   todas las marcas” de la sección de marcas; el enlace pequeño del encabezado
   desaparece para evitar duplicidad.

## Requisitos

| ID | Requisito | Criterio de aceptación |
| --- | --- | --- |
| CH-01 | CTA del hero | El botón principal visible en el hero tiene el texto exacto “Explorar fragancias” y `href="/catalogo"`, conservando icono y estilos; el enlace a la ficha de la fragancia activa sigue disponible en la tarjeta/slide del hero. |
| CH-02 | Swipe del hero | El escenario `[data-testid="hero-product-stage"]` detecta gestos horizontales con Pointer Events (touch y mouse): un desplazamiento ≥ 45 px con predominio horizontal avanza/retrocede la fragancia activa; los gestos verticales no cambian la slide; `touch-action: pan-y` conserva el scroll vertical; tras un swipe no se dispara la navegación del enlace de la slide. |
| CH-03 | CTA de Recién llegados | Cuando hay fragancias recientes, la sección `aria-labelledby="recent-title"` muestra al final un `ButtonLink` variant outline “Ver catálogo completo” → `/catalogo`, centrado; el enlace textual del encabezado “Ver todo el catálogo” ya no se renderiza. |
| CH-04 | Pruebas y documentación | E2E cubre CTA del hero, swipe con ratón y táctil (escritorio y viewport móvil), CTA inferior de Recién llegados; se actualizan home.spec, home-redesign.spec, documentación y AGENTS; gates completos en verde. |

## No objetivos

- Cambiar el comportamiento de los botones anterior/siguiente, los indicadores
  de slide ni la rotación automática del hero.
- Añadir carrusel con scroll horizontal o scroll-snap a Recién llegados.
- Nuevos assets, dependencias, cambios de base de datos ni pantallas de Stitch
  (se reutiliza el diseño existente; Nano Banana sigue diferida Q-30).
