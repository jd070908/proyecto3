# UI/UX y herramientas de diseño — Nano Banana 3 + Google Stitch

- **Estado:** pasada de UI en curso; primera iteración (home/catálogo/ficha) y
  segunda iteración (rediseño de home, header centrado, búsqueda, sidebar de
  categorías, rango de precios, wishlist, recién llegados y marcas) aplicadas el
  2026-12-15 con referencias de Google Stitch; assets con Nano Banana 3
  pendientes de habilitar facturación (Q-30). Instrucción explícita del
  desarrollador (2026-12-15).
- **Dueño:** desarrollador + agente.
- **Relacionados:** [plan funcional](../00-discovery/plan-funcional.md),
  [diseño y patrones](../logs/patrones-diseno.md), [testing](testing.md).

## 1. Instrucción del desarrollador

Cuando se aborde el apartado de UI/frontend, trabajar con:

- **Nano Banana 3:** generación/edición de imágenes para assets visuales de
  apoyo (texturas, fondos, composiciones, OG, placeholders estéticos).
- **Google Stitch:** exploración y prototipado de pantallas/referencias de UI
  para adaptar la identidad editorial de SESGO PERFUM.

> **Aviso de alcance:** la pasada de UI se inició el 2026-12-15 con el aviso
> correspondiente. Google Stitch quedó accesible vía MCP remoto
> (`https://stitch.googleapis.com/mcp`, header `X-Goog-Api-Key` con
> `STITCH_API_KEY`) y el modelo exacto de Nano Banana 3 se confirmó como
> `gemini-nano-banana-3` (`Q-29`, resuelta). La generación con Nano Banana 3
> devolvió HTTP 429 por cuota free tier 0: el modelo es solo paid tier, por lo
> que los assets generados quedan pendientes de habilitar facturación (`Q-30`).
> No se sustituyó el modelo ni se agregaron imágenes inventadas.

## 2. Identidad y restricciones de diseño

- Paleta y tokens existentes: negro/`ink`, `surface`, `gold`, `ivory`, `muted`,
  `line`; no inventar colores sueltos.
- Tipografía: **Bodoni Moda** (display, con itálica) + **DM Sans** (texto), vía
  `next/font` (reemplazo global de Fraunces + Manrope el 2026-12-24; ver
  sección 8).
- Estilo editorial, asimétrico, con aire; evitar look de plantilla, gradientes
  violetas, tres cards iguales, iconos sin criterio, sombras difusas y bordes
  redondeados grandes.
- Mobile-first, contraste AA, foco visible, navegación por teclado,
  `prefers-reduced-motion`.
- Cada pantalla se revisa contra el logo y la home antes de considerarla lista.
- Textos en español neutro con tratamiento de tú; no inventar precios, stock,
  horarios, courier, métodos de pago ni datos fiscales.

## 3. Flujo propuesto con Stitch y Nano Banana 3

1. **Brief por pantalla:** objetivo, actor, estados (vacío/carga/error), datos
   reales disponibles y límites de negocio. Pantallas candidatas: home,
   catálogo, ficha, carrito/drawer, FAQ, contacto, legales, login y panel admin.
2. **Exploración con Google Stitch:** generar referencias visuales/wireframes
   de baja y media fidelidad; guardar enlaces/export en la documentación de la
   iteración. Stitch es referencia de diseño: la implementación final se hace
   con React/Tailwind y componentes propios, sin pegar código no revisado.
3. **Assets con Nano Banana 3:** generar solo assets de apoyo (texturas,
   patrones, fondos, composiciones OG/placeholder). No reemplazar fotos reales
   de productos por imágenes generadas que parezcan un producto real sin
   aprobación explícita; las fotos reales las aporta el negocio.
4. **Integración:** guardar assets optimizados en `public/img/ui/` (o carpeta
   temática), en formatos AVIF/WebP y tamaños acordes; sin EXIF ni datos
   personales; los SVG propios pueden vivir en el código si son controlados.
   Respetar `next/image`, `sizes`, `alt` obligatorio y presupuesto de peso/LCP.
