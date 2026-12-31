# Features y trazabilidad

Cada feature se documenta con resultado observable, criterios, no objetivos,
diseño de test, casos borde y evidencia (ver [odd.md](../metodologia/odd.md)).

## Documentos

| Fase / feature | Documento | Estado |
| --- | --- | --- |
| F3 — CRUD administrativo | [f3-admin-crud.md](f3-admin-crud.md) | Completada |
| F4 — Catálogo público y SEO | [f4-catalogo-publico.md](f4-catalogo-publico.md) | Completada |
| F5 — Carrito, validación y WhatsApp | [f5-carrito-whatsapp.md](f5-carrito-whatsapp.md) | Completada (checkout WhatsApp; pagos confirmados en F6) |
| F6 — Legal, FAQ pública, contacto y analítica | [f6-legal-faq-analytics.md](f6-legal-faq-analytics.md) | Funcional completada (legales informativos sin datos fiscales, FAQ, contacto, pagos, headers y Umami condicional; restan configuraciones no bloqueantes) |
| F7 — QA, rendimiento, operación y release | [f7-qa-release.md](f7-qa-release.md) | Parcial (Lighthouse CI, audit y runbooks listos; faltan staging, ZAP, UAT y release) |
| Plan funcional de pendientes | [plan-funcional.md](../00-discovery/plan-funcional.md) | Planificación (F4.1, Q-17, RF-39/2FA, Q-12, admin, UI/UX) |
| UI — Home, búsqueda, categorías, precios y wishlist | [ui-home-rediseno.md](ui-home-rediseno.md) | Implementado (2026-12-15); requisitos en [requisitos-home-rediseno.md](../00-discovery/requisitos-home-rediseno.md) |
| UI — Páginas interiores y panel admin | [ui-pages-polish.md](ui-pages-polish.md) | Implementado (2026-12-15); requisitos en [requisitos-paginas-interiores.md](../00-discovery/requisitos-paginas-interiores.md) |
| UI — Hero de productos, tipografía, marcas y despliegue 3D | [ui-hero-3d-brand.md](ui-hero-3d-brand.md) | Implementado (2026-12-24); modelos 3D retirados el 2026-12-27 |
| UI — Refinamientos de home, carrito y filtros | [ui-home-refinements.md](ui-home-refinements.md) | Implementado (2026-12-27); requisitos en [requisitos-home-refinamientos.md](../00-discovery/requisitos-home-refinamientos.md) |
| F4.1 — Subida directa de fotos JPG en admin | [f4-1-subida-imagenes-jpg.md](f4-1-subida-imagenes-jpg.md) | Implementado (2026-12-27); requisitos en [requisitos-subida-imagenes-jpg.md](../00-discovery/requisitos-subida-imagenes-jpg.md); ADR-0008 |
| Admin — Isotipo de marca con subida directa | [admin-isotipo-marca.md](admin-isotipo-marca.md) | Implementado (2026-12-27); requisitos en [requisitos-isotipo-marca.md](../00-discovery/requisitos-isotipo-marca.md); ADR-0009 |
| Admin — Autocompletado de perfumes desde Fragrantica.es | [admin-autocompletado-fragrantica.md](admin-autocompletado-fragrantica.md) | Implementado (2026-12-27); requisitos en [requisitos-autocompletado-fragrantica.md](../00-discovery/requisitos-autocompletado-fragrantica.md); ADR-0010 |
| Directorio público de marcas (`/marcas`) | [directorio-marcas.md](directorio-marcas.md) | Implementado (2026-12-28); requisitos en [requisitos-directorio-marcas.md](../00-discovery/requisitos-directorio-marcas.md) |
| Persistencia del catálogo y transferencia local → Neon | [persistencia-catalogo-neon.md](persistencia-catalogo-neon.md) | Neon vinculado y catálogo importado (2026-12-28); falta configurar Vercel Production y smoke tests |
| Endpoint consolidado de términos y políticas (`/legal`) | [legal-endpoint.md](legal-endpoint.md) | Implementado (2026-12-28); requisitos en [requisitos-endpoint-legal.md](../00-discovery/requisitos-endpoint-legal.md) |
| Correcciones de home: CTA hero, swipe y CTA Recién llegados | [ui-home-correcciones.md](ui-home-correcciones.md) | Implementado (2026-12-31); requisitos en [requisitos-correcciones-home.md](../00-discovery/requisitos-correcciones-home.md) |

## Trazabilidad de requisitos

