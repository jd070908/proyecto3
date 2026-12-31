# Sistema de testing — SESGO PERFUM

- **Objetivo:** cada feature tiene tests propios y evidencia verificable antes de
  integrarse. Nada se mergea “porque funciona en mi máquina”.
- **Herramientas:** Vitest, Testing Library, Playwright, axe-core, Lighthouse CI,
  gitleaks, `pnpm audit`.

---

## 1. Pirámide

| Nivel | Herramienta | Qué cubre | Velocidad |
| --- | --- | --- | --- |
| Unit | Vitest | Dominio puro: totales, filtros, slugs, mensajes, schemas | ms |
| Componente | Vitest + Testing Library | Formularios, cards, drawer, estados | segundos |
| Integración | Vitest + Postgres real | Repositorios, transacciones, constraints, auth | segundos |
| E2E | Playwright | Flujos completos en navegador | minutos |
| A11y | axe-core (E2E) | Violaciones WCAG en páginas clave | minutos |
| Performance | Lighthouse CI | LCP, CLS, INP, peso | minutos |
| Seguridad | gitleaks, audit, headers tests, ZAP | Secretos, deps, headers | minutos |

## 2. Matriz por feature (estado actual)

| Feature | Unit | Integración | E2E | A11y | Performance |
| --- | --- | --- | --- | --- | --- |
| Catálogo | `filters.test.ts`, paginación | `catalog.integration.test.ts` (solo publicados, 12/página) | `e2e/catalog.spec.ts` | axe en catálogo | Lighthouse pendiente F7 |
| Filtros | `filters.test.ts` | combinación AND por slugs | `e2e/filters.spec.ts` | teclado + labels | — |
| Búsqueda | normalización | `immutable_search_text` + `pg_trgm` | `e2e/search.spec.ts` | axe | — |
| Ficha | `jsonld.test.ts` | `getCatalogProductBySlug`, variantes y sin stock exacto | `e2e/product.spec.ts` | axe en ficha | LCP con `preload`; Lighthouse pendiente |
| Estados | `catalog-states.test.tsx` | — | `e2e/catalog.spec.ts` (vacío) | componente accesible | — |
| SEO | `jsonld.test.ts` | sitemap entries | `e2e/seo.spec.ts` | — | pendiente F7 |
| Admin auth | `access.test.ts` | — | `e2e/admin.spec.ts` | axe login | — |
| CRUD perfumes | `schemas.test.ts` | `admin.integration.test.ts` | `e2e/admin-crud.spec.ts` | axe panel | — |
| Marcas/familias | `schemas.test.ts` | FK restrict + unicidad | `e2e/admin-crud.spec.ts` | axe panel | — |
| FAQ | `schemas.test.ts` | CRUD + auditoría + `faq.integration.test.ts` | `e2e/admin-crud.spec.ts`, `e2e/faq.spec.ts` | axe panel/FAQ | — |
| Imágenes | `schemas.test.ts`, `image-upload.test.ts` (validación/compresión JPG) | orden/principal/borrado + `bytea`/auditoría `image.upload` (`admin.integration.test.ts`) | `e2e/admin-crud.spec.ts` (subida JPG, compresión, URL manual y archivo falso) | axe panel | `/api/media/[id]` JPEG 1600×2000 y caché inmutable |
| Isotipo de marca (IM-01..07) | `brand-logo-upload.test.ts` (PNG/WebP/JPG, alfa, 512, rechazos), `entity-form.test.tsx` (input file) | `admin.integration.test.ts` (bytes/mime/auditoría/lectura), `catalog.integration.test.ts` (`logoUrl` en resumen) | `e2e/admin-crud.spec.ts` (alta con PNG → preview, API WebP 512×512 inmutable) | axe panel | `/api/brand-logo/[id]` WebP y caché inmutable |
| Autocompletado Fragrantica (AF-01..07) | `fragrantica.test.ts` (parseo, matching, Algolia, familias), `entity-form.test.tsx` (aplicar campos/validación) | — | `e2e/admin-crud.spec.ts` (bloque y aviso sin nombre/marca; sin red) | role status/alert | sin impacto JS público |
| Directorio de marcas (DM-01..06) | — | `catalog.integration.test.ts` (`productCount` y `availableCount` por marca) | `e2e/marcas.spec.ts` (enlace de home, isotipos, conteo discreto, enlaces al catálogo), `e2e/home-redesign.spec.ts`, `e2e/seo.spec.ts` (canonical/sitemap) | `e2e/marcas.spec.ts` (`@a11y`) | Server Component cacheado, sin JS cliente nuevo |
| Transferencia local → Neon | `transfer.test.ts` (esquema Zod, conteos, referencias, base64) | `transfer.integration.test.ts` (round-trip con bytes, bloqueo sin `--replace`, rechazo de archivo manipulado) | Prueba CLI controlada contra `sesgo_perfum_test` (`--dry-run`, `--replace`) | — | — |
| Endpoint legal `/legal` (LG-01..05) | — | — | `e2e/legal.spec.ts` (contenido, anclas, canonical/robots), `e2e/home.spec.ts` (footer), `e2e/seo.spec.ts` (sitemap), `e2e/design-quality.spec.ts` (390 px) | `e2e/legal.spec.ts` (`@a11y`) | Server Component sin JS cliente |
| Correcciones home (CH-01..04) | — | — | `e2e/home.spec.ts` (CTA hero), `e2e/home-redesign.spec.ts` (CTA inferior Recién llegados + swipe ratón/táctil en escritorio y 390 px), `e2e/design-quality.spec.ts` | axe home | Sin librerías ni JS extra |
| Publicar/archivar | `schemas.test.ts` | invariantes + `updateTag` vía acción | `e2e/admin-crud.spec.ts`, `e2e/seo.spec.ts` | — | — |
| 404 de producto | — | — | `e2e/product.spec.ts` (status HTTP real) | — | — |
| Carrito | `storage.test.ts` | `validate.integration.test.ts` | `e2e/cart.spec.ts` | axe drawer | — |
| API/entornos | `rate-limit.test.ts` | `validate.integration.test.ts` | `e2e/api.spec.ts` | — | — |
| Legal/FAQ pública | `jsonld.test.ts` | `faq.integration.test.ts` | `e2e/legal.spec.ts`, `e2e/faq.spec.ts` | axe legales/FAQ | — |
| Seguridad | `rate-limit.test.ts`, `schemas.test.ts` | `catalog.integration.test.ts` (payloads SQL) | `e2e/security.spec.ts` (secretos, cookies, rate limit, 404) + `e2e/api.spec.ts` | headers y sesión | Auditoría en `docs/operaciones/seguridad.md` |
| Filtros Q-12 | `filters.test.ts` | `catalog.integration.test.ts` (género/disponibilidad) | `e2e/filters.spec.ts` | labels + teclado | — |
| Intents Q-17 | `src/lib/intents/schema.test.ts` | `src/lib/intents/intents.integration.test.ts` | `e2e/api.spec.ts` | — | retención 90 días |
| Home rediseñada (RH-01/02/04/06/07) | — | orden de recientes y conteo por marca (`catalog.integration.test.ts`) | `e2e/home-redesign.spec.ts`, `e2e/home.spec.ts` | axe home + `e2e/wishlist.spec.ts` | Lighthouse home + `e2e/design-quality.spec.ts` |
| Sidebar categorías y rango de precios (RH-03) | `filters.test.ts` (rango, decimales, invertidos, URL) | `catalog.integration.test.ts` (rango inclusivo, variantes activas/stock) | `e2e/filters.spec.ts`, `e2e/home-redesign.spec.ts`, `e2e/design-quality.spec.ts` | foco, Escape, labels | JS budget vigilado |
| Lista de deseos local (RH-05) | `wishlist/storage.test.ts` | — | `e2e/wishlist.spec.ts` (tarjetas, ficha, persistencia, drawer) | axe drawer | sin JS extra fuera del provider |
| Pipeline de calidad de diseño (RH-10/11) | — | — | `e2e/design-quality.spec.ts` (`pnpm test:design`) | estilos, foco, movimiento | tokens, sombras, animaciones, metadatos |
| Páginas interiores y panel (RP-01..05) | — | — | `e2e/faq.spec.ts`, `e2e/legal.spec.ts`, `e2e/admin.spec.ts`, `e2e/design-quality.spec.ts` | axe FAQ/legales/login + diseño móvil | Lighthouse FAQ; sin JS nuevo |
| Hero de productos, tipografía, marcas y nav activa (HM-01..07, HM-09) | — | `listFeaturedCatalogProducts` (`catalog.integration.test.ts`: publicados, orden, límite, borradores) | `e2e/home.spec.ts`, `e2e/home-redesign.spec.ts`, `e2e/design-quality.spec.ts` (hero, logos, icono WhatsApp, nav activa), `e2e/product.spec.ts` | axe home/ficha; iconos con nombre accesible | Lighthouse 4 URLs (JS ≤ 180 KB), LCP/CLS/TBT |
| Refinamientos home, carrito y filtros (HR-01..09) | `money.test.ts` (`formatBudgetUsd`) | `catalog.integration.test.ts` (`priceRange`, variante por defecto) | `e2e/home-redesign.spec.ts` (buscador único, slider, stepper de carrito + aria-live), `e2e/filters.spec.ts`, `e2e/design-quality.spec.ts` (fondo parallax de página completa, ventanas topográficas sin cortes, cuadrados, slider/burbuja, animación Agregar), `e2e/api.spec.ts` | axe home; `aria-live`, foco, `prefers-reduced-motion` | Lighthouse 4 URLs; JS 177.6 / 175.2 / 173.5 / 169.7 KB; performance 95/98/100/100 |