5. **Validación:** axe sin violaciones críticas/serias, navegación por teclado,
   responsive móvil/desktop, `pnpm test:e2e`, `pnpm test:a11y`,
   `pnpm test:lighthouse` y revisión visual con el desarrollador.
6. **Documentación:** registrar decisiones visuales, enlaces/exports de Stitch,
   assets generados y cambios de componentes en bitácora/feature/ADR si aplica.

## 4. Guardrails de assets e imágenes

- Originales pesados no se commitean (`IMG/` está ignorado); solo assets
  optimizados en `public/`.
- No SVG subidos por admin; los assets generados por IA se revisan antes de
  publicar (sin texto ilegible, sin marcas de terceros, sin datos inventados).
- No usar imágenes generadas para simular reseñas, clientes, tiendas físicas,
  sellos de autenticidad ni productos que no existen.
- Mantener el logo y la marca sin alteraciones no aprobadas.
- Todo asset debe tener `alt` significativo o ser decorativo (`alt=""`,
  `aria-hidden`).

## 5. Registro de la pasada inicial (2026-12-15)

### Google Stitch — referencias generadas

- **Proyecto:** `SESGO-PERFUM-Editorial-UI-Pass`
  (`projects/13321430817810094161`), privado, origen MCP.
- **URL del proyecto:** `https://stitch.withgoogle.com/projects/13321430817810094161`
- **Design system:** `assets/f78227f66b994466b9ca7b5de4006018` (paleta
  negro/dorado/marfil, Fraunces + Manrope, grilla editorial).
- **Pantallas desktop (1440 px de diseño, export 2560 px):**
  - Home: `projects/13321430817810094161/screens/cb203a7783a64b57ad2726ccb3dd86df`
    — “SESGO PERFUM — Landing Page Editorial”.
  - Catálogo: `projects/13321430817810094161/screens/05d69e8dfd114dfdacd1a7f3e8c45da3`
    — “SESGO PERFUM — Catálogo Editorial”.
  - Ficha de producto: `projects/13321430817810094161/screens/fd6914c085b1440a9f063e5ad7882af5`
    — “SESGO PERFUM — Detalle de Producto (Khamrah)”.
- Stitch se usó solo como referencia de jerarquía, espaciado y composición; no
  se pegó su HTML. La implementación se hizo con componentes propios y tokens
  existentes.

### Nano Banana 3 — estado del MCP

- MCP local `@nanobanana/mcp` configurado con `NANOBANANA_MODEL=gemini-nano-banana-3`,
  `GEMINI_API_KEY` y salida por defecto en
  `~/.config/opencode/nanobanana-output`.
- El GET de metadatos del modelo `gemini-nano-banana-3` responde 200 con la API
  key cargada, pero la generación de un asset de prueba devolvió HTTP 429
  `RESOURCE_EXHAUSTED` (`generate_content_free_tier_requests` límite 0; el
  modelo es solo paid tier según la documentación de Google del 2026-12-08).
- No se agregaron assets generados ni se cambió de modelo; el registro del
  error está en `ERR-037` y la decisión pendiente en `Q-30`.

### Cambios visuales aplicados

- **Home (`src/app/page.tsx`):** placa del logo con doble marco y escuadras
  doradas, paneles “Dos caminos” con borde, línea superior animada en
  hover/focus y foco visible, y lista de familias con regla inferior y foco.
- **Catálogo (`src/app/catalogo/page.tsx`, `src/components/catalog/product-card.tsx`):**
  regla superior de sección antes de filtros/resultados; estados de foco en
  tarjetas de producto (borde, título e imagen).