| RF | Implementación | Tests principales | Estado |
| --- | --- | --- | --- |
| RF-01 | `src/lib/catalog/queries.ts`, `src/app/catalogo/page.tsx` | `filters.test.ts`, `catalog.integration.test.ts`, `e2e/catalog.spec.ts` | ✅ |
| RF-02 | `parseCatalogFilters`, `listCatalogProducts`, `CatalogFilters` | `filters.test.ts`, `catalog.integration.test.ts`, `e2e/filters.spec.ts` | ✅ |
| RF-03 | `normalizeProductType`, filtro `tipo` | `filters.test.ts`, `catalog.integration.test.ts`, `e2e/filters.spec.ts` | ✅ |
| RF-04 | filtro `familia` por slug | `catalog.integration.test.ts`, `e2e/filters.spec.ts` | ✅ |
| RF-05 | combinación AND y enlace Limpiar | `e2e/filters.spec.ts` | ✅ |
| RF-06 | `immutable_search_text`, índice GIN trigram | `catalog.integration.test.ts`, `e2e/search.spec.ts` | ✅ |
| RF-07 | `src/app/perfumes/[slug]/page.tsx`, `ProductGallery`, `ProductPurchasePanel` | `catalog.integration.test.ts`, `e2e/product.spec.ts` | ✅ |
| RF-08 | `ProductPurchasePanel` (variantes sin stock) | `e2e/product.spec.ts` | ✅ |
| RF-09 | `src/proxy.ts` + `notFound()` | `e2e/product.spec.ts`, `e2e/seo.spec.ts` | ✅ |
| RF-10 | `catalog-states.tsx`, `catalog-error-state.tsx`, `error.tsx` | `catalog-states.test.tsx`, `e2e/catalog.spec.ts` | ✅ |
| RF-11 | `src/lib/cart/storage.ts`, `CartProvider`, `ProductPurchasePanel` | `storage.test.ts`, `e2e/cart.spec.ts` | ✅ |
| RF-12 | `CartDrawer`, `setCartItemQuantity`, validación de stock | `storage.test.ts`, `validate.integration.test.ts`, `e2e/cart.spec.ts` | ✅ |
| RF-13 | `localStorage` solo con `{ variantId, quantity }` | `storage.test.ts`, `e2e/cart.spec.ts` | ✅ |
| RF-14 | `POST /api/cart/validate` + `validateCart` | `validate.integration.test.ts`, `e2e/api.spec.ts`, `e2e/cart.spec.ts` | ✅ |
| RF-15 | `buildCartMessage` + `buildWhatsAppUrl` en servidor | `whatsapp.test.ts`, `validate.integration.test.ts`, `e2e/cart.spec.ts` | ✅ |
| RF-16 | WhatsApp en header/footer y fallback `/contacto` (`WhatsAppLink` con icono accesible) | `e2e/home.spec.ts`, `e2e/cart.spec.ts`, `e2e/design-quality.spec.ts` | ✅ |
| RF-17 | Estado vacío con checkout deshabilitado | `e2e/cart.spec.ts` | ✅ |
| RF-18 | `requireAdminUser`, layout protegido | `access.test.ts`, `e2e/admin.spec.ts` | ✅ |
| RF-19 | Revalidación en cada Server Action | `admin.integration.test.ts`, `e2e/admin.spec.ts` | ✅ |
| RF-20 | `createProduct` + `/admin/productos/nuevo` | `admin.integration.test.ts`, `e2e/admin-crud.spec.ts` | ✅ |
| RF-21 | `updateProduct` + bloqueo optimista | `admin.integration.test.ts`, `e2e/admin-crud.spec.ts` | ✅ |
| RF-22 | `deleteProduct` / `archiveProduct` con confirmación | `admin.integration.test.ts`, `e2e/admin-crud.spec.ts` | ✅ |
| RF-23 | Schemas Zod y errores por campo | `schemas.test.ts`, `admin.integration.test.ts` | ✅ |
| RF-24 | CRUD de marcas | `admin.integration.test.ts`, `e2e/admin-crud.spec.ts` | ✅ |
| RF-25 | CRUD de familias | `admin.integration.test.ts`, `e2e/admin-crud.spec.ts` | ✅ |
| RF-26 | Subida real de imágenes JPG en admin con compresión | `image-upload.test.ts`, `admin.integration.test.ts`, `e2e/admin-crud.spec.ts` | ✅ Implementado 2026-12-27 (Postgres bytea + sharp; ver ADR-0008) |
| RF-27 | Variantes e imágenes: orden y principal | `admin.integration.test.ts`, `e2e/admin-crud.spec.ts` | ✅ (metadatos) |
| RF-28 | Publicar/despublicar/archivar + invalidación | `admin.integration.test.ts`, `e2e/admin-crud.spec.ts`, `e2e/seo.spec.ts` | ✅ |
| RF-29 | CRUD de FAQ en admin + FAQ pública | `admin.integration.test.ts`, `e2e/admin-crud.spec.ts`, `e2e/faq.spec.ts` | ✅ |
| RF-30 | `recordAudit` transaccional | `admin.integration.test.ts` | ✅ |
| RF-31 | `generateMetadata` por ruta y canonical | `e2e/seo.spec.ts` | ✅ |
| RF-32 | `sitemap.ts`, `robots.ts` | `e2e/seo.spec.ts` | ✅ |
| RF-33 | `src/lib/catalog/jsonld.ts`, `JsonLd` | `jsonld.test.ts`, `e2e/seo.spec.ts`, `e2e/faq.spec.ts` | ✅ |
| RF-34 | Páginas legales informativas (`src/lib/legal.ts`, `LegalPage`) | `e2e/legal.spec.ts`, `e2e/home.spec.ts` | ✅ (sin datos fiscales por decisión Q-09/Q-23) |
| RF-35 | FAQ pública desde base | `faq.integration.test.ts`, `e2e/faq.spec.ts` | ✅ |
| RF-36 | Analítica sin cookies (script condicional por env) | `src/lib/env.ts`, revisión + `e2e/api.spec.ts` | ✅ preparado (activar con env en F6/F7) |
| RF-37 | `next/image` + alt + sizes | `ProductImage`, `ProductGallery`, `e2e/product.spec.ts` | ✅ |
| RF-38 | Selección de variante en ficha y carrito | `e2e/product.spec.ts`, `e2e/cart.spec.ts` | ✅ |
| RF-39 | Gestión de administradores | — | ⚪ Futuro (Could) |
| RH-01 a RH-11 | Rediseño de home y experiencia de catálogo (`src/app/page.tsx`, header, sidebar, wishlist, búsqueda, rango de precios, recién llegados, marcas) | `filters.test.ts`, `catalog.integration.test.ts`, `wishlist/storage.test.ts`, `e2e/home-redesign.spec.ts`, `e2e/design-quality.spec.ts`, `e2e/wishlist.spec.ts`, `e2e/filters.spec.ts`, `e2e/search.spec.ts` | ✅ Implementado 2026-12-15 |
| RP-01 a RP-05 | Pulido editorial de FAQ, contacto, legales, login y panel admin | `e2e/design-quality.spec.ts`, `e2e/faq.spec.ts`, `e2e/legal.spec.ts`, `e2e/admin.spec.ts` | ✅ Implementado 2026-12-15 |
| HM-01 a HM-10 | Hero de productos destacados, Bodoni Moda + DM Sans, WhatsApp con icono, logos de marca, footer sin disclaimer, logos SESGO, nav activa animada y despliegue 3D con specs y 9 capas | `catalog.integration.test.ts`, `e2e/home.spec.ts`, `e2e/home-redesign.spec.ts`, `e2e/product.spec.ts`, `e2e/design-quality.spec.ts`, `e2e/cart.spec.ts`, axe y Lighthouse | ✅ Implementado 2026-12-24; HM-08/HM-10 (3D) retirados 2026-12-27 |
| HR-01 a HR-09 | Retiro 3D, buscador solo en header, imágenes cuadradas, fondo parallax vertical de página completa con ventanas topográficas, sidebar compacta, slider de presupuesto, carrito desde home con stepper animado y `aria-live` | `money.test.ts`, `catalog.integration.test.ts`, `e2e/home-redesign.spec.ts`, `e2e/filters.spec.ts`, `e2e/design-quality.spec.ts`, `e2e/api.spec.ts`, axe y Lighthouse | ✅ Implementado 2026-12-27 |
| IM-01 a IM-07 | Isotipo de marca: subida PNG/WebP/JPG ≤ 2 MB, normalización sharp a WebP ≤ 512×512 con alfa, `brands.logo_data`/`logo_mime_type`, `/api/brand-logo/[id]`, preview admin y home con fallback estático | `brand-logo-upload.test.ts`, `admin.integration.test.ts`, `catalog.integration.test.ts`, `e2e/admin-crud.spec.ts`, axe y Lighthouse | ✅ Implementado 2026-12-27 (ADR-0009) |
| AF-01 a AF-07 | Autocompletado de perfumes desde Fragrantica.es: búsqueda Algolia + ficha, notas/familia/género/descripción, mapeo a familias, botón en `EntityForm`, rate limit 15/min y fuente enlazada | `fragrantica.test.ts`, `entity-form.test.tsx`, `e2e/admin-crud.spec.ts` | ✅ Implementado 2026-12-27 (ADR-0010; verificación real en Vercel pendiente Q-31) |
| DM-01 a DM-06 | Directorio `/marcas`: botón de home redirige allí, tarjetas con isotipo (BD o fallback estático), conteo discreto de perfumes publicados (`productCount`), enlaces a `/catalogo?marca=`, canonical/sitemap y estado vacío | `catalog.integration.test.ts`, `e2e/marcas.spec.ts`, `e2e/home-redesign.spec.ts`, `e2e/seo.spec.ts`, axe | ✅ Implementado 2026-12-28 |
| Persistencia de datos | Exportación/importación portable del catálogo local a Neon (`backups/` ignorado), validación Zod, transacción, vínculo `neon init` y carga en la rama `production` | `transfer.test.ts`, `transfer.integration.test.ts`, verificación de conteos en Neon | 🟡 Neon vinculado y catálogo importado; falta Vercel Production/smoke tests |
| LG-01 a LG-05 | Endpoint `/legal` con privacidad, cookies, términos y envíos/devoluciones; índice de anclas, canonical, indexación, sitemap y enlace en footer | `e2e/legal.spec.ts`, `e2e/home.spec.ts`, `e2e/seo.spec.ts`, `e2e/design-quality.spec.ts`, axe | ✅ Implementado 2026-12-28 |
| CH-01 a CH-04 | Hero CTA “Explorar fragancias” → `/catalogo`, swipe táctil/ratón en destacados y botón inferior “Ver catálogo completo” en Recién llegados | `e2e/home.spec.ts`, `e2e/home-redesign.spec.ts`, `e2e/design-quality.spec.ts` | ✅ Implementado 2026-12-31 |