## 3. Unit tests

**Dominio puro (sin React, sin DB):**

- `cart`: agregar, sumar, restar, quitar, límite de stock, total, persistencia
  serializada, carrito vacío.
- `filters`: parseo y serialización de query params, combinación, valores
  inválidos, limpiar; rango de precios en centavos (decimales, ceros, extremos,
  rangos invertidos y `precioMin`/`precioMax` en URL).
- `wishlist/storage`: agregar/quitar/alternar por slug, límite, saneamiento de
  `localStorage` corrupto/duplicados/campos extra y rechazo de URLs peligrosas.
- `whatsapp`: mensaje con 0, 1 y N ítems; encoding; total; URL; número.
- `pricing`: centavos, formato de moneda, “desde”.
- `slug`: acentos, espacios, mayúsculas, colisiones.
- `schemas`: Zod de producto, marca, familia, FAQ, login.
- `jsonld`: estructura y campos obligatorios.
- `brand-logo-upload`: PNG/WebP/JPG reales con `sharp`, conservación de alfa,
  redimensión ≤ 512×512, compresión y rechazo de SVG/GIF/MIME falso/corrupto,
  vacío y > 2 MB.
- `fragrantica`: parseo de descripción/notas/género/concentración, selección de
  coincidencia por marca+nombre, configuración Algolia dinámica y mapeo de
  familias del catálogo (fixtures HTML, sin red).