- **Ficha (`src/app/perfumes/[slug]/page.tsx`, `src/components/catalog/product-purchase-panel.tsx`):**
  metadatos en grilla editorial con etiquetas superiores y bordes; notas en
  filas compactas con separadores; variantes como tarjetas con tamaño en serif
  y disponibilidad, manteniendo `selected-price`, `selected-availability` y
  `product-cta` para e2e/axe.
- **Sin cambios:** copy de negocio, precios, stock, lógica de carrito,
  intents, endpoints, esquema y JavaScript cliente nuevo.

### Verificación de la iteración

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (62),
  `pnpm test:integration` (49), `pnpm build`, `CI=1 pnpm test:e2e` (42),
  `CI=1 pnpm test:a11y` (8), `pnpm test:lighthouse` (4 URLs; JS 167.2 / 169.8 /
  170.7 / 167.2 KB) y `pnpm audit --prod --audit-level=high` pasan.
- Capturas locales revisadas en desktop 1440 px y móvil 390 px para home,
  catálogo y ficha antes de cerrar la iteración.

### Próxima iteración

1. Revisar FAQ, contacto, legales y panel admin con referencias Stitch si se
   aprueba continuar la pasada visual.
2. Con Q-30 resuelta (facturación Gemini API), generar assets de apoyo con Nano
   Banana 3, optimizarlos a WebP/AVIF y revisarlos antes de commitear.
3. Revisión visual final con el desarrollador y decisión sobre navegación activa
   / hoja de filtros móvil si se prioriza.

## 6. Segunda iteración — rediseño de home y catálogo (2026-12-15)

### Referencia analizada (inspiración, no copia)

- **URL:** <https://elisiroficial.com/home>, revisada en desktop y móvil con
  capturas el 2026-12-15.
- **Qué se tomó como inspiración:** idea de logo/acciones superiores, hero con
  fragancias sobre fondo oscuro, buscador debajo del hero, corazón de wishlist
  en tarjetas, botones de búsqueda/carrito en el header y secciones de
  productos/marcas.
- **Qué NO se copió:** paleta blanca/clara, tipografía sans geométrica, cards
  redondeadas claras, carrusel con flechas, precios en Bs, cuotas/financiamiento,
  “envío gratis”, “al mayor”, categorías copiadas, textos ni HTML/JS.
- **Diferenciación aplicada:** identidad oscura editorial SESGO (negro/dorado/
  marfil, Fraunces + Manrope), hero con topografía dorada SVG propia y montaje
  asimétrico de fotos reales de productos, sidebar de filtros en `<dialog>`
  nativo, tarjetas rectas con filetes, sin sombras difusas ni gradientes
  violetas. Referencia y resultado no comparten layout ni assets.

### Google Stitch — proyecto de rediseño

- **Proyecto:** `SESGO-PERFUM-Home-Redesign`
  (`projects/12959137756807729709`), privado, origen MCP.
- **URL:** `https://stitch.withgoogle.com/projects/12959137756807729709`
- **Design system:** `assets/c765c077506f41c19ee1608a5c6eca82`.
- **Pantallas generadas y revisadas:**
  - Home desktop: `projects/12959137756807729709/screens/b9f5c713999c440488bfee52c827d562`
    — “SESGO PERFUMERÍA — Inicio (Desktop)”.
  - Catálogo con filtros abiertos:
    `projects/12959137756807729709/screens/f65da218f2134863af810dd9d0b553a3`
    — “SESGO PERFUMERÍA — Catálogo (Filtros Abiertos)”.
  - Home móvil:
    `projects/12959137756807729709/screens/7dc4398a46f848a0bdc1610fd1f85400`
    — “SESGO PERFUMERÍA — Inicio (Mobile)”.

### Rúbrica de calidad aplicada