## Seguridad transversal (2026-12-15)

Auditoría y controles verificados en `docs/operaciones/seguridad.md` y
[ADR-0007](../adr/0007-endurecimiento-seguridad.md):

| Control | Implementación / prueba | Estado |
| --- | --- | --- |
| Inyección SQL | Drizzle parametrizado + `catalog.integration.test.ts` con payloads maliciosos | ✅ |
| Rate limit de endpoints | `cart/validate` 30/60 s, `health` 30/60 s, `whatsapp-click` 30/60 s, `catalog/filters` 60/60 s, `/api/auth/*` 20/60 s + reglas Better Auth; `rate-limit.test.ts`, `e2e/security.spec.ts` | ✅ |
| Secretos fuera del frontend | `server-only` en DB/env/auth/sesión; `e2e/security.spec.ts` inspecciona HTML/JS y valores privados | ✅ |
| Tablas y errores no expuestos | Solo endpoints de dominio, errores genéricos, DB modular en `src/db/*` y `src/lib/*/queries.ts` | ✅ |
| Cookies de sesión | `HttpOnly`, `SameSite=Lax`, `Secure` en HTTPS, prefijo propio; test e2e de `document.cookie` | ✅ |
| Otros (XSS, URLs de imagen, headers, body) | JSON-LD escapado, `imageSchema` endurecido, headers COOP/CORP/CSP parcial, límites de body; tests unit/e2e | ✅ |
| CSP completa con nonce / Upstash productivo / Sentry / 2FA | Pendientes F6/F7 o decisión del owner | 🟡 |