- `catalog/transfer`: esquema Zod versionado del respaldo de catálogo, conteos,
  referencias huérfanas, base64 inválido y consistencia de logos/imágenes.
- `env-url`: resolución de `NEXT_PUBLIC_SITE_URL`/`BETTER_AUTH_URL` con prioridad
  explícita y fallback a `VERCEL_PROJECT_PRODUCTION_URL`/`VERCEL_URL`.

**Regla:** la lógica de negocio no vive en componentes; vive en módulos testables.

## 4. Tests de componente

- `ProductCard`: precio, estado sin stock, imagen, link.
- `FilterBar`: selección múltiple, limpiar, estado activo, teclado.
- `CartDrawer`: abrir/cerrar con teclado, foco atrapado, total, vacío.
- `ProductForm`: errores de validación, submit deshabilitado, conflicto 409.
- Acordeón de FAQ pública (nativo `<details>/<summary>` de `/faq`):
  expandir/colapsar, teclado y `FAQPage`; cubierto por e2e y axe.
- `EmptyState` / `ErrorState`: mensajes y acciones.
- `EntityForm`: aplicación de campos devueltos por la investigación de
  Fragrantica, mensaje/fuente accesible, validación previa de nombre/marca y
  campo `file` para isotipo; no declara `encType`/`method` con Server Action.