| Criterio | Evaluación Stitch + implementación | Resultado |
| --- | --- | --- |
| Cumplimiento de RH-01..RH-11 | Logo centrado, hero/badges, búsqueda, sidebar, precio, wishlist, recientes, marcas, metadata, animaciones y tokens implementados y testeados | 10/10 |
| Originalidad / no copia de referencia | Sin paleta clara, cards redondeadas, carrusel ni copy de ELISIR; topografía y montaje propios | 9/10 |
| No genericidad | Sin violetas, glassmorphism, sombras difusas, tres cards iguales ni plantilla SaaS; grilla asimétrica y serif editorial | 9/10 |
| Hero y creatividad | Degradado negro→marfil + contornos dorados generados por SVG propio + 3 fotos reales en marcos asimétricos; se reforzó la opacidad dorada tras revisar la primera captura local | 9/10 |
| Jerarquía y aire | Eyebrows dorados, titulares Fraunces, secciones separadas por filetes, footer completo | 9/10 |
| Animaciones necesarias/naturales | Deriva topográfica 16 s solo decorativa, drawer 220 ms `ease-out`, sin rebotes; `prefers-reduced-motion` las desactiva | 9/10 |
| Sombras | Sin `box-shadow` en header/tarjetas; solo filetes/planos; sin blur | 10/10 |
| Accesibilidad | axe 0 críticas/serie en home, catálogo, ficha, FAQ, legales, admin y drawers; foco visible y devuelto en sidebar; labels reales | 10/10 |
| Responsive | 390 px y 1440 px revisados; logo centrado exacto, sin overflow horizontal, cards 2 columnas en móvil | 9/10 |
| Rendimiento | Lighthouse performance 100/99/100/100, LCP 0.93–2.24 s, CLS 0, JS 173.6–179.2 KB (< 180 KB) | 9/10 |

**Decisión de la revisión:** el diseño no resultó genérico ni demasiado
parecido a la referencia; se aceptó para implementación. Durante la verificación
visual local se detectó que la topografía dorada inicial era demasiado tenue y
que las cards móviles ocupaban demasiado alto; se corrigieron contraste/opacidad
de contornos y grilla móvil de 2 columnas antes de cerrar la iteración. No fue
necesario volver a modelar una pantalla completa en Stitch.

### Estado de Nano Banana 3

- Sin cambios respecto a la primera iteración: modelo `gemini-nano-banana-3`
  configurado, pero la API key responde 429 por cuota free tier 0 y requiere
  paid tier (Q-30 / ERR-037). Los assets de esta iteración son SVG/CSS propios y
  fotografías reales existentes del catálogo; no se usaron imágenes generadas.
- Si se habilita facturación, el siguiente uso recomendado es una textura sutil
  de papel/grano dorado para fondos y composiciones OG, revisada y optimizada a
  WebP antes de publicar.

## 7. Tercera iteración — páginas interiores y panel admin (2026-12-15)

- **Instrucción del desarrollador:** continuar con **Google Stitch** y **no
  utilizar Nano Banana**. No se invocó ni configuró generación con Nano Banana
  en esta iteración; Q-30 queda diferida.
- **Requisitos:** `docs/00-discovery/requisitos-paginas-interiores.md`
  (`RP-01` a `RP-05`); feature en
  `docs/features/ui-pages-polish.md`.
- **Proyecto Stitch:** `SESGO-PERFUM-Pages-Polish`
  (`projects/17678089877499417452`), design system
  `assets/8c4c81ae8ed24a5ca6261a4a2227c6b4`,
  `https://stitch.withgoogle.com/projects/17678089877499417452`.
- **Pantallas generadas y revisadas:**
  - FAQ: `projects/17678089877499417452/screens/0eb1a6f549e54d9fbddd732643a25e62`
    — “SESGO PERFUMERÍA — Preguntas Frecuentes”.
  - Contacto: `projects/17678089877499417452/screens/34127ae373e34cfa8dc85fcfb8c441ad`
    — “SESGO PERFUMERÍA — Contacto”.
  - Legal: `projects/17678089877499417452/screens/8525818806134cbc816de7e0d95331a5`
    — “SESGO PERFUMERÍA — Política de privacidad”.
  - Panel admin: `projects/17678089877499417452/screens/4b17c4dcf7e3474b8b2a7a2c1ee0fb88`
    — “SESGO PERFUMERÍA — Panel de Administración”.
