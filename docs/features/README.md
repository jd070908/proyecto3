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
| RF-16 | WhatsApp en header/footer y fallback `/contacto` | `e2e/home.spec.ts`, `e2e/cart.spec.ts` | ✅ |
| RF-17 | Estado vacío con checkout deshabilitado | `e2e/cart.spec.ts` | ✅ |
| RF-18 | `requireAdminUser`, layout protegido | `access.test.ts`, `e2e/admin.spec.ts` | ✅ |
| RF-19 | Revalidación en cada Server Action | `admin.integration.test.ts`, `e2e/admin.spec.ts` | ✅ |
| RF-20 | `createProduct` + `/admin/productos/nuevo` | `admin.integration.test.ts`, `e2e/admin-crud.spec.ts` | ✅ |
| RF-21 | `updateProduct` + bloqueo optimista | `admin.integration.test.ts`, `e2e/admin-crud.spec.ts` | ✅ |
| RF-22 | `deleteProduct` / `archiveProduct` con confirmación | `admin.integration.test.ts`, `e2e/admin-crud.spec.ts` | ✅ |
| RF-23 | Schemas Zod y errores por campo | `schemas.test.ts`, `admin.integration.test.ts` | ✅ |
| RF-24 | CRUD de marcas | `admin.integration.test.ts`, `e2e/admin-crud.spec.ts` | ✅ |
| RF-25 | CRUD de familias | `admin.integration.test.ts`, `e2e/admin-crud.spec.ts` | ✅ |
| RF-26 | Subida real de imágenes | — | ⚪ F4.1 (UploadThing) |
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

## Estado de fases

| Fase | Estado | Notas |
| --- | --- | --- |
| F0–F2 | ✅ Completadas | Descubrimiento, fundaciones, datos/auth |
| F3 | ✅ Completada | CRUD admin, auditoría y tests |
| F4 | ✅ Completada | Catálogo público, filtros, búsqueda, ficha, SEO y 404 |
| F4.1 | ⚪ Pendiente | Subida real de imágenes y configuración de UploadThing/hosts |
| F5 | ✅ Completada | Carrito, validación server-side, WhatsApp, `/api/health` y rate limit multi-entorno |
| F6 | ✅ Funcional | Legales informativos, FAQ pública + JSON-LD, contacto con número demo, pagos (Pago Móvil, Binance y Divisa), headers/HSTS y Umami condicional; restan configuraciones no bloqueantes (Q-15/Q-16/Q-20/Q-22, Umami/Sentry y CSP con nonce) |
| F7 | ⚪ Pendiente | QA, staging, seguridad, dominio (Q-10), release; configurar número/Upstash/Umami reales |
