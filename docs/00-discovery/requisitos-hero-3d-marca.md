# Requisitos — Hero de productos, tipografía, marcas y despliegue 3D

- **Fecha:** 2026-12-24 (actualizado 2026-12-27 con `HM-10`: modelo 3D por capas).
- **Estado:** implementado en `feat/ui-hero-3d-brand`.
- **Alcance:** hero de la home, tipografía global, CTA de WhatsApp con icono,
  logos oficiales en “Explora por marca”, pie de página, logos SESGO, barra
  activa de navegación y despliegue 3D de la ficha de producto.
- **Herramientas:** Google Stitch para referencias visuales
  (`SESGO-PERFUM-Hero-V3`, ver
  [ui-design-tools.md](../metodologia/ui-design-tools.md)). **No se usa Nano
  Banana** por instrucción explícita del desarrollador (Q-30 diferida).
- **Relacionados:** [requisitos home](requisitos-home-rediseno.md),
  [plan funcional](plan-funcional.md), [patrones de diseño](../logs/patrones-diseno.md),
  [testing](../metodologia/testing.md).

## Resultado observable

La home deja de depender de un titular genérico en el hero y muestra una
selección rotativa de fragancias reales con fondos que cambian suavemente. La
identidad tipográfica pasa a Bodoni Moda + DM Sans, los botones de WhatsApp son
iconos accesibles sin texto visible, las marcas tienen sus logos oficiales en
tono dorado, el pie elimina la nota sobre imágenes de referencia y la ficha de
producto incorpora un despliegue ilustrativo en 3D con especificaciones reales.
La navegación principal marca la sección activa con una barra animada y todo el
sitio mantiene el presupuesto de JS (≤ 180 KB transferidos) y accesibilidad AA.

## Requisitos

| ID | Requisito | Criterio de aceptación |
| --- | --- | --- |
| HM-01 | Hero con productos destacados | Se elimina el titular “El aroma es el mensaje”. El hero muestra productos publicados reales (destacados y, si faltan, recientes) en un carrusel con fondos dinámicos que hacen crossfade, topografía dorada y sellos “100% originales” / “Envíos a todo el país”. Controles anterior/siguiente e indicadores con nombre accesible; pausa al pasar el cursor o enfocar; rotación automática de 6 s solo con ≥2 productos y sin `prefers-reduced-motion`. Estado vacío editorial sin inventar datos. |
| HM-02 | Nueva tipografía global | Reemplazar Fraunces + Manrope por **Bodoni Moda** (display, con itálica) + **DM Sans** (texto) vía `next/font`, aplicadas por variables CSS y tokens existentes (`font-display`, `font-sans`) sin colores nuevos. |
| HM-03 | WhatsApp como icono | Reemplazar los botones de texto “WhatsApp” por un icono de WhatsApp (SVG propio) dentro de un enlace cuadrado con nombre accesible y `title`, sin texto visible. Cubre header, footer, FAQ, contacto, legales, home y drawer del carrito; mantiene `wa.me` y fallback `/contacto`. |
| HM-04 | Logos oficiales en “Explora por marca” | Cada tarjeta de marca muestra su logo oficial normalizado a WebP transparente monocromo dorado (`#d9b980`) con `alt="Logo de <marca>"`; si una marca no tiene logo, muestra su nombre. Se conserva el conteo de disponibles, el sello SESGO y las fuentes de los logos documentadas. |
| HM-05 | Pie de página sin disclaimer de imágenes | Eliminar del footer la frase “Las imágenes de referencia se reemplazan por fotografías reales del producto.”. Conservar enlaces legales, copyright y navegación; la descripción OG usa “100% originales · Envíos a todo el país”. |
| HM-06 | Logos SESGO en lugares estratégicos | Mantener/agregar la marca SESGO en el header centrado, el footer y la esquina de la escena 3D de la ficha; el logo del header enlaza a `/` con nombre accesible y no reemplaza fotos de producto. |
| HM-07 | Barra activa animada en la navegación | Los enlaces `Catálogo`, `Árabes`, `Diseñador`, `FAQ` y `Contacto` muestran una barra dorada inferior que se anima al marcar la sección activa (`aria-current="page"`), distinguiendo `/catalogo`, `?tipo=arabe`, `?tipo=disenador`, `/faq` y `/contacto`. Hover/focus revelan la barra; `prefers-reduced-motion` elimina la transición; la navegación sigue accesible en desktop (`lg+`) y móvil conserva el acceso por la barra lateral. |
| HM-08 | Despliegue 3D de la fragancia | La ficha incluye la sección “Despliegue de la fragancia” con un frasco 3D ilustrativo hecho solo con CSS (sin Three.js ni JS cliente adicional) que gira al hover/focus, con animación de flotación desactivada con `prefers-reduced-motion`. Debajo muestra especificaciones reales del producto (tipo, familia, género, concentración, presentaciones con precio, disponibilidad y notas) y la aclaración de que es un modelo ilustrativo. Incluye CTA de WhatsApp con icono. |
| HM-09 | Calidad, rendimiento y CI | Referencias en Stitch documentadas; sin gradientes violetas ni sombras difusas; axe sin violaciones críticas/serias; JS inicial ≤ 180 KB en home, catálogo, ficha y FAQ; CI ejecuta `pnpm db:seed` antes de `pnpm build`/e2e para que el home cacheado tenga datos; tests de diseño cubren los requisitos anteriores. |
| HM-10 | Modelo 3D por capas (2026-12-27) | El frasco 3D se construye con **9 capas** superpuestas en profundidad (`translateZ`), dentro del rango pedido de 4 a 9. Cada capa tiene su propio degradado, borde y sombra interior para generar sombreado acumulativo y un borde escalonado visible al girar. La etiqueta y el brillo viven en un plano frontal; cuello y tapa conservan bandas de capas. Sin JS cliente adicional ni dependencias; se mantiene el giro hover/focus, `prefers-reduced-motion` y el test de diseño verifica 9 capas con transformaciones únicas y al menos 4 sombreados distintos. |

## No objetivos

- Copiar código, HTML, textos o assets de sitios de referencia o de Stitch.
- Usar Nano Banana o generar imágenes con IA (Q-30 diferida).
- Añadir dependencias nuevas (Three.js, librerías de animación o iconos).
- Inventar marcas, precios, stock, horarios, pagos ni datos fiscales.
- Cambiar el checkout por WhatsApp, el contrato de validación del carrito o la
  lógica de administración.