- `ImageUploadForm`: no declara `encType`/`method` con Server Action (evita el
  aviso de React 19; ERR-051).

Se usa **Testing Library** con consultas por rol/texto, no por clases CSS.

## 5. Tests de integración (base de datos)

- Postgres real, no mocks. En local se usa `sesgo_perfum_test`; en CI el service
  de Postgres del job (descartable).
- `pnpm test:integration` ejecuta `vitest.integration.config.mts` e incluye
  `src/**/*.integration.test.ts` con `fileParallelism: false` y timeout 30 s.
- Cada suite trunca las tablas antes de cada caso (`RESTART IDENTITY CASCADE`).
- Los fixtures se crean con helpers locales y sufijos únicos (`randomUUID` o
  `Date.now()`); no se agregó Faker como dependencia.
- Las migraciones se aplican en `beforeAll` con `migrate(db, { migrationsFolder:
  "./drizzle" })`; `0001_search_indexes.sql` crea las funciones e índices de
  búsqueda y debe estar aplicada también en la base de desarrollo antes del
  build/e2e.

**Casos cubiertos actualmente:**

- CHECK/UNIQUE/FK y cascadas (`src/db/schema.integration.test.ts`).
- Transacción: si falla la auditoría (actor inexistente), rollback total.
- Publicar sin imagen/variante → error de dominio; condición publicable al
  editar/borrar variantes.
- Bloqueo optimista: versiones viejas → conflicto.
- Borrado de marca/familia con productos → restringido.
- Imágenes: única principal, orden transaccional, borrado de última imagen en
  publicado vs borrador; subida JPG guardada en `product_images.data` (`bytea`)
  con URL `/api/media/[id]`, `mime_type`, `storage_key` y auditoría
  `image.upload` sin binario; isotipo de marca en `brands.logo_data` (`bytea`)
  con `logo_url = /api/brand-logo/<uuid>`, auditoría `uploadedLogo`/`logoBytes`
  y lectura por `getUploadedBrandLogoById`; resumen de marcas devuelve
  `logoUrl` sin cargar binarios, `productCount` de publicados (incluye sin stock
  o inactivos) y `availableCount` (solo con stock real).
- Transferencia de catálogo: exportación/importación round-trip con bytes de
  imagen y logo, FAQs, usuario preservado, bloqueo de sobrescritura sin
  `--replace`, reemplazo con `--replace` y rechazo de payload manipulado.
- Catálogo público: solo publicados, filtros AND, búsqueda sin acentos/por
  marca, paginación 12 en 12 sin duplicados, recientes por `publishedAt` DESC,
  rango de precios inclusivo sobre variantes activas, conteo de disponibles por
  marca (excluye borradores, sin stock e inactivas), detalle sin stock exacto,
  destacados publicados ordenados por `publishedAt` con límite, variante activa
  disponible más económica para agregar desde home, `priceRange` de opciones de
  filtros, opciones de filtros y entradas de sitemap.
- Carrito: precios recalculados desde DB, publicación/activo/precio > 0, stock
  cero y cantidad mayor al stock sin revelar cantidad exacta, variante
  inexistente, número inválido bloquea checkout y mensaje/URL canónicos.
- `pnpm test:integration` corre también `src/lib/cart/validate.integration.test.ts`.
- Rate limit de login: queda el límite por defecto de Better Auth en producción;
  los e2e lo desactivan con `AUTH_E2E_DISABLE_RATE_LIMIT=1`. El rate limit del
  carrito usa Upstash REST si está configurado y fallback en memoria; se cubre
  con `src/lib/api/rate-limit.test.ts` y en e2e se verifica el contrato de la API.

## 6. E2E (Playwright)

Configuración:

- `baseURL` local (`http://localhost:3000`); en CI el webServer corre
  `pnpm build && pnpm start` y localmente `pnpm dev` (reutiliza servidor si ya
  está levantado).