- **Revisión de calidad:** se mantuvieron tokens, Fraunces + Manrope, filetes
  dorados, topografía SVG sutil, radios rectos y ausencia de sombras difusas.
  El contenido legal/FAQ/pagos/horario proviene de la base y textos reales; no
  se copiaron los textos de ejemplo generados por Stitch (por ejemplo, no se
  inventaron “envío gratis”, “100% originales” en respuestas legales ni datos
  societarios). Los paneles admin conservan permisos, auth y acciones
  existentes. No fue necesario remodelar pantallas completas.
- **Verificación:** `pnpm test:design` ampliado a 8 tests (incluye interior
  pages en 390 px y login/dashboard admin); `CI=1 pnpm test:e2e` (58),
  `CI=1 pnpm test:a11y` (9), Lighthouse 4 URLs con JS 173.6–179.2 KB.
  Capturas locales revisadas para FAQ, contacto y legal en desktop 1440 px.

## 8. Cuarta iteración — hero de productos, nueva tipografía, marcas y 3D (2026-12-24)

- **Instrucción del desarrollador:** continuar con Google Stitch y **no
  utilizar Nano Banana** (Q-30 diferida). Se aplicaron correcciones visuales
  pedidas: hero sin titular “El aroma es el mensaje”, logos de marcas, quitar
  disclaimer del footer, nueva tipografía, WhatsApp como icono, logos SESGO
  estratégicos, barra activa animada en la navegación y despliegue 3D con
  especificaciones en la ficha.
- **Requisitos:** `docs/00-discovery/requisitos-hero-3d-marca.md` (`HM-01` a
  `HM-09`); feature en `docs/features/ui-hero-3d-brand.md`.
- **Proyecto Stitch:** `SESGO-PERFUM-Hero-V3`
  (`projects/5373669839693998369`), design system
  `assets/69ddec59e1d44be4a8d357077e90f736`,
  `https://stitch.withgoogle.com/projects/5373669839693998369`.
- **Pantallas generadas y revisadas:**
  - Home: `projects/5373669839693998369/screens/d97f0a5128874da6a7a5165d84284f1d`.
  - Ficha de producto con despliegue/3D:
    `projects/5373669839693998369/screens/b71321ffe49d477d839aa81e56315f2f`.
- **Decisiones aplicadas:**
  - Hero convertido en vitrina de productos destacados reales con crossfade de
    fondos, topografía dorada, controles accesibles, pausa al hover/focus y
    rotación automática solo sin `prefers-reduced-motion`.
  - Tipografía global **Bodoni Moda + DM Sans**; se actualizaron también los
    tests de identidad para exigir estas fuentes en home e interiores.
  - WhatsApp reemplazado por icono accesible (`WhatsAppLink`) en todas las
    superficies; los textos visibles desaparecen, los nombres accesibles se
    conservan para e2e/axe.
  - Logos oficiales de Afnan, Armaf y Lattafa descargados de sus tiendas,
    normalizados a WebP transparente dorado y documentados; fallback textual
    para marcas sin logo.
  - Footer sin disclaimer de imágenes de referencia; OG y metadata actualizados
    a “100% originales · Envíos a todo el país”.
  - Marca SESGO en header centrado, footer y esquina de la escena 3D; el
    frasco 3D es ilustrativo y se implementó solo con CSS (sin Three.js).
  - Navegación principal con barra dorada animada y `aria-current` para la
    sección activa.
- **Revisión de calidad:** sin gradientes violetas ni sombras difusas; tokens
  existentes; contraste y foco visible; `CategorySidebarMount` carga el panel
  de filtros solo al abrirse y Umami usa `<script defer>` nativo para no
  arrastrar `next/script` al JS inicial. Los tests de diseño cubren hero,
  logos cargados, WhatsApp icono, nav activa y despliegue 3D.
