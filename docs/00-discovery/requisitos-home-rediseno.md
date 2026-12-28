# Requisitos — Rediseño de home y experiencia de catálogo

- **Fecha:** 2026-12-15
- **Estado:** aprobado por instrucción explícita del desarrollador en la sesión.
- **Alcance:** rediseño de home, header global, buscador, barra lateral de
  categorías/filtros, rango de precios, lista de deseos, secciones “Recién
  llegados” y marcas, y pipeline de tests de diseño.
- **Referencia de inspiración:** <https://elisiroficial.com/home> (consultada
  2026-12-15). **No se copia** su código, assets, textos, paleta clara, cards
  redondeadas, cuotas, precios en Bs, envío gratis ni ofertas; solo se toman
  como inspiración ideas de ubicación y jerarquía solicitadas explícitamente.
- **Documentos relacionados:** [plan funcional](plan-funcional.md),
  [preguntas abiertas](preguntas-abiertas.md),
  [herramientas de UI](../metodologia/ui-design-tools.md),
  [testing](../metodologia/testing.md), [patrones de diseño](../logs/patrones-diseno.md).
- **Actualización 2026-12-27:** el titular “El aroma es el mensaje”, la
  tipografía Fraunces + Manrope, los CTA de WhatsApp con texto y el despliegue
  3D fueron reemplazados/retirados por las iteraciones documentadas en
  [requisitos-hero-3d-marca.md](requisitos-hero-3d-marca.md) y
  [requisitos-home-refinamientos.md](requisitos-home-refinamientos.md); el
  buscador inline de home se retiró (queda el del header), las imágenes
  principales son cuadradas y el rango de precio es un slider de presupuesto.
  El resto de `RH-01` a `RH-11` sigue vigente.

## 1. Resultado observable

Un visitante entra a `/` en móvil o desktop y encuentra una home editorial de
SESGO PERFUM con el logo centrado, un hero creativo con topografía dorada y
fotografías reales de fragancias, badges de confianza, buscador visible bajo el
hero, sección “Recién llegados”, marcas con conteo de fragancias disponibles,
acceso a una barra lateral de categorías/filtros oculta por defecto (incluido
rango de precios), botones de búsqueda, lista de deseos y carrito en la esquina
superior derecha, y un pipeline de tests que valide requisitos de diseño,
contenido, accesibilidad, rendimiento y calidad visual.

## 2. Requisitos funcionales y de diseño

### RH-01 — Header con logo centrado

- El logo SESGO PERFUM se muestra centrado horizontalmente en la fila principal
  del header en móvil y desktop, con tamaño mayor al anterior (`md`, sin
  desbordar en 390 px).
- La fila principal mantiene: botón de categorías con **3 rayas horizontales** a
  la izquierda, logo al centro y acciones a la derecha (buscador, lista de
  deseos, carrito; WhatsApp en pantallas grandes).
- La navegación principal (`Catálogo`, `Árabes`, `Diseñador`, `FAQ`,
  `Contacto`) sigue accesible y visible en desktop; en móvil queda disponible
  dentro de la barra lateral de categorías.
- La barra superior fina conserva el contexto de Venezuela, envíos y atención
  por WhatsApp.
- El logo enlaza a `/` y conserva nombre accesible.

### RH-02 — Hero creativo con topografía dorada y confianza

- El hero mantiene el titular editorial “El aroma es el mensaje.” y los CTA
  existentes (`Explorar el catálogo`, `Asesoría por WhatsApp`).
- El fondo usa un degradado sutil de negro a marfil/blanco difuminado y líneas
  topográficas doradas generadas con SVG/CSS propios, con grano o textura
  discreta; nada de gradientes violetas, glassmorphism ni imágenes de banco.
- La composición visual incluye imágenes reales de productos del catálogo
  (fragancias recientes) en marcos editoriales asimétricos; no se usan fotos
  inventadas ni se simulan productos que no existen.
- Se muestran de forma visible y accesible los badges **“100% originales”** y
  **“Envíos a todo el país”**, con iconos propios de línea fina.
- La animación topográfica es sutil, lenta y decorativa (`aria-hidden`), se
  desactiva con `prefers-reduced-motion` y no impide LCP/Lighthouse.