- El webServer de Playwright recibe `AUTH_E2E_DISABLE_RATE_LIMIT=1` para evitar
  el límite de 3 logins/10 s de Better Auth con workers en paralelo, y
  `NEXT_PUBLIC_WHATSAPP_PHONE=584227804040` (número exclusivo de prueba) para
  poder verificar el checkout `wa.me`; producción usa el límite y el número
  reales.
- `e2e/global-setup.ts` crea el owner `e2e-owner@sesgo.test`; no usa el email
  real del negocio.
- `e2e/helpers/catalog-ui.ts` abre la barra lateral de categorías/filtros
  (`<dialog>` oculto por defecto) antes de interactuar con el formulario; las
  opciones de marca/familia se cargan dinámicamente desde
  `GET /api/catalog/filters` al abrir.
- Los tests de catálogo/filtros/búsqueda/ficha crean su propia marca, familia y
  productos publicados/borradores con sufijos únicos mediante
  `e2e/helpers/catalog-fixtures.ts` y limpian al finalizar. En CI el job e2e
  ejecuta `pnpm db:seed` antes del build para que la home cacheada tenga
  destacados, recientes y marcas; los fixtures siguen siendo independientes del
  seed.
- `e2e/seo.spec.ts` y `e2e/admin-crud.spec.ts` usan el admin real para publicar
  o archivar y verifican el efecto en `/catalogo`, `/perfumes/[slug]` y
  `/sitemap.xml`, incluyendo invalidación de caché.
- En local los tests deben correr también contra `pnpm build && pnpm start` para
  detectar diferencias de streaming/caché de producción (por eso se corrigió el
  404 real y el rate limit). En producción/PPR, los locators de texto/testid en
  fichas no prerenderizadas deben filtrarse por `visible: true` (ERR-032).
- Sin llamadas reales a WhatsApp: se valida la URL `wa.me` generada por el
  servidor; Playwright inicia el webServer con `NEXT_PUBLIC_WHATSAPP_PHONE` de
  prueba (`584227804040`) y producción usa el número real. Si se corre contra un
  server ya levantado, el enlace depende de su entorno.
- Sin llamadas reales a UploadThing en CI: F4 usa placeholders/metadatos; la
  subida F4.1 (2026-12-27) se prueba con JPG generado por sharp y almacenado en
  Postgres (`bytea`), servido por `/api/media/[id]`, sin servicios externos. El
  isotipo de marca se prueba igual con PNG generado por sharp → WebP servido por
  `/api/brand-logo/[id]`.
- Sin llamadas reales a Fragrantica.es en CI: el autocompletado se cubre con
  fixtures unitarios, test de componente y e2e de presencia/validación; la
  verificación real se hace manualmente en local (evita tests flaky por red y
  Cloudflare).
- Capturas y video solo en fallos; Chromium obligatorio (Firefox/WebKit smoke
  pendiente para F7).

Flujos cubiertos hoy:

1. Home → catálogo → filtro por marca/tipo/familia → ficha → 404 de no
   publicado.
2. Búsqueda con y sin resultados.
3. Producto sin stock (`Sin stock` y CTA deshabilitado).
4. Admin: sin sesión → redirect; login inválido → error; login válido →
   dashboard/logout.
5. Admin: crear marca/familia/producto → editar variante/imagen → publicar →
   ver en catálogo público → archivar (404) → republicar → borrar con slug.
6. Admin: CRUD de FAQ con orden y publicación.
7. SEO: metadata/canónica, JSON-LD, sitemap, robots, noindex de filtros,
   publicación y archivado desde admin.
8. Legal: footer enlaza privacidad/cookies/términos/envíos; contenido publicado
   sin “documento en preparación”, métodos de pago y axe.
9. Productos en borrador/archivados/inexistentes → 404 HTTP real.
10. Carrito: vacío, agregar desde ficha, persistir tras recargar, editar
    cantidades, quitar, vaciar, rechazo por stock, nota de pagos, checkout
    `wa.me` y axe del drawer.
11. API: `/api/health`, contrato de `/api/cart/validate` (405/415/400/200),
    headers de seguridad y `no-store`; `/api/catalog/filters` alimenta la barra
    lateral con rate limit.