- **Verificación:** `pnpm test:design` (11 tests), `CI=1 pnpm test:e2e` (61),
  `CI=1 pnpm test:a11y` (9), `pnpm test` (66), `pnpm test:integration` (52);
  Lighthouse 4 URLs con JS **175.9 / 179.1 / 177.4 / 173.6 KB** (presupuesto ≤
  180 KB), performance 97/98/100/100, LCP 2.63/2.43/1.58/0.91 s, CLS 0,
  accesibilidad 100. Capturas locales revisadas en desktop 1440 px y móvil
  390 px; el catálogo queda en 179.1 KB, por lo que cualquier isla cliente nueva
  debe justificarse y medirse.
- **Actualización 2026-12-27 — modelo 3D por capas:** a pedido del
  desarrollador, el frasco pasó de 3 caras planas a **9 capas superpuestas**
  (`span.bottle-layer` con `translateZ` escalonado y variables CSS por capa para
  degradado, borde y sombra interior), dentro del rango 4–9. La etiqueta/brillo
  viven en `.bottle-front-detail`; cuello y tapa usan bandas repetidas. Sin JS
  nuevo ni dependencias; `e2e/design-quality.spec.ts` verifica 9 capas, 9
  transformaciones únicas y ≥4 sombreados distintos. Gates verdes tras el
  cambio: 66 unitarios, 52 integración, 61 e2e, 9 axe, 11 diseño y Lighthouse
  175.9 / 179.1 / 177.4 / 173.6 KB.

## 9. Quinta iteración — refinamientos de home, carrito y filtros (2026-12-27)

- **Instrucción del desarrollador:** eliminar todo lo relacionado a modelos 3D
  para ahorrar recursos; quitar el buscador inline de la home (dejar el del
  tope); hacer cuadrados los recuadros principales de fragancias; usar un solo
  fondo parallax con el estilo topográfico actual; compactar la sidebar y
  reemplazar el rango de precio por un slider de presupuesto estilizado desde
  cero; añadir “Agregar al carrito” en los productos de la home con selector
  animado y `aria-live`; sumar animaciones limpias y minimalistas.
- **Requisitos:** `docs/00-discovery/requisitos-home-refinamientos.md`
  (`HR-01` a `HR-09`); feature en `docs/features/ui-home-refinements.md`.
- **Stitch/Nano Banana:** ajustes puntuales sobre la identidad y componentes ya
  aprobados; no se generó una pantalla nueva de Stitch ni se usó Nano Banana
  (Q-30 diferida).
- **Decisiones aplicadas:**
  - **Retiro 3D:** se eliminó `PerfumeUnfold`, su render en la ficha, el CSS de
    frasco/capas y el test correspondiente; la ficha respira sin ese bloque.
  - **Buscador único:** la sección `Buscar fragancias` de la home se retiró;
    queda el botón/diálogo del header.
  - **Cuadrados:** hero (`HeroProductStage`) y `ProductCard` usan `aspect-square`
    (incluido skeleton del catálogo).
  - **Parallax único:** `HeroParallaxBackground` agrupa degradado base,
    topografía, mesh y marca de agua; `background-attachment: fixed` +
    `--hero-parallax` calculado con rAF al hacer scroll; `prefers-reduced-motion`
    lo desactiva. Se eliminaron los tintes por producto de `HeroProductStage`.
  - **Sidebar y slider:** sidebar más compacta (`max-w-[22.5rem]`, paddings
    reducidos, Tipo/Género en 2 columnas). El rango de precio es un
    `input[type=range]` con `--p` para el riel degradado de 6 px, thumb blanco de
    24 px con halo que crece al arrastrar y burbuja con `Intl.NumberFormat` que
    sigue al thumb y escala a 1.12 al arrastrar. El rango nace de
    `priceRange` en `GET /api/catalog/filters`.
  - **Agregar desde home:** `AddToCartButton` con resorte de ancho 450 ms
    `cubic-bezier(.3,1.35,.5,1)`, texto saliendo con blur, selector `− 1 +` y
    números que suben/bajan 300 ms; `aria-live` anuncia el total. `ProductCard`
    recibe `action` solo en home; la variante por defecto es la activa más
    económica.
  - **Presupuesto JS:** `Logo` y migas “Inicio” usan `prefetch={false}` para no
    descargar el chunk de home en otras rutas; el JS quedó en **177.6 / 175.2 /
    173.5 / 169.7 KB**.
