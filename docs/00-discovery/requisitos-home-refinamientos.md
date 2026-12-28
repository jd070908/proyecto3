# Requisitos — Refinamientos de home, carrito y filtros

- **Fecha:** 2026-12-27
- **Estado:** implementado en `feat/ui-home-cart-slider`.
- **Alcance:** retiro de modelos 3D, simplificación del buscador de home,
  imágenes cuadradas, fondo parallax de página completa con ventanas
  topográficas, sidebar compacta con slider de presupuesto, botón de agregar al
  carrito desde la home y microanimaciones.
- **Herramientas:** ajustes sobre la implementación editorial existente con
  referencias de Google Stitch ya documentadas. **No se usa Nano Banana**
  (Q-30 diferida).
- **Relacionados:** [requisitos home](requisitos-home-rediseno.md),
  [requisitos hero 3D retirado](requisitos-hero-3d-marca.md),
  [plan funcional](plan-funcional.md),
  [patrones de diseño](../logs/patrones-diseno.md),
  [testing](../metodologia/testing.md).

## Resultado observable

La home queda más ligera y enfocada: desaparece la sección 3D de la ficha y el
buscador inline de la home (queda el buscador del header), las imágenes
principales de fragancias son cuadradas, el hero usa un único fondo parallax con
la topografía dorada de siempre y la barra lateral de filtros es más compacta
con un slider de presupuesto. Cada tarjeta de producto de la home permite
agregar al carrito con un botón que se transforma en selector de cantidad con
animación de resorte y anuncio accesible del total. El JS inicial sigue por
debajo de 180 KB.

## Requisitos

| ID | Requisito | Criterio de aceptación |
| --- | --- | --- |
| HR-01 | Retirar modelos 3D | Se elimina `PerfumeUnfold`, sus estilos `.product-3d-*`/`.bottle-*`, el bloque “Despliegue de la fragancia” de la ficha y sus tests. No quedan referencias de modelo 3D en código, assets ni tests; la ficha conserva galería, datos, notas y compra. |
| HR-02 | Buscador solo en el tope | La home elimina la sección/forma de búsqueda bajo el hero (sin `#home-search` ni `section[aria-label="Buscar fragancias"]`). El botón de búsqueda del header abre el diálogo y navega a `/catalogo?q=...` como antes. |
| HR-03 | Recuadros cuadrados | Las tarjetas del hero y las imágenes principales de `ProductCard` (home y catálogo) usan proporción 1:1 (`aspect-square`), incluyendo el skeleton de carga del catálogo; no hay desbordamiento horizontal en 390 px. |
| HR-04 | Fondo parallax único | Se eliminan los fondos/tintes individuales por producto del hero. Un único `HeroParallaxBackground` agrupa degradado base, topografía dorada y marca de agua; el degradado usa `background-attachment: fixed` y la topografía/marca se desplazan con una variable `--hero-parallax` actualizada por scroll. Conserva el estilo topográfico y se desactiva el movimiento con `prefers-reduced-motion`. |
| HR-05 | Sidebar compacta | La barra lateral reduce ancho máximo, paddings, tipografía de etiquetas y separación; agrupa Tipo/Género en dos columnas y mantiene búsqueda, marca, familia, disponibilidad, navegación móvil, foco y cierre por Escape. |
| HR-06 | Slider de presupuesto | Reemplaza los inputs numéricos de precio mínimo/máximo por un `input[type="range"]` de presupuesto máximo con rango derivado de `GET /api/catalog/filters` (`priceRange.minCents/maxCents`). Se estiliza desde cero: riel de 6 px, parte recorrida en dorado con `linear-gradient` actualizado por `var(--p)`, thumb blanco de 24 px con halo dorado que crece al arrastrar, y burbuja sobre el thumb con el valor formateado con `Intl.NumberFormat` que lo sigue y crece al arrastrar (`scale(1.12)`). El valor viaja como `precioMax` solo si es menor al máximo del catálogo; el rango perpetuo de URL sigue soportado. |
| HR-07 | Agregar al carrito desde la home | Cada `ProductCard` de “Recién llegados” incluye un botón “Agregar” que usa la variante activa disponible más económica (si no hay stock, se muestra deshabilitado). Al pulsarlo, el mismo contenedor se ensancha con `width 450ms cubic-bezier(.3,1.35,.5,1)` y pasa a selector `− 1 +`; el texto sale con desenfoque. Al sumar, el número anterior sale hacia arriba y el nuevo entra desde abajo (300 ms); al restar, al revés (300 ms); al restar desde 1 vuelve a “Agregar”. El total del carrito se anuncia en una región `aria-live="polite"` y se mantiene la persistencia/validación actuales del carrito. |
| HR-08 | Animaciones, calidad y rendimiento | Las animaciones son sutiles y respetan `prefers-reduced-motion`. El JS inicial queda ≤ 180 KB en home, catálogo, ficha y FAQ (se evita el prefetch innecesario de la home desde el logo y las migas para no cargar sus chunks en otras rutas). `pnpm test:design` cubre fondo parallax, cuadrados, slider, animación del botón/aria-live y ausencia de 3D; pasan unit, integración, e2e, axe, Lighthouse y audit. |
| HR-09 | Fondo parallax vertical y ventanas topográficas | Un único `HomeParallaxBackground` cubre toda la altura de la home (degradado base fijo, topografía principal del hero, topografía secundaria inferior, mesh y marca de agua en el área del hero) con `--home-parallax` calculado sobre la altura total. Se eliminan los cortes horizontales (`border-b` de secciones) y la banda marfil de asesoría; cada sección posterior al hero se presenta dentro de una ventana enmarcada (`TopographyWindow`) con un diseño topográfico sutil propio (patrón SVG con gradiente único, máscara de desvanecido y esquinas doradas discretas). El contenido conserva contraste AA y `prefers-reduced-motion` desactiva el movimiento. |

## No objetivos

- Añadir dependencias nuevas (Three.js, librerías de slider/animación/iconos).
- Cambiar la lógica de precios, stock, validación del carrito o checkout.
- Inventar rangos de precios o stock: el rango del slider se calcula desde la
  base de datos.
- Usar Nano Banana o generar imágenes con IA (Q-30 diferida).