12. Rediseño de home: logo centrado, hero con topografía/productos/sellos,
    buscador inline y botón superior, sidebar oculta por defecto, rango de
    precios, Recién llegados, marcas con conteo y “Explorar todas las marcas”.
13. Lista de deseos: agregar desde tarjeta/ficha, persistencia, drawer, quitar,
    vaciar y axe del drawer.
14. Calidad de diseño (`pnpm test:design`): logo centrado desktop/móvil, sin
    overflow, hero con un solo fondo parallax topográfico, productos cuadrados,
    hero de productos con rotación y controles, logos de marca cargados,
    WhatsApp como icono accesible, nav activa con barra animada, sidebar
    compacta con slider de presupuesto/burbuja/halo, botón Agregar con resorte,
    blur, animaciones de número y aria-live, tokens/Bodoni Moda/DM Sans,
    sombras, radios rectos, ausencia de morados, animación de sidebar, cierre
    por Escape con retorno de foco, `prefers-reduced-motion`,
    metadata/footer/JSON-LD, páginas interiores en 390 px
    (FAQ/contacto/legal/login) y dashboard admin (módulos rectos, sin sombras).
16. Subida JPG en admin: login, producto de prueba, formulario “Subir foto JPG”,
    compresión 2400×3000 → 1600×2000, tarjeta con miniatura/JPG subido/principal,
    `GET /api/media/[id]` con `Content-Type: image/jpeg` y caché inmutable,
    render público con `next/image` y rechazo de archivo con MIME falso.
17. Isotipo de marca: login, `/admin/marcas`, alta con PNG 800×800 → redirección
    a edición, preview `/api/brand-logo/<uuid>`, respuesta `image/webp`
    inmutable, WebP 512×512 con alfa; limpieza del fixture.
18. Autocompletado Fragrantica: bloque visible en `/admin/productos/nuevo`,
    texto de ayuda y aviso accesible al pulsar sin nombre/marca (sin red en CI).
19. Directorio de marcas: botón de home → `/marcas`, tarjetas con isotipo
    cargado, conteo discreto `N perfumes`, enlace a `/catalogo?marca=<slug>` y
    navegación al catálogo filtrado; `@a11y` de la página y canonical/sitemap.
20. Pendientes F6/F7: analytics configurada, CSP completa, ZAP y UAT/staging.

### 6.1 Pipeline de calidad de diseño (2026-12-15)

Cada iteración visual sigue este ciclo antes de considerarse terminada:

1. **Requisitos observables:** se escriben/actualizan en
   `docs/00-discovery/requisitos-home-rediseno.md` con IDs `RH-*` y criterios
   medibles (incluye hero, header, footer, metadatos, animaciones, sombras,
   creatividad y no genericidad).
2. **Referencia e inspiración:** se estudia la página de referencia sin copiar
   código, assets, textos ni paleta; se registra qué ideas se toman.
3. **Exploración en Stitch:** se generan pantallas desktop/móvil y estados
   (p. ej. sidebar abierta), se guardan proyecto/design system/screen IDs en
   `docs/metodologia/ui-design-tools.md` y se evalúan contra la rúbrica.
4. **Revisión de calidad:** cumplimiento de requisitos, originalidad frente a
   la referencia/plantillas, jerarquía editorial, sombras, animaciones
   necesarias y naturales, accesibilidad, responsive y rendimiento. Si el
   diseño es genérico o demasiado parecido, se vuelve a modelar antes de
   implementar. La rúbrica y la decisión quedan documentadas.
5. **Implementación con tokens propios:** React/Tailwind, sin pegar HTML de
   Stitch; assets generados solo si están aprobados y optimizados.
6. **Validación automática:** `pnpm test:design` valida en producción los
   criterios visuales y de interacción; se actualizan unit/integración/e2e/axe
   y `pnpm test:lighthouse`. Cualquier regresión de JS o LCP se corrige antes
   del merge.
7. **Evidencia:** se agregan resultados, capturas y decisiones a la feature,
   bitácora y `ui-design-tools.md`.