- **Ajuste posterior (2026-12-27) — fondo vertical y ventanas topográficas:** a
  pedido del desarrollador, `HomeParallaxBackground` pasó a cubrir toda la
  altura de la home con topografía principal del hero, una topografía
  secundaria inferior, mesh y marca de agua en el área del hero; `--home-parallax`
  se calcula sobre la altura total. Se retiraron los `border-b` de sección y la
  banda marfil de asesoría; Recién llegados, Marcas, Manifiesto y Asesoría van
  dentro de `TopographyWindow` (4 ventanas) con patrones SVG sutiles, gradientes
  únicos, máscaras de desvanecido y esquinas doradas. `HeroTopography` admite
  `testId`/`gradientId` para evitar IDs duplicados. Verificación: design 11,
  e2e 62, a11y 9, unit 68, integración 52 y Lighthouse 4 URLs con JS sin cambios
  (177.6 / 175.2 / 173.5 / 169.7 KB), performance 95/98/100/100, LCP
  2.80/2.25/1.44/0.92 s, CLS 0.
- **Revisión de calidad:** capturas locales revisadas en desktop 1440 px y móvil
  390 px (home, tarjeta con stepper, sidebar normal y arrastrando, ficha sin
  3D); sin gradientes violetas ni sombras difusas; axe y Lighthouse verdes.
- **Verificación:** `pnpm test` (68), `pnpm test:integration` (52),
  `CI=1 pnpm test:e2e` (62), `CI=1 pnpm test:a11y` (9), `pnpm test:design` (11),
  `pnpm test:lighthouse` (JS 177.6 / 175.2 / 173.5 / 169.7 KB; performance
  97/99/100/100; LCP 2.66/2.18/1.44/0.91 s; CLS 0) y `pnpm audit --prod
  --audit-level=high` sin vulnerabilidades.

## 10. Directorio de marcas (2026-12-28)

- **Instrucción del desarrollador:** cambiar el botón “Explorar todas las
  marcas” de la home para que abra una sección con las marcas y sus isotipos,
  cada una con un texto disimulado de la cantidad de perfumes.
- **Requisitos y feature:** `docs/00-discovery/requisitos-directorio-marcas.md`
  (`DM-01..DM-06`) y `docs/features/directorio-marcas.md`.
- **Stitch/Nano Banana:** no se generó una pantalla nueva de Stitch ni se usó
  Nano Banana (Q-30 diferida); se reutilizan tokens, `TopographyWindow`, la
  tipografía Bodoni Moda + DM Sans y el patrón de tarjetas de marca ya aprobado.
  Es un ajuste puntual sobre componentes existentes.
- **Decisiones visuales:** grilla editorial 1/2/3/4 columnas dentro de una
  ventana topográfica; isotipo con `object-contain` sobre `ink/60` y líneas
  doradas en hover/focus; el conteo `N perfumes` se muestra en versalitas
  pequeñas `text-muted/90` (contraste AA sobre `surface`) junto a la flecha
  dorada, sin competir con el isotipo; fallback al nombre en display si la marca
  no tiene logo.
- **Verificación:** `e2e/marcas.spec.ts` (funcional + `@a11y`), actualización de
  `e2e/home-redesign.spec.ts` y `e2e/seo.spec.ts`, 86 unitarios, 54 integración,
  68 e2e, 10 axe y 11 de diseño.