- El hero es responsive: en móvil el texto y la composición se apilan sin
  desbordamiento horizontal ni pérdida de contraste.

### RH-03 — Barra lateral de categorías y filtros oculta por defecto

- El header incluye un botón de 3 rayas horizontales con nombre accesible
  (`Abrir categorías y filtros`) que abre una barra lateral (`<dialog>` nativo)
  **oculta por defecto**.
- La barra se puede ocultar a voluntad con botón cerrar, `Escape` y clic en el
  backdrop; maneja foco y devuelve el foco al disparador.
- Incluye todos los filtros del catálogo y los ya existentes: búsqueda por
  texto, marca, tipo, familia olfativa, género, disponibilidad y **rango de
  precios en USD** con campos Desde/Hasta (ejemplo 40–70), validado y
  normalizado en URL (`precioMin`, `precioMax`).
- Al aplicar filtros navega a `/catalogo` con la query normalizada; en la
  página de catálogo el formulario refleja los filtros activos de la URL y
  permite limpiarlos.
- Los filtros se combinan con lógica AND; el rango de precio coincide con
  variantes activas con precio mayor a 0 y dentro del rango inclusivo, y se
  puede combinar con disponibilidad real (stock > 0).
- En catálogo, el contenido principal no muestra la barra lateral ocupando
  espacio por defecto; la rejilla de resultados aprovecha el ancho y ofrece un
  botón visible para abrir filtros cuando hay filtros activos o para explorar.
- La barra incluye enlaces de navegación en móvil y se cierra al navegar.

### RH-04 — Buscador bajo el hero y botón superior derecho

- Debajo del hero existe una barra de búsqueda visible, con `role="search"` y
  nombre accesible, campo `q`, placeholder en español neutro y botón de envío
  propio; envía a `/catalogo?q=...` y conserva la búsqueda normalizada.
- En la esquina superior derecha del header, junto al botón de carrito, existe
  un botón independiente de búsqueda con icono y nombre accesible, que abre un
  diálogo de búsqueda accesible (o equivalente) con formulario que envía a
  `/catalogo?q=...`.
- Ambos buscadores funcionan con teclado y sin JavaScript propio obligatorio en
  el formulario inline (method GET, action `/catalogo`).

### RH-05 — Lista de deseos

- Existe una función de **lista de deseos** persistente en el navegador
  (`localStorage`, sin cuentas de cliente ni datos personales), con proveedor
  cliente, botón en el header con contador accesible y drawer/diálogo
  accesible.
- Cada tarjeta de producto y la ficha de producto permiten agregar/quitar la
  fragancia de la lista con un control accesible (`aria-pressed`, etiqueta que
  indica estado) sin anidar botones dentro de enlaces.
- El drawer lista las fragancias guardadas con imagen, marca, nombre, enlace a
  la ficha y acción Quitar; tiene estado vacío con acción para explorar el
  catálogo y permite vaciar la lista.
- La lista sobrevive a recarga, tolera `localStorage` corrupto o bloqueado, no
  guarda datos personales ni credenciales, y no interfiere con el carrito ni
  con el checkout.
- Se actualiza la política de privacidad/cookies para informar que la lista de
  deseos usa almacenamiento local del navegador.

### RH-06 — Sección “Recién llegados”

- La home muestra una sección titulada **“Recién llegados”** (visible en
  mayúsculas o capitalización editorial, con nombre accesible claro) con las
  fragancias publicadas más recientes ordenadas por `publishedAt` descendente
  (límite 4) y CTA para ver todo el catálogo.
- Las tarjetas usan el componente de producto existente y permiten wishlist;
  si no hay productos publicados se muestra un estado vacío elegante sin
  inventar datos.
- La consulta se cachea con la etiqueta `catalog` para que las mutaciones admin
  la invaliden y no rompe el prerender de la home.

### RH-07 — Sección de marcas

- La home muestra un apartado de marcas con las marcas con productos publicados
  y su conteo de fragancias disponibles (productos publicados con al menos una
  variante activa, precio > 0 y stock > 0).
- Cada marca enlaza a `/catalogo?marca=<slug>` y muestra su conteo de forma
  comprensible (p. ej. “3 disponibles”).
- Existe un botón/enlace destacado para explorar todas las marcas con el conteo
  total de marcas y de fragancias disponibles, accesible por teclado.