`pnpm test:design` ejecuta `e2e/design-quality.spec.ts` y cubre: logo centrado
y acciones del header en desktop/móvil sin overflow; 3 rayas del trigger;
hero con fondo parallax vertical de página completa (`background-attachment:
fixed`, `--home-parallax` y altura igual a la home), topografía dorada,
productos reales en marcos cuadrados y sellos; 4 ventanas enmarcadas con
topografía sutil, sin `border-b` de sección ni banda marfil de asesoría;
hero de productos con rotación, marca de agua y controles; tarjetas de producto
cuadradas; logos de marca cargados con `alt`; WhatsApp como icono accesible sin
texto visible; barra activa animada en la navegación; sidebar compacta con
slider de presupuesto (riel con `--p`, burbuja formateada y halo/escala al
arrastrar); botón Agregar con transición de resorte 450 ms, blur, animaciones
de número 300 ms y `aria-live`; tokens/Bodoni Moda/DM Sans; tarjetas sin radios
grandes ni `box-shadow`; ausencia de gradientes violetas; sidebar `dialog`
oculta por defecto con animación 0.22 s, cierre por Escape y foco devuelto;
`prefers-reduced-motion` (topografía y drawers sin animación); metadatos,
canonical, JSON-LD, footer; páginas interiores (FAQ, contacto, legal, login
admin) sin overflow/cambios de tipografía/sombras; dashboard admin; y enlace
`@a11y` complementario en `e2e/wishlist.spec.ts`.

## 7. Accesibilidad

- axe en `/`, `/catalogo`, ficha, `/marcas`, `/faq`, `/contacto`, legales
  (incluido `/legal`) y admin.
- Cero violaciones `critical` o `serious`.
- Revisión manual: teclado, foco visible, orden de tabulación, contraste,
  `prefers-reduced-motion`, zoom 200 %, lector de pantalla en flujo de compra.
- Formularios con `label`, `aria-describedby`, errores anunciados.

## 8. Performance

Presupuestos en Lighthouse CI (móvil, 4G simulada, `pnpm test:lighthouse`):

| Métrica | Presupuesto objetivo | Guard CI (`.lighthouserc.json`) |
| --- | --- | --- |
| LCP | < 2.5 s | ≤ 3000 ms con margen de simulación |
| CLS | < 0.1 | ≤ 0.1 |
| INP | < 200 ms | Se monitorea en campo; en laboratorio se usa TBT |
| TBT | < 300 ms | ≤ 500 ms con margen de simulación |
| JS inicial | < 180 KB gzip | ≤ 180 KB transferido (`scripts/check-lighthouse-budgets.mjs`) |
| Performance | — | score ≥ 0.85 |
| Accesibilidad / Best practices / SEO | — | score ≥ 0.95 / 0.9 / 0.9 |

Se prueba home, catálogo, ficha y FAQ. La ficha es la más exigente (imagen LCP).
Mediciones locales recientes (admin con isotipo/Fragrantica y
`fetchPriority="high"` en imágenes precargadas, 2026-12-27): performance
95/98/100/99; LCP 2.82 / 2.36 / 1.46 / 0.93 s; CLS 0; TBT 63 / 58 / 21 / 99 ms;
JS 178.4 / 176.1 / 174.4 / 170.6 KB.
El presupuesto de JS queda cerca del límite en home: cualquier componente
cliente nuevo debe dividirse o justificarse; los overlays ocultos se importan al
abrirse
(`CategorySidebarMount`), Umami usa `<script defer>` nativo en lugar de
`next/script` y los enlaces al logo/home usan `prefetch={false}` para no cargar
chunks de home en otras rutas. En Windows local debe usarse el
`chrome-headless-shell.exe` de Playwright vía `CHROME_PATH` (el Chrome estable
puede emitir `NO_NAVSTART` falso por el trace; ver ERR-048); en CI el job
`lighthouse` lo resuelve automáticamente. El script
`scripts/check-lighthouse-budgets.mjs` falla si el JS transferido supera 180 KB.
Los reportes quedan en `.lighthouseci/` (ignorado por Git) y se adjuntan como
artefacto en CI.

## 9. Seguridad