## Estado de fases

| Fase | Estado | Notas |
| --- | --- | --- |
| F0–F2 | ✅ Completadas | Descubrimiento, fundaciones, datos/auth |
| F3 | ✅ Completada | CRUD admin, auditoría y tests |
| F4 | ✅ Completada | Catálogo público, filtros, búsqueda, ficha, SEO y 404 |
| F4.1 | ✅ Implementado (2026-12-27) | Subida directa de fotos JPG en el admin, validación real y compresión con sharp; bytes en Postgres (`bytea`) y servido por `/api/media/[id]` (ADR-0008). UploadThing/CDN queda como evolución opcional si se aporta token. Admin suma isotipo de marca en Postgres (`/api/brand-logo/[id]`, ADR-0009) y autocompletado desde Fragrantica.es (ADR-0010) |
| F5 | ✅ Completada | Carrito, validación server-side, WhatsApp, `/api/health` y rate limit multi-entorno |
| F6 | ✅ Funcional | Legales informativos, FAQ pública + JSON-LD, contacto con número demo, pagos (Pago Móvil, Binance y Divisa), headers/HSTS y Umami condicional; restan configuraciones no bloqueantes (Q-15/Q-16/Q-20/Q-22, Umami/Sentry y CSP con nonce) |
| F7 | 🟡 Parcial | Lighthouse CI + presupuesto JS + `pnpm audit` en CI y runbooks de deploy/backups/incidentes/monitoreo; faltan staging, ZAP, UAT, credenciales/dominio (Q-10), CSP con nonce, Sentry, Upstash productivo y release |