- **Actualización 2026-12-28:** el botón “Explorar todas las marcas” enlaza a
  `/marcas`, un directorio con los isotipos y el conteo discreto de perfumes por
  marca; ver [requisitos-directorio-marcas.md](requisitos-directorio-marcas.md)
  (`DM-01..DM-06`).
- La consulta se cachea con la etiqueta `catalog` y está cubierta por tests de
  integración con productos publicados, borradores, sin stock y variantes
  inactivas.

### RH-08 — Metadatos, SEO, footer y copy

- La metadata de `/` conserva canonical, Open Graph, Twitter y JSON-LD
  `Organization`; la descripción no inventa precios, stock, horarios, datos
  fiscales ni promesas no confirmadas.
- Los textos nuevos usan español neutro (sin voseo ni modismos rioplatenses).
- El footer conserva marca, navegación, contacto, redes/legales existentes y
  enlaces legales; cualquier texto nuevo es coherente con el pie actual.
- “100% originales” y “Envíos a todo el país” se muestran solo como badges
  solicitados por el negocio; no se agregan sellos oficiales falsos, cuotas,
  descuentos, “envío gratis” ni métodos de pago no confirmados.

### RH-09 — Animaciones, movimiento y sombras

- Las animaciones son sutiles (aprox. 150–400 ms en interacciones; hero lento
  y decorativo), con `ease-out`/curvas naturales, sin rebotes ni distracciones.
- Todo movimiento respeta `prefers-reduced-motion` (duración casi nula o sin
  animación); las animaciones decorativas no son necesarias para comprender el
  contenido.
- Se prefieren líneas finas, bordes y contraste editorial; no se agregan
  sombras difusas grandes, glassmorphism ni card stacks genéricos. Las tarjetas
  y paneles clave no usan `box-shadow` pesado.
- Los estados hover/focus son visibles y no dependen solo del color.

### RH-10 — Creatividad, identidad y no genericidad

- La página mantiene tokens existentes (`ink`, `ink-soft`, `surface`, `gold`,
  `gold-soft`, `ivory`, `muted`, `line`), Fraunces + Manrope y grilla editorial
  asimétrica; no se inventan colores sueltos ni se introducen gradientes
  violetas o look SaaS.
- El diseño se diferencia de la referencia y de plantillas: hero con
  topografía dorada propia y montaje editorial de productos reales, tarjetas
  con marcos rectos, tipografía serif editorial, sin copiar la home de ELISIR
  ni sus cards blancas redondeadas.
- Antes de cerrar cada iteración de diseño se revisa una rúbrica de calidad
  (cumplimiento de requisitos, originalidad, jerarquía, sombras, animaciones,
  accesibilidad, responsive, rendimiento) y se documenta en
  `docs/metodologia/ui-design-tools.md`; si un diseño resulta genérico o
  demasiado similar a la referencia, se itera en Stitch antes de implementarlo.

### RH-11 — Pipeline de tests de diseño y calidad

- Los requisitos anteriores se trazan a tests unitarios, de integración, e2e,
  axe y diseño/calidad en una matriz en `docs/metodologia/testing.md`.
- Existe un comando `pnpm test:design` (Playwright) que valida en producción:
  logo centrado, hero y badges, topografía y su reducción de movimiento,
  sidebar oculta por defecto y apertura/cierre, rango de precios, buscador
  inline y botón del header, wishlist y persistencia, secciones “Recién
  llegados” y marcas, footer/metadatos, tokens/tipografías y sombras.
- Los tests existentes de filtros, búsqueda, home, catálogo, producto, carrito,
  a11y y Lighthouse se actualizan y permanecen verdes.
- Cada iteración de diseño en Stitch deja registro de prompts, pantallas
  generadas, revisión de similitud con la referencia y decisión (aceptar o
  volver a modelar).

## 3. Fuera de alcance

- Cuentas de clientes, sincronización de wishlist en servidor, pagos online,
  multi-idioma, notificaciones de reposición, cupones, cuotas o financiamiento.
- Cambiar el flujo de checkout por WhatsApp o el modelo de carrito validado en
  servidor.
- Inventar fotos reales de productos, precios, stock, horarios, courier o datos
  fiscales.