- `gitleaks` en pre-commit y CI.
- `pnpm audit --prod` sin vulnerabilidades altas/críticas (o excepción documentada).
- Test de headers: CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`,
  `frame-ancestors`.
- Test de acceso: rutas y server actions admin sin sesión → 401/403.
- Test de uploads: SVG rechazado, > 5 MB rechazado, MIME falso rechazado.
- Test de rate limit en login/contacto/checkout.
- Escaneo ZAP baseline contra staging antes del release (procedimiento en
  [seguridad](../operaciones/seguridad.md#5-escaneo-zap-baseline-staging)).
- `pnpm audit --prod --audit-level=high` en CI.

## 10. CI (GitHub Actions)

Pipeline por PR (`.github/workflows/ci.yml`):

```
quality:
1. install (pnpm, cache)
2. format:check
3. lint + typecheck
4. unit + component
5. integración contra Postgres service
6. db:migrate
7. build

e2e:
1. install
2. playwright install chromium
3. db:migrate
4. db:seed (datos para la home cacheada)
5. build
6. test:e2e (arranca pnpm start)

lighthouse:
1. install + playwright install chromium
2. db:migrate + db:seed
3. build
4. test:lighthouse (LHCI móvil 4G + presupuesto de JS)
5. adjunta .lighthouseci/ como artefacto

secrets:
1. gitleaks
```

- `quality` también ejecuta `pnpm audit --prod --audit-level=high`.
- El orden `db:migrate` → `build` es obligatorio porque el build de F4 consulta
  la base para `generateStaticParams` y el sitemap.
- Un job fallido bloquea el merge.
- Los artefactos (reporte, capturas, videos, Lighthouse) se adjuntan al PR.
- Cobertura objetivo: **80 % en dominio**, **100 % en rutas críticas** (auth,
  checkout, mutaciones admin). La cobertura no reemplaza casos borde.
- ZAP baseline queda para staging/release (procedimiento en
  [seguridad](../operaciones/seguridad.md#5-escaneo-zap-baseline-staging)).

## 11. Datos de prueba

- Seed reproducible para demo (`src/db/seed.ts`, idempotente).
- E2E: fixtures propios con sufijos únicos + owner `e2e-owner@sesgo.test`;
  nunca el email/contraseña reales ni datos de clientes.
- Integración: base `sesgo_perfum_test` que se trunca; nunca producción.
- Staging (F7): copia anonimizada (emails, teléfonos y direcciones
  reemplazados).

## 12. Tests manuales / UAT

Antes del release:

- [ ] Recorrido completo en móvil real (Android + iPhone).
- [ ] Recorrido en desktop (Chrome, Firefox, Safari).
- [ ] Admin crea, edita, publica, archiva y elimina.
- [ ] Imágenes pesadas y lentas.
- [ ] WhatsApp abre con el mensaje correcto en móvil y desktop.
- [x] Legales y FAQ revisados por el negocio (datos fiscales no requeridos,
      2026-12-15).
- [ ] Correo de contacto (si aplica) llega.
- [ ] Analítica registra sin cookies.
- [ ] Restauración de backup probada.

## 13. Política de tests flaky

- Un test flaky se marca, se investiga y se arregla en < 48 h.
- Prohibido `skip` permanente sin issue y fecha.
- Reintentos de Playwright: máximo 1 en CI, 0 en local.

## 14. Comandos

```bash
pnpm format:check     # Prettier
pnpm lint             # ESLint
pnpm typecheck        # TypeScript
pnpm test             # unit + component (Vitest)
pnpm test:watch       # desarrollo
pnpm test:integration# DB real con TEST_DATABASE_URL
pnpm build            # requiere migraciones aplicadas en la DB
pnpm test:e2e         # Playwright (dev local o start en CI)
pnpm test:a11y        # Playwright --grep @a11y
pnpm test:design      # Playwright: calidad de diseño y requisitos visuales
pnpm test:lighthouse  # LHCI (requiere build + servidor start + DB con seed)
pnpm db:migrate       # antes de build/e2e en una base nueva
pnpm test:ci          # format:check + lint + typecheck + test + build
```

## 15. Evidencia

Cada PR adjunta:

- Salida de tests o link al run de CI.
- Captura/video del flujo nuevo.
- Lighthouse y axe cuando aplique.
- Migración y plan de rollback cuando aplique.
