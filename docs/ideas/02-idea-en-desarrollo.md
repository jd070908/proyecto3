# Idea en desarrollo — bitácora

- **Etapa:** 2 de 3 — mientras se construye
- **Actualizado:** 2026-12-28
- **Fase actual:** Directorio público `/marcas` con isotipos y conteo discreto de perfumes; admin con isotipo de marca en Postgres y autocompletado desde Fragrantica.es; UI/UX rediseñada con Google Stitch y F4.1 operativa con subida JPG/WebP; Nano Banana diferido por instrucción del desarrollador (Q-30); F7 parcial

> Este archivo se actualiza en cada PR. Registra qué se hizo, qué se decidió,
> qué se bloqueó y qué sigue. No reemplaza a los requisitos ni a los ADRs.

---

## Estado por fase

| Fase | Estado | Notas |
| --- | --- | --- |
| F0 Descubrimiento | ✅ Completada | Requisitos aprobados; preguntas bloqueantes respondidas |
| F1 Fundaciones | ✅ Completada | Next.js 16, tokens, layout, env, tests y CI |
| F2 Datos + Auth | ✅ Completada | Esquema, migraciones, seed demo y acceso admin protegido |
| F3 Admin CRUD | ✅ Completada | CRUD de catálogo, taxonomía y FAQ con auditoría |
| F4 Catálogo público | ✅ Completada | Listado, filtros, búsqueda, ficha, SEO, JSON-LD y 404 HTTP |
| F4.1 Uploads reales | ✅ Operativa (2026-12-27) | Fotos JPG de producto e isotipos de marca en Postgres (`bytea`) con `sharp` y rutas `/api/media/[id]` y `/api/brand-logo/[id]`; UploadThing/CDN queda opcional con token |
| F5 Carrito + WhatsApp | ✅ Completada | Carrito persistente, `/api/cart/validate`, WhatsApp y `/api/health`; métodos de pago confirmados en F6 |
| F6 Legal/SEO/FAQ/Analytics | ✅ Funcional | Legales informativos sin datos fiscales, FAQ pública, contacto, pagos, headers/HSTS y Umami condicional; restan configuraciones no bloqueantes (horario, courier, Umami/Sentry, CSP nonce) |
| F7 QA + Release | 🟡 Parcial | Lighthouse CI, presupuesto JS, `pnpm audit` en CI y runbooks operativos; faltan staging, ZAP, UAT, dominio Q-10 y credenciales/release |

## Bitácora

### 2026-12-13 — F0: arranque

**Hecho**

- Repositorio Git inicializado con `main` vacía y rama `docs/00-discovery`.
- Logo recibido en `IMG/` (negro + dorado, serif).
- Plantilla de requerimientos creada.
- Requisitos de SESGO PERFUM v0.1.
- Stack, modelo de datos, ODD, branching, testing y entornos documentados.
- Logs de errores y patrones creados.
- Preguntas abiertas priorizadas.

**Decisiones**

- Monolito modular Next.js, no microservicios.
- Postgres + Drizzle, no Firebase.
- Checkout por WhatsApp con validación server-side de precios.
- Admin en `/admin`, sin enlace público.
- Documentación en tres etapas de idea.

**Cerrado**

- Q-01 a Q-08 respondidas: ODD, Venezuela/USD, variantes, multiusuario futuro,
  placeholders, stack aprobado, FAQ por borrador y diseño del logo.

**Siguiente**

1. Crear `develop` y mergear la documentación.
2. Crear `feat/f1-foundation` y arrancar F1.

---

### 2026-12-13 — F0 cerrada, F1 habilitada

**Respuestas del desarrollador**

| Pregunta | Decisión |
| --- | --- |
| ODD | Outcome-Driven Development |
| Mercado | Venezuela, precios en USD |
| Variantes | Todos los productos con ≥ 1 variante; se soportan varias |
| Admins | Multiusuario futuro; hoy una persona; roles + 2FA opcional |
| Imágenes | Placeholders y luego fotos reales |
| Stack | Aprobado completo |
| FAQ | Borrador de la IA, edición del desarrollador |
| Diseño | Seguir el logo (negro/dorado editorial) |

**Impacto**

- Requisitos v0.2 y modelo de datos con `product_variants`.
- Moneda USD y legales orientados a Venezuela.
- Sin bloqueos para F1/F2; quedan Q-09 a Q-28 para fases posteriores.

**Siguiente**

1. Implementar fundaciones (F1).
2. Configurar CI y tests base.
3. Pasar a F2 con esquema y auth.

---

### 2026-12-13 — F1: fundaciones listas

**Hecho**

- Next.js 16.5.1 + React 19.3.1 + TypeScript + Tailwind 4 sobre `feat/f1-foundation`.
- Sistema de diseño: tokens negro/dorado, Fraunces + Manrope, `Container`,
  `Button`, `Logo`, header y footer editoriales.
- Home, holding de catálogo, FAQ, contacto y cuatro páginas legales estáticas.
- Metadata, Open Graph, `robots.txt`, sitemap, manifest e icono.
- Utilidades probadas: `formatUsd`, `formatSizeMl`, `buildWhatsAppUrl`,
  `buildCartMessage`, normalización de teléfono y validación de entorno con Zod.
- Tests: Vitest + Testing Library (11 tests), Playwright + axe (home y catálogo),
  Prettier, ESLint 9 y workflow de CI con gitleaks.

**Decisiones**

- Fechas de contenido fijas en `siteConfig` (`copyrightYear`, `lastUpdated`)
  para que el build prerenderice sin valores inestables.
- Legales como rutas estáticas (`/legal/privacidad`, `/legal/cookies`,
  `/legal/terminos`, `/legal/envios`) en vez de una ruta dinámica: simplifica
  cacheComponents y el SEO.
- ESLint 9 en lugar de 10 por compatibilidad con `eslint-config-next`.

**Errores corregidos**

- ERR-013: `new Date()` durante prerender.
- ERR-014: ruta dinámica incompatible con `cacheComponents`.
- ERR-015: conflicto de peer dependency de ESLint.
- ERR-016: contraste y nombre accesible del logo detectados por axe.

**Siguiente**

1. Mergear F1 a `develop` previa revisión del PR.
2. F2: esquema Drizzle, migraciones, Better Auth y seed inicial.
3. Cerrar Q-20 (WhatsApp) antes de F5.

---

### 2026-12-13 — F2: datos y autenticación

**Hecho**

- PostgreSQL 16 local (instalado con winget) con rol `sesgo_app` y bases
  `sesgo_perfum_dev` / `sesgo_perfum_test`; extensiones `unaccent` y `pg_trgm`.
- Esquema Drizzle completo: `brands`, `olfactory_families`, `products`,
  `product_variants`, `product_images`, `faqs`, `audit_log` y tablas de Better
  Auth (`user`, `session`, `account`, `verification`).
- Invariantes en la base: precio y stock con `CHECK`, slugs únicos, SKU único,
  un tamaño por producto, una imagen principal por producto, FK `RESTRICT` en
  marca/familia y `CASCADE` en variantes/imágenes.
- Cliente `postgres-js` + Drizzle, validación de entorno de servidor con Zod y
  configuración de Better Auth con email/contraseña, registro público
  deshabilitado y campos `role`/`isActive` no editables desde el cliente.
- Migración `drizzle/0000_stiff_tarantula.sql` aplicada y seed de demo:
  4 marcas, 6 familias, 12 perfumes, 16 variantes, 12 imágenes y 10 FAQ.
- Acceso `/admin` protegido por layout de servidor, login/logout y panel
  placeholder; `noindex` en las rutas de administración.
- Tests: 9 de integración contra Postgres real (constraints, cascadas, roles y
  emails duplicados) y 4 e2e de auth (redirección, error, login/logout, axe).

**Decisiones**

- Better Auth se genera con `pnpm dlx auth@latest generate`; `@better-auth/cli`
  quedó fuera porque está desactualizado.
- `instant = false` en el panel: depende de la sesión en cada request y se
  prefiere una navegación que bloquee antes que un shell vacío.
- El cliente de auth infiere su `baseURL` del navegador y los orígenes
  confiables se declaran en el servidor (`localhost` y `127.0.0.1`).
- Los tests de integración usan una base separada y truncan entre casos; en CI
  pueden compartir la base del job porque es descartable.
- El owner de e2e se crea en `e2e/global-setup.ts`, nunca con el email real.

**Errores corregidos**

- ERR-017: variables opcionales del seed vacías rechazadas por Zod.
- ERR-018: CLI/alias de Better Auth y deriva del esquema generado.
- ERR-019: datos sin cachear en `/admin` bajo `cacheComponents`.
- ERR-020: origen `127.0.0.1` vs `localhost` en el cliente de auth.
- ERR-021: `format:check` fallaba por CRLF en Windows.

**Bloqueos**

- El owner real no se puede sembrar hasta que el desarrollador complete
  `SEED_ADMIN_EMAIL` y `SEED_ADMIN_PASSWORD` en `.env.local`.
- Q-09, Q-10, Q-12 a Q-23, Q-27 y Q-28 siguen abiertas para fases posteriores.

**Siguiente**

1. Mergear F2 a `develop` previa revisión del PR.
2. F3: CRUD de catálogo, marcas, familias y FAQ en `/admin`.
3. Definir método de autenticación de segundo factor para el owner (Q-04).

---

### 2026-12-14 — F3: CRUD del catálogo en el panel

**Hecho**

- Rutas nuevas en `/admin`: `marcas` y `marcas/[id]`, `familias` y
  `familias/[id]`, `faq` y `faq/[id]`, `productos`, `productos/nuevo` y
  `productos/[id]`, con navegación del panel actualizada.
- Lógica de mutación en `src/lib/admin/` (`brands`, `families`, `faqs`,
  `products`, `queries`), separada de las Server Actions delgadas que viven
  junto a cada ruta.
- Productos: alta como borrador con exactamente una variante inicial y una
  imagen placeholder; edición de datos con bloqueo optimista por `version`;
  variantes e imágenes con alta, edición, borrado, reordenamiento y una única
  imagen principal.
- Invariantes de publicación: al menos una imagen y una variante activa con
  `priceCents > 0`; al archivar se conserva `publishedAt`; se puede publicar
  desde borrador o archivo. Borrado definitivo solo con el slug exacto.
- Marca/familia/FAQ con CRUD completo; el borrado exige escribir `ELIMINAR` y
  la base rechaza marcas o familias con productos asociados.
- Toda mutación registra `audit_log` en la misma transacción, con actor,
  acción, entidad y diff antes/después. No se auditan datos sensibles.
- El layout protegido y cada Server Action revalidan sesión y rol con
  `requireAdminUser`; las rutas siguen con `instant = false` y `noindex`.
- Tests: 30 unitarios (validaciones Zod y acceso), 28 de integración contra
  Postgres real (CRUD, auditoría, rollback, constraints, bloqueo optimista,
  invariantes de publicación, cascadas y métricas) y 3 e2e nuevos del panel
  (CRUD de producto, CRUD de FAQ y axe en las páginas de administración).

**Decisiones**

- Los formularios usan un componente único (`EntityForm`) con `useActionState`
  y campos declarativos; no se agregó una librería de formularios.
- La confirmación de borrado se valida en la acción; el borrado de producto
  además la revalida en el servicio contra el slug actual (defensa en
  profundidad).
- Las imágenes de F3 son metadatos (URL/alt/orden/principal); la subida real
  queda para F4, como estaba previsto.
- Los tests de integración y e2e crean su propia taxonomía con nombres únicos:
  en CI no se ejecuta el seed.

**Errores corregidos**

- ERR-022: errores de Postgres envueltos por Drizzle y mensajes de constraint
  sin traducir.
- ERR-023: formularios duplicados durante la transición de rutas en Playwright.

**Verificación**

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`,
  `pnpm test:integration`, `pnpm build` y `pnpm test:e2e` pasan.
- Para el build local se exportó temporalmente un `SEED_ADMIN_PASSWORD` válido
  porque el valor actual de `.env.local` tiene menos de 10 caracteres; no se
  modificó el archivo del desarrollador.

**Bloqueos**

- Sigue pendiente que el desarrollador complete `SEED_ADMIN_EMAIL` y un
  `SEED_ADMIN_PASSWORD` de al menos 10 caracteres, y corra `pnpm db:seed`.
- Q-09, Q-10, Q-12 a Q-23, Q-27 y Q-28 continúan abiertas para fases
  posteriores.

**Siguiente**

1. Mergear F3 a `develop` con `--no-ff` previa revisión del PR.
2. F4: catálogo público con datos reales, filtros e imágenes definitivas.
3. Mantener `/faq` y `/catalogo` con placeholders hasta F4/F6, cuando lean la
   base.

---

### 2026-12-14 — Revisión de arquitectura, plan actualizado y F4 catálogo público

**Hecho**

- Revisión de la arquitectura F1–F3 y actualización de la documentación para
  reflejar la implementación real (Better Auth `user`/`session`/`account`/
  `verification`, carpetas `src/lib/admin` y `src/lib/catalog`, formularios
  propios con `useActionState`, sin Radix ni React Hook Form).
- Plan de fases ajustado: F4 entrega catálogo público con placeholders; la
  subida real de imágenes pasa a **F4.1** (bloqueada por `UPLOADTHING_TOKEN` y
  fotos reales). F5 y F6 quedan bloqueadas por preguntas de negocio.
- Catálogo público en `/catalogo`: 12 productos por página, filtros por marca,
  tipo y familia olfativa (combinación AND y “Limpiar”), búsqueda por nombre o
  marca sin distinguir mayúsculas ni acentos, estados vacío/carga/error y
  filtros/controles accesibles.
- Ficha pública en `/perfumes/[slug]`: galería con `next/image`, marca, familia,
  tipo, género, concentración, notas, descripción, selector de variantes con
  precio y disponibilidad (sin exponer stock exacto), CTA deshabilitado cuando
  no hay stock y JSON-LD `Product` + `Offer` + `BreadcrumbList`.
- Migración `drizzle/0001_search_indexes.sql`: `immutable_unaccent`,
  `immutable_search_text`, índices GIN trigram en productos/marcas e índice de
  orden de publicados.
- Caché: ficha de producto y sitemap con `"use cache"` + `cacheLife("hours")` +
  `cacheTag("catalog")`; las Server Actions admin invalidan con `updateTag`.
  El listado y los filtros se consultan en cada request dentro de `<Suspense>`.
- SEO: metadata/canónica por página, `noindex` en filtros y paginación,
  `sitemap.xml` solo con productos publicados, `robots.txt` bloquea `/admin` y
  `/api`, JSON-LD `Organization` en la home y `Product`/`Offer`/`BreadcrumbList`
  en la ficha.
- `src/proxy.ts` devuelve 404 HTTP real para slugs inexistentes/borrador/
  archivados, porque con Cache Components el `notFound()` en streaming responde
  200.
- Seed: las variables `SEED_ADMIN_*` se validan solo en `pnpm db:seed`; ya no
  tumban el arranque ni el build. El build requiere migraciones aplicadas y CI
  ejecuta `pnpm db:migrate` antes de `pnpm build` en ambos jobs.
- Rate limit: en e2e Playwright arranca el servidor con
  `AUTH_E2E_DISABLE_RATE_LIMIT=1` para evitar el límite por defecto de Better
  Auth (3 login/10 s) con workers en paralelo; producción mantiene el límite.
- Tests nuevos: 17 unitarios/componente, 8 de integración del catálogo y 12
  e2e (catálogo, filtros, búsqueda, ficha, SEO, axe y flujo admin→público).

**Decisiones**

- Ver ADR-0004 (catálogo público, caché, búsqueda y 404) y ADR-0005 (ajustes
  de arquitectura F3–F4).
- Las URLs externas de imagen se renderizan con `next/image unoptimized` hasta
  configurar UploadThing y `remotePatterns` en F4.1.
- Los tests e2e de catálogo crean su propia taxonomía/productos únicos y los
  limpian; no dependen del seed.

**Errores corregidos**

- ERR-024: variables de seed acopladas al env de runtime.
- ERR-025: `notFound()` en streaming devolvía 200 en producción.
- ERR-026: rate limit de Better Auth en producción rompía e2e en paralelo.
- ERR-027: caché global de catálogo/filtros desactualizada con inserciones
  directas de prueba.
- ERR-028: búsqueda `unaccent` no ignoraba apóstrofes/espacios.
- ERR-029: contraste de etiquetas y enlaces en texto en la ficha (axe).

**Verificación**

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (47 tests),
  `pnpm test:integration` (36 tests), `pnpm build` y `pnpm test:e2e` (22 tests
  contra build de producción con 4 workers) pasan.
- Se verificó 404 HTTP real de producto inexistente/borrador/archivado con
  `curl` y Playwright en producción.

**Bloqueos**

- Sigue pendiente que el desarrollador complete `SEED_ADMIN_EMAIL` y un
  `SEED_ADMIN_PASSWORD` de al menos 10 caracteres, y corra `pnpm db:seed`.
- F4.1 requiere `UPLOADTHING_TOKEN` y fotos reales.
- F5 requiere Q-20 (WhatsApp/horario) y Q-21 (métodos de pago).
- F6 requiere Q-09, Q-15, Q-16, Q-22, Q-23 y Q-27.
- Q-10 (dominio) y Q-12/Q-13/Q-14/Q-18/Q-19/Q-28 quedan por confirmar; se aplicó
  la recomendación documentada en `preguntas-abiertas.md`.

**Siguiente**

1. Revisar y mergear F4 a `develop` con `--no-ff`.
2. Definir con el desarrollador las respuestas Q-12/Q-13/Q-14/Q-18/Q-19/Q-28.
3. Si se prioriza F4.1: configurar UploadThing y fotos reales.
4. Si se prioriza F5: cerrar Q-20/Q-21 y construir carrito + validación +
   WhatsApp.

---

### 2026-12-14 — F5: carrito, validación server-side, WhatsApp y API multi-entorno

**Hecho**

- Carrito persistente en `localStorage` con solo `{ variantId, quantity }`
  (nunca precios ni nombres), provider global, contador en el header y drawer
  accesible con `<dialog>` nativo (foco, Escape, backdrop, retorno de foco).
- Ficha de producto: el CTA ahora agrega la variante seleccionada al carrito;
  sin stock queda deshabilitado. La variante elegida es la que viaja al carrito.
- `POST /api/cart/validate`: Zod en el borde, límite de cuerpo 10 KB, JSON
  estricto, rate limit y recálculo de precios/publicación/stock desde la base.
  Devuelve ítems canónicos con imagen, rechazos (`unavailable`,
  `out_of_stock`, `insufficient_stock` sin revelar stock exacto), total,
  `canCheckout` y `whatsappUrl` armado en el servidor con `buildCartMessage`.
- Drawer: cantidades +/- y quitar, estados de carga/error con reintento,
  ítems rechazados con acción para quitar, total, checkout deshabilitado con
  motivo claro, estado vacío con acceso al catálogo y “Vaciar carrito”.
- API y entornos (`docs/operaciones/api.md`, ADR-0006):
  - `GET /api/health` dinámico con chequeo `SELECT 1`, entorno lógico y
    `Cache-Control: no-store`.
  - `getAppEnvironment()` (`APP_ENV` / `VERCEL_ENV` / `NODE_ENV`) y variable
    opcional `APP_ENV`.
  - Rate limit con Upstash REST si `UPSTASH_REDIS_REST_*` está configurado y
    fallback en memoria por instancia; clave con hash SHA-256 de la IP.
  - Contrato uniforme de error (`validation_error`, `rate_limited`,
    `not_found`, `method_not_allowed`, `unsupported_media_type`,
    `payload_too_large`, `server_error`) y headers `no-store`/`nosniff`.
- Riesgos atendidos:
  - Headers de seguridad básicos en `next.config.ts` (`nosniff`,
    `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`,
    `frame-ancestors 'none'`, sin `X-Powered-By`); CSP completa queda F6.
  - Se restauró `<Suspense>` en la ficha de producto (elimina el warning de
    Next por `params` fuera de Suspense y mantiene estado de carga).
  - CI define `NEXT_PUBLIC_WHATSAPP_PHONE` de prueba y Playwright lo inyecta en
    el webServer; documentado que en producción el número real se configura en
    build/runtime.
- Tests: 10 unitarios/componente nuevos (57 total), 6 de integración del
  carrito (42 total) y e2e de carrito/API/headers; axe en ficha y drawer.

**Decisiones**

- Ver ADR-0006 (API pública, entornos y validación de carrito).
- El drop-in del mensaje de WhatsApp se arma en el servidor; el cliente solo
  recibe `whatsappUrl` validado.
- El checkout no menciona métodos de pago ni conversión a bolívares; eso queda
  en Q-21 y en la confirmación por WhatsApp.

**Errores corregidos**

- ERR-030: `react-hooks/set-state-in-effect` en hidratación/validación del
  carrito.
- ERR-031: `label-content-name-mismatch` de axe en el CTA de la ficha.
- ERR-032: doble nodo oculto de PPR/streaming en locators estrictos de e2e.
- ERR-033: ESLint analizaba reportes generados por Playwright.

**Verificación**

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (57),
  `pnpm test:integration` (42), `pnpm build` y `pnpm test:e2e` en producción
  (29 tests) pasan.

**Bloqueos / pendientes**

- El número de WhatsApp real (Q-20) y los métodos de pago (Q-21) siguen sin
  confirmarse; la mecánica funciona con `NEXT_PUBLIC_WHATSAPP_PHONE` y el
  mensaje genérico de pedido. Si falta el número, el checkout se deshabilita y
  deriva a `/contacto`.
- Q-17 (intents) no se implementó.
- Upstash debe configurarse en producción/staging; en local/CI funciona el
  fallback en memoria.
- El desarrollador indicó que ya corrió el comando de seed; verificar en el
  entorno local que el owner real exista antes de cargar datos reales.

**Siguiente**

1. Revisar y mergear F5 a `develop` con `--no-ff`.
2. Definir Q-20/Q-21 para publicar el número y métodos de pago reales.
3. F6: FAQ pública desde DB, legales definitivos, contacto, Umami, CSP completa
   y rate limit con Upstash; o F4.1 si se priorizan imágenes reales.

---

### 2026-12-14 — Número demo, catálogo de `IMG/` y avance F6

**Respuestas del desarrollador**

- **WhatsApp demo:** `04227804040` normalizado como `584227804040` en
  `NEXT_PUBLIC_WHATSAPP_PHONE` (`.env.local`, Playwright y CI).
- **Pagos (Q-21):** se definirán más adelante teniendo en cuenta la tasa USDT;
  no se muestran métodos ni conversiones por ahora.
- **Horario (Q-20):** se verá más adelante; la página de contacto ya no inventa
  “Lunes a sábado”.
- **Demo:** las 5 imágenes de `IMG/` son las fragancias de demostración; se
  investigaron notas, familias, género y concentración en fuentes públicas de
  Afnan, Armaf y Lattafa.

**Hecho**

- Catálogo demo actualizado en `src/db/seed.ts` con 5 fragancias:
  - **9PM Night Out** (Afnan, extrait, unisex, Gourmand): fruta del dragón,
    cognac, lavanda, toffee, gamuza, tonka, pachulí.
  - **Club de Nuit Intense Man** (Armaf, EDP, masculino, Amaderada): manzana,
    piña, bergamota, abedul, rosa, almizcle, pachulí, vainilla; empaque 30 ml.
  - **Khamrah** (Lattafa, EDP, unisex, Gourmand): canela, nuez moscada, dátiles,
    praliné, tuberosa, vainilla, mirra, tonka, maderas.
  - **Odyssey Artisto The Red Edition** (Armaf, EDP, unisex, Oriental):
    bergamota, frutos secos, salvia, coco, canela, tropical, vainilla, tonka,
    ámbar.
  - **Odyssey Mandarin Sky Elixir** (Armaf, EDP, masculino, Fresca): salvia,
    mandarina, naranja, azafrán, caramelo, tonka, tagetes, vetiver, cedro,
    ambroxan.
- Imágenes copiadas/optimizadas a `public/img/products/<marca>/<producto>/`;
  documentación de fuentes y notas en `docs/00-discovery/catalogo-demo.md`.
- **F6 implementado (parte no bloqueada):**
  - `/faq` pública desde la base (`src/lib/faq/`), solo publicadas ordenadas,
    `<details>/<summary>` accesible, estado vacío/error/carga y JSON-LD
    `FAQPage`; lectura en cada request detrás de `<Suspense>` (sin caché
    obsoleta al publicar u ocultar desde el panel).
  - `/contacto` con número demo vía `buildWhatsAppUrl`; horario reemplazado por
    texto de confirmación pendiente.
  - Umami condicional por `NEXT_PUBLIC_UMAMI_WEBSITE_ID`/`SRC` (sin website ID
    no carga script).
  - HSTS solo en producción Vercel; headers básicos ya activos.
- Tests: FAQ unit/integración/e2e/axe, contacto, admin FAQ → público, seed demo.

**Verificación**

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (58),
  `pnpm test:integration` (44), `pnpm build` y `pnpm test:e2e` en producción
  pasan (32 tests).
- `pnpm db:seed` ejecutado: owner ya existía y se insertaron las 5 fragancias
  demo en la base local; los 12 productos demo anteriores se archivaron en la
  base local (en una base nueva el seed crea solo las 5).

**Pendientes**

- Confirmar Q-20 horario y Q-21 métodos/tasa USDT; Q-22 courier; Q-09/Q-23/Q-27
  datos legales/fiscales; Q-15/Q-16/Q-27 SEO local/analítica.
- F4.1 UploadThing; F6 CSP con nonce y Sentry; F7 QA/release.

**Siguiente**

1. Mergear `feat/f6-faq-demo-catalogo` a `develop`.
2. Esperar datos de negocio para legal/FAQ/pagos/horario o continuar F7 con
   Lighthouse/ZAP/backup y staging.

---

### 2026-12-15 — Pagos confirmados y legales publicados sin datos fiscales

**Respuestas del desarrollador**

- **Pagos (Q-21):** Pago Móvil, Binance y Divisa (de momento).
- **Datos legales/fiscales (Q-09/Q-23/Q-27):** no hacen falta; no se bloquea F6
  por razón social, RIF, dirección ni jurisdicción fiscal.

**Hecho**

- **Pagos:**
  - Constante compartida `src/lib/payments.ts` con
    `Pago Móvil, Binance y Divisa`.
  - `/contacto` agrega bloque **Pagos** con los métodos y aclaración de que
    datos/tasa se confirman por WhatsApp.
  - El carrito muestra una nota de pagos junto al checkout.
  - La FAQ del seed actualiza “¿Qué métodos de pago aceptan?” (y en la base
    local se actualiza la respuesta existente).
  - No se publican cuentas, credenciales ni tasa fija.
- **Legales:**
  - `src/lib/legal.ts` y `LegalPage` publican contenido informativo real para
    privacidad, cookies, términos y envíos/devoluciones; se elimina el aviso
    “Documento en preparación”.
  - Privacidad/cookies reflejan el sitio actual: sin cuentas de clientes,
    carrito en `localStorage`, compras por WhatsApp, Umami sin cookies y
    cookies técnicas solo para el panel admin.
  - Términos incluye métodos de pago, disponibilidad sujeta a confirmación y
    envíos/cambios coordinados por WhatsApp; no incluye RIF ni razón social.
  - Envíos/devoluciones evita inventar courier, costos o plazos: se confirman
    por WhatsApp.
- **Tests:** nuevo `e2e/legal.spec.ts` (contenido, pagos, enlaces y axe); se
  amplían `e2e/faq.spec.ts` (pagos en contacto) y `e2e/cart.spec.ts` (nota de
  pagos en carrito).
- **Documentación:** preguntas abiertas (Q-09/Q-21/Q-23/Q-27 respondidas),
  requisitos, features, AGENTS, README y esta bitácora.

**Verificación**

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (58),
  `pnpm test:integration` (44), `pnpm build` y `pnpm test:e2e` en producción
  (34) pasan.

**Pendientes**

- Horario (Q-20), courier/costos/retiro (Q-22), tienda física (Q-15), analítica
  sin banner (Q-16), intents (Q-17) y dominio (Q-10).
- F4.1 UploadThing; configuración real de Umami/Sentry; CSP con nonce; F7
  (Lighthouse, ZAP, staging y release).
- Revisión legal profesional recomendada antes de escalar (no bloqueante para
  el desarrollador).

**Siguiente**

1. Mergear `feat/f6-pagos-legales` a `develop`.
2. Continuar con F4.1 (si hay token/fotos) o iniciar F7 con lo que no dependa
   del dominio ni de credenciales externas.

---

### 2026-12-15 — Tono neutro en la interfaz y la FAQ

**Pedido del desarrollador**

- La aplicación se sentía argentina (voseo y modismos rioplatenses); pasar a un
  tono más neutral.

**Hecho**

- Se reemplazó el voseo por español neutro con tratamiento de tú en todas las
  cadenas visibles del sitio público y del panel: “Explora”, “Elige”, “Agrega”,
  “Escríbenos”, “Cuéntanos”, “Prueba”, “Revisa”, “Vuelve”, “Tienes”, “Puedes”,
  “Quieres”, “Sabes”, “Buscas”, “Usas”, “Necesitas”, “Escribe ELIMINAR”, etc.
- Se quitaron modismos: “sin vueltas” → “sin complicaciones”, “acá” → “aquí”,
  “se parece más a vos” → “se parece más a ti”, “pedile al owner” → “pídele al
  administrador principal”.
- Se actualizaron los mensajes de error de API, validaciones del panel, prompts
  de eliminación, metadatos, legales, estados vacío/error y la FAQ del seed.
- Se actualizó la respuesta de las 5 preguntas modificadas directamente en la
  base local y se ejecutó `pnpm db:seed` (idempotente).
- Se agregó la regla de tono neutro en `AGENTS.md` y en
  `docs/logs/patrones-diseno.md` para evitar regresiones.

**Verificación**

- Búsqueda en `src/` y `e2e/` sin restos de voseo ni modismos listados.
- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (58),
  `pnpm test:integration` (44), `pnpm build` y `pnpm test:e2e` en producción
  (34) pasan.

**Pendientes**

- Los mismos pendientes de F6/F7 (horario Q-20, courier Q-22, Umami/Sentry,
  CSP con nonce, F4.1 y release).

---

### 2026-12-15 — Auditoría de seguridad y endurecimiento

**Pedido del desarrollador**

- Revisar inyecciones SQL, rate limits en endpoints, claves hardcodeadas en el
  frontend, exposición de tablas y cookies, acceso modular a la base de datos y
  otras vulnerabilidades comunes.

**Hallazgos y correcciones**

- **SQL injection:** auditoría de todas las consultas; Drizzle parametrizado,
  `LIKE` con `ESCAPE` y sin `sql.raw`; se agregaron tests de integración con
  payloads de inyección/borrado/`UNION`/`pg_sleep`.
- **Rate limits:** `/api/health` no tenía límite; `/api/auth/*` dependía solo
  de memoria por instancia de Better Auth. Se centralizaron reglas
  (`rate-limit-rules.ts`), se agregó wrapper de auth con Upstash/memoria, health
  30/60 s, auth 20/60 s y reglas Better Auth (login 5/60 s, cambios sensibles
  3/60 s). El bypass e2e solo aplica con `APP_ENV=test`.
- **Memoria del limitador:** tope de 10.000 claves y purga de vencidas; TTL real
  en Upstash.
- **IP de rate limit:** prioridad a headers de plataforma
  (`x-vercel-forwarded-for`, `x-real-ip`, `x-forwarded-for`) con validación de
  formato.
- **Secretos y frontend:** `src/db/client.ts`, `env.server.ts`, `auth.ts` y
  `session.ts` ahora son `server-only`; `auth.ts` usa `serverEnv` validado,
  `trustedOrigins` sin localhost en producción y `secret` sin fallback crudo.
- **Cookies:** atributos explícitos `HttpOnly`, `SameSite=Lax`, `Secure` bajo
  HTTPS, `Path=/` y prefijo `sesgo-perfum`; test e2e verifica que
  `document.cookie` no lee la sesión.
- **Entorno:** en producción/staging `BETTER_AUTH_URL` y
  `NEXT_PUBLIC_SITE_URL` deben ser HTTPS y no localhost (validación Zod).
- **URLs de imagen:** se rechazan `//host`, `http://`, credenciales embebidas,
  barras invertidas y caracteres de control.
- **Body de carrito:** media type JSON exacto, chequeo de `Content-Length` y
  bytes UTF-8 reales (10 KB).
- **Headers:** se suman COOP, CORP, `X-DNS-Prefetch-Control`,
  `X-Permitted-Cross-Domain-Policies`, `payment`/`usb` en Permissions-Policy y
  directivas CSP `base-uri`, `form-action`, `object-src` (sin romper Next).
- **Acceso a datos modular:** `src/db/health.ts` y `isPublishedProductSlug` en
  `queries.ts`; health y proxy ya no ejecutan SQL directo.
- **Sin tablas expuestas:** solo endpoints de dominio; respuestas de error
  genéricas; health expone únicamente service/environment/database/timestamp.
- **Dependencias:** `pnpm audit --prod --audit-level=high` sin vulnerabilidades
  conocidas al 2026-12-15.
- **Tests nuevos:** `e2e/security.spec.ts` (secretos en HTML/JS, cookie
  HttpOnly, 404 sin reflejo de slug, rate limit 429 en health y cart),
  ampliaciones en `rate-limit.test.ts`, `schemas.test.ts` y
  `catalog.integration.test.ts`.

**Verificación**

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (60),
  `pnpm test:integration` (45), `pnpm build`, `CI=1 pnpm test:e2e` (40) y
  `pnpm audit --prod --audit-level=high` pasan.

**Pendientes y riesgos residuales**

- CSP completa con nonce y Sentry (F6/F7); `Upstash` real en producción/staging
  (el fallback en memoria limita por instancia); 2FA del owner; revisión
  periódica de dependencias.
- Detalle completo en `docs/operaciones/seguridad.md` y
  `docs/adr/0007-endurecimiento-seguridad.md`.

---

### 2026-12-15 — F7 parcial: Lighthouse CI, auditoría en CI y runbooks

**Hecho**

- **Lighthouse CI:**
  - Nuevo `.lighthouserc.json` con URLs home, catálogo, ficha demo y FAQ; LHCI
    móvil 4G simulado, 1 corrida, reportes en `.lighthouseci/` (ignorado).
  - Nuevo script `pnpm test:lighthouse` (`lhci autorun` +
    `scripts/check-lighthouse-budgets.mjs` para presupuesto de JS inicial
    < 180 KB).
  - Presupuestos: performance ≥ 0.85, accesibilidad ≥ 0.95, best-practices
    ≥ 0.9, SEO ≥ 0.9, LCP ≤ 3000 ms (objetivo 2.5 s con margen de simulación),
    CLS ≤ 0.1, TBT ≤ 500 ms (objetivo 300 ms con margen).
  - Nuevo job `lighthouse` en `.github/workflows/ci.yml` con Postgres, seed,
    build, Chromium headless de Playwright y artefacto `.lighthouseci/`.
- **CI de seguridad:** `pnpm audit --prod --audit-level=high` agregado al job
  `quality`.
- **Runbooks F7:**
  - `docs/operaciones/deploy.md` (precondiciones, migraciones, deploy, smoke
    tests, rollback y checklist).
  - `docs/operaciones/backups.md` (PITR Neon, backup lógico semanal cifrado,
    restauración trimestral, RPO/RTO).
  - `docs/operaciones/incidentes.md` (severidades, contención, postmortem).
  - `docs/operaciones/monitoreo.md` (uptime, health, Sentry/Umami/Upstash,
    alertas, retención).
  - `docs/operaciones/seguridad.md`: procedimiento ZAP baseline para staging.
  - `docs/operaciones/README.md` y `runbook-secretos.md` actualizados.
- **Documentación:** `docs/features/f7-qa-release.md`, testing (presupuestos y
  pipeline), features, requisitos, AGENTS y README.

**Verificación**

- `pnpm test:lighthouse` local con Chromium headless de Playwright: 4 URLs OK;
  JS 167.0 / 169.4 / 170.5 / 167.1 KB; performance 97 / 91 / 99 / 100; LCP
  0.9–1.4 s; CLS 0; TBT 28–367 ms.
- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (60),
  `pnpm test:integration` (45), `pnpm build`, `CI=1 pnpm test:e2e` (40) y
  `pnpm audit --prod --audit-level=high` pasan.

**Pendientes**

- Dominio/DNS (Q-10) y credenciales de Vercel/Neon/Upstash/Sentry/Umami para
  staging y producción.
- ZAP baseline y UAT manual en staging; backup/restore real.
- CSP completa con nonce y Sentry (F6/F7).
- F4.1 UploadThing si se prioriza antes del release.
- Merge a `main` y tag `v1.0.0` solo con UAT aprobado.

- **Dependabot:** `.github/dependabot.yml` semanal para npm (grupos
  producción/desarrollo minor-patch) y GitHub Actions; CI ejecuta
  `pnpm audit --prod --audit-level=high`.
- **Wiki sincronizada:** `operaciones.md`, `troubleshooting.md`,
  `arquitectura.md`, `legal-seo.md` y README de la wiki actualizados con F6,
  seguridad, F7 parcial, runbooks, tests y número demo.

- **Planificación funcional (2026-12-15):**
  - Nuevo `docs/00-discovery/plan-funcional.md` con estado actual, plan de
    F4.1 (UploadThing, validaciones, re-encode, UI admin), Q-17 intents de
    compra sin datos personales, RF-39/Q-04 administradores y 2FA, Q-12
    filtros, paginación/búsqueda admin, Q-20/Q-22/Q-15, observabilidad/CSP y
    pasada de UI/UX.
  - Nuevo `docs/metodologia/ui-design-tools.md`: flujo para usar **Nano Banana
    3** (assets) y **Google Stitch** (prototipado) al iniciar UI; restricciones
    de marca, accesibilidad, assets y privacidad.
  - Nueva Q-29 (acceso/export de Google Stitch y modelo exacto de Nano Banana
    3) en `preguntas-abiertas.md`.
  - `AGENTS.md`, features, README y mapa de docs actualizados. No se modificó
    código de aplicación ni se inició la pasada de UI.

- **Q-17 implementado (2026-12-15):** tabla `order_intents` + migración 0002,
  `recordOrderIntent` con retención 90 días, registro `cart_validated` en
  `/api/cart/validate` y `POST /api/intents/whatsapp-click` con rate limit
  30/60 s; el drawer registra el clic sin bloquear el checkout. Política de
  privacidad actualizada.
- **Q-12 implementado (2026-12-15):** filtros de género (`genero`) y
  disponibilidad (`disponible=1`) en lógica, SQL (`EXISTS` sobre variantes
  activas con precio > 0 y stock > 0), UI de filtros y tests unit/integración/e2e.
  Se llegó al frontend para controles funcionales manteniendo el sistema de
  diseño existente; la pasada visual con Nano Banana 3 + Google Stitch queda
  pendiente de coordinar acceso/export y modelo (Q-29).
- **Tests nuevos:** `src/lib/intents/schema.test.ts`,
  `src/lib/intents/intents.integration.test.ts`, ampliaciones en
  `filters.test.ts`, `catalog.integration.test.ts`, `e2e/filters.spec.ts`,
  `e2e/api.spec.ts` y `e2e/legal.spec.ts`.

**Verificación**

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (62),
  `pnpm test:integration` (49), `pnpm build`, `CI=1 pnpm test:e2e` (42) y
  `pnpm test:lighthouse` (4 URLs: JS 167.2 / 169.8 / 170.7 / 167.2 KB) pasan.

**Pendientes**

- Q-29: coordinar acceso/export de Google Stitch y modelo exacto de Nano
  Banana 3 para la pasada visual de UI; los controles de filtros funcionales
  usan el diseño existente.
- Panel admin de métricas de intents (opcional), RF-39/Q-04, F4.1, Q-20/Q-22,
  F7 staging/ZAP/UAT/release.

---

### 2026-12-15 — Pasada visual editorial inicial con Google Stitch

**Hecho**

- **Google Stitch (MCP remoto):** con `STITCH_API_KEY` se creó el proyecto
  privado `SESGO-PERFUM-Editorial-UI-Pass`
  (`projects/13321430817810094161`,
  `https://stitch.withgoogle.com/projects/13321430817810094161`), design system
  `assets/f78227f66b994466b9ca7b5de4006018` y 3 pantallas desktop de referencia
  (home, catálogo y ficha de Khamrah). Los IDs de pantalla y el detalle quedaron
  en `docs/metodologia/ui-design-tools.md`. Stitch se usó como referencia; no se
  pegó su HTML.
- **Home (`src/app/page.tsx`):** placa del logo con doble marco y escuadras
  doradas; paneles “Dos caminos” con borde, línea superior animada en
  hover/focus, borde dorado y foco visible; lista de familias con regla
  inferior y estados de foco.
- **Catálogo (`src/app/catalogo/page.tsx`,
  `src/components/catalog/product-card.tsx`):** regla superior de sección antes
  de filtros/resultados y estados de foco en tarjetas (borde, título e imagen).
- **Ficha (`src/app/perfumes/[slug]/page.tsx`,
  `src/components/catalog/product-purchase-panel.tsx`):** metadatos en grilla
  editorial con etiquetas superiores y bordes; notas en filas compactas con
  separadores; variantes en tarjetas con tamaño en serif, precio y
  disponibilidad, conservando `selected-price`, `selected-availability` y
  `product-cta` para e2e/axe.
- **Sin cambios:** copy de negocio, precios, stock, carrito, intents,
  endpoints, esquema, dependencias ni JavaScript cliente nuevo.
- **Nano Banana 3:** MCP local `@nanobanana/mcp` configurado con
  `NANOBANANA_MODEL=gemini-nano-banana-3`; el GET del modelo responde 200, pero
  la generación de un asset de prueba devolvió HTTP 429 por cuota free tier 0
  (modelo solo paid tier). No se agregaron imágenes generadas ni se sustituyó
  el modelo; se registró ERR-037 y Q-30.

**Decisiones**

- Mantener la dirección editorial existente y aplicar solo refinamientos de
  Stitch compatibles con los tokens, la accesibilidad y el presupuesto JS.
- No agregar assets generados con IA hasta que el desarrollador habilite
  facturación (Q-30); no usar imágenes generadas para simular productos reales.
- Mantener el checkout por carrito existente en la ficha; no se agregó un botón
  directo de WhatsApp ni lógica nueva de pedido.

**Errores y bloqueos**

- ERR-037: Nano Banana 3 devuelve 429 en free tier; requiere paid tier.
- ERR-038: `opencode mcp list` mostraba “connected” con variables dummy; no
  prueba autenticación real de las tools. Las claves de usuario requieren
  reiniciar el proceso de OpenCode para heredarse en los MCP.
- Q-30: habilitar facturación de Gemini API para generar assets de apoyo.

**Verificación**

- `pnpm format`, `pnpm format:check`, `pnpm lint`, `pnpm typecheck`,
  `pnpm test` (62), `pnpm test:integration` (49), `pnpm build`,
  `CI=1 pnpm test:e2e` (42), `CI=1 pnpm test:a11y` (8),
  `pnpm test:lighthouse` (4 URLs; JS 167.2 / 169.8 / 170.7 / 167.2 KB) y
  `pnpm audit --prod --audit-level=high` pasan.
- Capturas locales revisadas en desktop 1440 px y móvil 390 px para home,
  catálogo y ficha.

**Pendientes**

- Q-30: facturación Gemini API para assets con Nano Banana 3; decidir si se
  generan texturas/fondos de apoyo o si se deja la UI sin imágenes generadas.
- Próxima iteración visual: revisar FAQ, contacto, legales y panel admin;
  evaluar navegación activa y hoja de filtros móvil con el desarrollador.
- Panel admin de métricas de intents (opcional), RF-39/Q-04, F4.1, Q-20/Q-22,
  F7 staging/ZAP/UAT/release.

---

### 2026-12-15 — Rediseño de home, búsqueda, categorías, precios y wishlist

**Hecho**

- **Requisitos nuevos:** `docs/00-discovery/requisitos-home-rediseno.md`
  (`RH-01` a `RH-11`) con resultado observable, criterios de diseño/calidad y
  matriz de pruebas; `docs/features/ui-home-rediseno.md` como evidencia ODD.
- **Referencia e inspiración:** se analizó
  <https://elisiroficial.com/home> en desktop y móvil sin copiar código, HTML,
  assets, textos ni paleta; se tomaron ideas de jerarquía y se diferenciaron en
  `docs/metodologia/ui-design-tools.md`.
- **Google Stitch:** proyecto privado `SESGO-PERFUM-Home-Redesign`
  (`projects/12959137756807729709`) con 3 pantallas: home desktop, home móvil y
  catálogo con filtros abiertos; design system
  `assets/c765c077506f41c19ee1608a5c6eca82`. Rúbrica de calidad y decisión
  documentadas; no fue necesario remodelar pantallas completas.
- **Header (`SiteHeader`, `HeaderSearch`):** logo centrado con tamaño aumentado,
  trigger de categorías con 3 rayas horizontales, nav desktop, botones de
  búsqueda/wishlist/carrito en la esquina derecha y WhatsApp en pantallas
  grandes; `CartButton` ahora es icono compacto con contador accesible.
- **Hero creativo:** `HeroTopography` con contornos dorados generados por SVG
  propio (animación lenta de 16 s), degradado negro→marfil, `HeroShowcase` con
  fotos reales de productos en marcos asimétricos, sellos “100% originales” y
  “Envíos a todo el país”, más metadata de home actualizada.
- **Buscador:** formulario inline en banda marfil debajo del hero (`q` →
  `/catalogo`), y diálogo accesible en header con botón independiente junto a
  wishlist/carrito.
- **Sidebar de categorías/filtros (`CategorySidebar`):** `<dialog>` nativo oculto
  por defecto con apertura desde las 3 rayas, cierre con X/Escape/backdrop,
  devolución de foco, todos los filtros existentes y rango de precios USD
  (`precioMin`/`precioMax`, decimales, inclusivo, rangos invertidos normalizados).
  Opciones de marca/familia dinámicas vía `GET /api/catalog/filters` (rate limit
  60/60 s); catálogo sin sidebar permanente y grilla de 4 columnas en pantallas
  anchas.
- **Wishlist local:** `src/lib/wishlist/storage.ts` + tests, provider, botón en
  header con contador, drawer accesible, toggle en `ProductCard` y ficha;
  `localStorage` `sesgo-perfum:wishlist:v1` con snapshot mínimo sin datos
  personales; privacidad/cookies actualizadas.
- **Home:** secciones “Recién llegados” (4 publicados más recientes por
  `publishedAt` DESC, cache `catalog`) y “Explora por marca” con conteo de
  fragancias disponibles por marca y botón “Explorar todas las marcas” con
  resumen de marcas/fragancias. Consultas cacheadas con `cacheTag("catalog")`.
- **Tests/pipeline:** nuevos `e2e/design-quality.spec.ts` (`pnpm test:design`),
  `e2e/home-redesign.spec.ts`, `e2e/wishlist.spec.ts`,
  `e2e/helpers/catalog-ui.ts`; actualizados filtros/búsqueda/home; nuevos unit
  de precio/wishlist e integración de rango de precios, recientes y conteo por
  marca; matriz y pipeline documentados en `testing.md`.

**Decisiones**

- Wishlist 100 % local sin cuentas ni backend, coherente con el alcance negativo
  del proyecto; no se guardan datos personales.
- Las opciones de marca/familia de la sidebar se cargan dinámicamente al abrir
  (API con rate limit) en lugar de quedar cacheadas en el layout, para reflejar
  altas/cambios del admin y fixtures de tests.
- Recién llegados y marcas usan consultas cacheadas con etiqueta `catalog`; las
  mutaciones admin ya invalidan esa etiqueta.
- Se separó `src/lib/navigation.ts` de `siteConfig` para evitar que un
  componente cliente importara Zod/env y disparara el presupuesto de JS.

**Errores corregidos**

- ERR-039: importar `siteConfig` desde un componente cliente arrastró Zod al
  bundle y subió el JS de 167–170 KB a 205–211 KB; se separó la navegación a
  `src/lib/navigation.ts` y el JS quedó en 173.6–179.2 KB.
- ERR-040: opciones de filtros cacheadas en `layout` no incluían marcas/familias
  creadas directo en DB por tests; se reemplazó por `GET /api/catalog/filters`
  dinámico al abrir la sidebar.

**Verificación**

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (66),
  `pnpm test:integration` (51), `pnpm build`, `CI=1 pnpm test:e2e` (56),
  `CI=1 pnpm test:a11y` (9), `pnpm test:design` (6),
  `pnpm test:lighthouse` (4 URLs; JS 173.6 / 179.2 / 177.5 / 173.6 KB;
  performance 100/99/100/100; LCP 0.93–2.24 s; CLS 0; accesibilidad 100) y
  `pnpm audit --prod --audit-level=high` pasan.
- Capturas locales revisadas en desktop 1440 px y móvil 390 px; se reforzó la
  topografía dorada y se pasó la grilla móvil de recién llegados a 2 columnas.

**Pendientes**

- Q-30: habilitar facturación de Gemini API para generar assets con Nano Banana 3
  (texturas/fondos/OG de apoyo) y optimizarlos a WebP/AVIF.
- Revisar FAQ, contacto, legales y panel admin en una próxima pasada visual;
  UAT visual en dispositivo móvil real.
- JS de `/catalogo` en 179.2 KB: vigilar el presupuesto de 180 KB o dividir
  componentes cliente nuevos con carga diferida.
- Panel admin de métricas de intents (opcional), RF-39/Q-04, F4.1, Q-20/Q-22,
  F7 staging/ZAP/UAT/release.

---

### 2026-12-15 — Pulido editorial de FAQ, contacto, legales y panel admin

**Hecho**

- **Requisitos nuevos:** `docs/00-discovery/requisitos-paginas-interiores.md`
  (`RP-01` a `RP-05`) y feature `docs/features/ui-pages-polish.md`.
- **Google Stitch:** proyecto `SESGO-PERFUM-Pages-Polish`
  (`projects/17678089877499417452`, design system
  `assets/8c4c81ae8ed24a5ca6261a4a2227c6b4`) con 4 pantallas de referencia:
  FAQ, contacto, legal y panel admin. **Nano Banana no se utilizó** por
  instrucción explícita del desarrollador; Q-30 queda diferida.
- **FAQ (`src/app/faq/page.tsx`):** layout 4/7 columnas en desktop, intro con
  topografía sutil y bloque “¿Otra duda?”, acordeón con borde/fondo dorado en
  abierto, signo + con rotación y transición; se mantienen `<details>`,
  JSON-LD `FAQPage`, estados vacío/carga y CTA de WhatsApp.
- **Contacto (`src/app/contacto/page.tsx`):** composición asimétrica 7/4,
  titular grande, CTA principal, filete/microcopy y bloques Cobertura/Horario/
  Pagos con topografía de fondo; sin inventar datos.
- **Legales (`src/components/legal/legal-page.tsx`):** columna lateral con
  título, intro, fecha y caja de dudas; secciones numeradas con títulos serif y
  párrafos legibles; topografía sutil de fondo; contenido legal intacto.
- **Admin (`src/app/admin/login/page.tsx`,
  `src/app/admin/(protected)/layout.tsx`, `admin-nav.tsx`, `page.tsx`):**
  login con topografía/filete dorado; header compacto con badge “Panel” y nav
  activo subrayado; dashboard con tira de métricas serif, módulos con acento
  dorado y nota de auditoría actualizada (se eliminó la referencia obsoleta a
  F3/F4).
- **Tests de diseño:** `e2e/design-quality.spec.ts` ampliado con identidad,
  responsive 390 px y ausencia de sombras pesadas en FAQ/contacto/legal/login,
  y verificación de radios/sombras/módulos del dashboard admin.

**Decisiones**

- Mantener los textos y datos reales de la base/legal existentes; los ejemplos
  de copy generados por Stitch no se copiaron (no se inventaron envíos gratis,
  datos fiscales, horarios ni respuestas legales).
- No usar Nano Banana por instrucción del desarrollador; topografía y
  decoración siguen siendo SVG/CSS propios y las fotos son las reales del
  catálogo.

**Verificación**

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (66),
  `pnpm test:integration` (51), `pnpm build`, `CI=1 pnpm test:e2e` (58),
  `CI=1 pnpm test:a11y` (9), `pnpm test:design` (8),
  `pnpm test:lighthouse` (4 URLs; JS 173.6 / 179.2 / 177.5 / 173.6 KB) y
  `pnpm audit --prod --audit-level=high` pasan.
- Capturas locales revisadas para FAQ, contacto y legal en desktop 1440 px;
  responsive validado en 390 px por `test:design`.

**Pendientes**

- UAT visual final con el desarrollador en dispositivo móvil real.
- Q-30/Nano Banana diferido por instrucción; si se retoma, requiere facturación
  paid tier.
- Resto del plan: RF-39/Q-04, F4.1, Q-20/Q-22, panel admin de métricas de
  intents (opcional), staging/ZAP/UAT/release.

---

### 2026-12-24 — Hero de productos, tipografía, marcas y despliegue 3D

**Hecho**

- **Requisitos nuevos:** `docs/00-discovery/requisitos-hero-3d-marca.md`
  (`HM-01` a `HM-09`) y feature `docs/features/ui-hero-3d-brand.md`.
- **Google Stitch:** proyecto `SESGO-PERFUM-Hero-V3`
  (`projects/5373669839693998369`, design system
  `assets/69ddec59e1d44be4a8d357077e90f736`) con pantallas de home y ficha de
  producto. **Nano Banana no se utilizó** por instrucción explícita del
  desarrollador; Q-30 queda diferida.
- **Hero:** se eliminó el titular “El aroma es el mensaje” y
  `hero-showcase.tsx`; `HeroProductStage` muestra productos destacados
  publicados (con fallback a recientes) en carrusel con fondos que hacen
  crossfade, topografía dorada, sellos, controles accesibles, pausa
  hover/focus y rotación automática solo sin `prefers-reduced-motion`. Se añadió
  `listFeaturedCatalogProducts`/`getCachedFeaturedCatalogProducts` y su test de
  integración.
- **Tipografía:** reemplazo global de Fraunces + Manrope por **Bodoni Moda** +
  **DM Sans** en `src/app/layout.tsx` y `globals.css`.
- **WhatsApp:** nuevo `WhatsAppIcon` y `WhatsAppLink` (icono con nombre
  accesible y `title`, sin texto visible) aplicado en header, footer, home,
  FAQ, contacto, legales y drawer del carrito.
- **Marcas:** logos oficiales de Afnan, Armaf y Lattafa normalizados a WebP
  transparente dorado en `public/img/brands/` y mapeados en
  `src/lib/catalog/brand-logos.ts`; “Explora por marca” los muestra con
  fallback textual.
- **Footer y OG:** eliminado el disclaimer “Las imágenes de referencia se
  reemplazan por fotografías reales del producto.”; metadata/OG actualizados a
  “100% originales · Envíos a todo el país”.
- **Logos SESGO:** header centrado, footer y marca en la escena 3D de la ficha.
- **Navegación:** `SiteNav` cliente con `aria-current="page"` y barra dorada
  animada para Catálogo/Árabes/Diseñador/FAQ/Contacto.
- **Ficha:** `PerfumeUnfold` (Server Component) añade “Despliegue de la
  fragancia” con frasco 3D solo CSS (giro hover/focus, flotación, modelo
  ilustrativo), especificaciones reales del producto y CTA de WhatsApp con
  icono.
- **Presupuesto JS:** `CategorySidebarMount` carga el panel de filtros con
  import dinámico solo al abrirse; Umami pasó de `next/script` a `<script
  defer>` nativo; CI ejecuta `pnpm db:seed` antes del build/e2e para que la home
  cacheada tenga datos.

**Errores corregidos**

- ERR-041: test de nav activa medía `transform` mientras Tailwind 4 usa
  `scale`; se asertan clases `scale-x-100`/`transition-transform`.
- ERR-042: strict mode en `product.spec.ts` por textos duplicados entre resumen
  y despliegue; se acotaron las aserciones al resumen.
- ERR-043: islas ocultas y `next/script` inflaron el JS sobre 180 KB; se cargó
  la sidebar al abrirse y se usó script nativo diferido para Umami.

**Verificación**

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (66),
  `pnpm test:integration` (52), `pnpm build`, `CI=1 pnpm test:e2e` (61),
  `CI=1 pnpm test:a11y` (9), `pnpm test:design` (11),
  `pnpm test:lighthouse` (4 URLs; JS 175.9 / 179.1 / 177.4 / 173.6 KB;
  performance 97/98/100/100; LCP 2.63/2.43/1.58/0.91 s; CLS 0; accesibilidad
  100 en las 4) y `pnpm audit --prod --audit-level=high` pasan.
- Capturas locales revisadas en desktop 1440 px y móvil 390 px para home y
  ficha; logos cargados y despliegue 3D visible.

**Pendientes**

- Q-30/Nano Banana diferido por instrucción; si se retoma, requiere facturación
  paid tier.
- JS de `/catalogo` en 179.1 KB: vigilar el presupuesto o dividir nuevas islas
  cliente; LCP de home 2.63 s en simulación móvil local.
- UAT visual en dispositivo móvil real y resto del plan: RF-39/Q-04, F4.1,
  Q-20/Q-22, Q-15/Q-16, Q-10, staging/ZAP/release.

---

### 2026-12-27 — Modelo 3D del perfume por capas

**Hecho**

- **Requisito:** se añadió `HM-10` en
  `docs/00-discovery/requisitos-hero-3d-marca.md`: frasco 3D por capas
  superpuestas (entre 4 y 9) para generar sombreado.
- **Implementación:** `PerfumeUnfold` pasó de tres caras planas a **9 capas**
  `span.bottle-layer` apiladas con `translateZ` escalonado; cada capa recibe
  variables CSS propias para degradado, borde y sombra interior, generando el
  sombreado acumulativo y el grosor visible en el borde al girar. La etiqueta y
  el brillo quedan en `.bottle-front-detail`; cuello y tapa llevan bandas
  repetidas que refuerzan el efecto por capas.
- **Estilos:** `src/app/globals.css` reemplaza `.bottle-face`/`.bottle-front`/
  `.bottle-back`/`.bottle-right` por `.bottle-layer` y
  `.bottle-front-detail`; se mantienen giro hover/focus, flotación y
  `prefers-reduced-motion`. Sin JS cliente nuevo ni dependencias.
- **Tests:** `e2e/design-quality.spec.ts` verifica `data-layer-count="9"`,
  9 capas, 9 transformaciones únicas y al menos 4 fondos/bordes distintos,
  además del giro al hover.

**Verificación**

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (66),
  `pnpm test:integration` (52), `pnpm build`, `CI=1 pnpm test:e2e` (61),
  `CI=1 pnpm test:a11y` (9), `pnpm test:design` (11),
  `pnpm test:lighthouse` (JS 175.9 / 179.1 / 177.4 / 173.6 KB) y
  `pnpm audit --prod --audit-level=high` pasan.
- Capturas locales de la escena 3D en reposo y hover revisadas; las 9 capas se
  distinguen en el borde lateral y el sombreado acompaña el giro.

**Pendientes**

- UAT visual en dispositivo móvil real; el resto del plan queda igual que en la
  iteración anterior.

---

### 2026-12-27 — Refinamientos de home, carrito y filtros

**Hecho**

- **Requisitos nuevos:** `docs/00-discovery/requisitos-home-refinamientos.md`
  (`HR-01` a `HR-08`) y feature `docs/features/ui-home-refinements.md`.
  Se marcaron como retirados `HM-08` y `HM-10` (modelos 3D).
- **Sin 3D:** se eliminó `src/components/product/perfume-unfold.tsx`, su render
  en la ficha, todo el CSS `.product-3d-*`/`.bottle-*` y el test de diseño
  correspondiente.
- **Buscador:** se quitó la sección de búsqueda inline de la home; queda el
  buscador del tope (`HeaderSearch`) con su diálogo.
- **Cuadrados:** hero y tarjetas de producto usan `aspect-square`; el skeleton
  del catálogo se alineó.
- **Fondo parallax único:** nuevo `HeroParallaxBackground` con degradado,
  topografía, mesh y marca de agua en un solo contenedor; `background-attachment:
  fixed` y variable `--hero-parallax` por scroll con rAF. Se eliminaron los
  tintes por producto; `prefers-reduced-motion` desactiva el movimiento.
- **Sidebar compacta y slider:** layout más estrecho y denso (Tipo/Género en dos
  columnas). `GET /api/catalog/filters` añade `priceRange` calculado en DB; el
  rango de precio ahora es un slider de presupuesto con riel de 6 px degradado
  por `--p`, thumb blanco de 24 px con halo que crece al arrastrar y burbuja
  `Intl.NumberFormat` que sigue al thumb y escala a 1.12.
- **Carrito desde home:** `CatalogProductCard` expone la variante disponible más
  económica; `AddToCartButton` transforma “Agregar” en selector `− 1 +` con
  resorte de ancho 450 ms `cubic-bezier(.3,1.35,.5,1)`, salida con blur, números
  300 ms arriba/abajo y región `aria-live="polite"` con el total. `ProductCard`
  recibe la acción solo en la home.
- **Presupuesto JS:** `Logo` y migas “Inicio” usan `prefetch={false}` para no
  descargar el chunk de home en catálogo/ficha/FAQ.

**Errores corregidos**

- ERR-044: `setState` síncrono en efecto en `AddToCartButton`; animación movida
  a handlers con timeout en ref.
- ERR-045: burbuja del slider solapada con el riel; se envolvió el track en
  `.budget-control`.
- ERR-046: prefetch del logo descargaba el chunk de home en otras rutas y subía
  `/catalogo` a 180.7 KB; `prefetch={false}` dejó el JS en 177.6 / 175.2 / 173.5
  / 169.7 KB.
- ERR-047: locator por rol perdía el botón al pasar a `aria-hidden` en la
  animación; se usa locator estructural para medir estilos transitorios.

**Verificación**

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm build`.
- `pnpm test` (68), `pnpm test:integration` (52), `CI=1 pnpm test:e2e` (62),
  `CI=1 pnpm test:a11y` (9), `pnpm test:design` (11),
  `pnpm test:lighthouse` (4 URLs; JS 177.6 / 175.2 / 173.5 / 169.7 KB;
  performance 97/99/100/100; LCP 2.66/2.18/1.44/0.91 s; CLS 0; accesibilidad
  100 en las 4) y `pnpm audit --prod --audit-level=high` sin vulnerabilidades.
- Capturas locales revisadas: home desktop/móvil, tarjeta con stepper, sidebar
  normal y arrastrando el slider, ficha sin bloque 3D.

**Pendientes**

- UAT visual en dispositivo móvil real; Q-30/Nano Banana sigue diferida; resto
  del plan (F4.1, Q-20/Q-22, Q-15/Q-16, Q-10, staging/ZAP/release).

---

### 2026-12-27 — Fondo parallax de página completa y ventanas topográficas

**Hecho**

- **Requisito:** se añadió `HR-09` en
  `docs/00-discovery/requisitos-home-refinamientos.md`.
- **Fondo continuo:** `HomeParallaxBackground` (antes `HeroParallaxBackground`)
  es ahora un fondo absoluto que cubre toda la altura de `home-page` con
  degradado base fijo, topografía principal en el área del hero, topografía
  secundaria inferior, mesh y marca de agua; `--home-parallax` se calcula sobre
  la altura total de la home.
- **Sin cortes:** se eliminaron los `border-b` de las secciones y la banda
  `bg-ivory` de Asesoría; todas las secciones posteriores al hero viven dentro
  de `TopographyWindow` (Recién llegados, Marcas, Manifiesto y Asesoría) con
  patrón SVG sutil, gradientes únicos, máscaras de desvanecido y esquinas
  doradas. Asesoría pasa a fondo oscuro con botón dorado.
- **Topografía reutilizable:** `HeroTopography` acepta `testId`/`gradientId`
  para que las ventanas no dupliquen IDs ni el testid principal.
- **Tests de diseño:** el test de hero verifica que el fondo parallax mida lo
  mismo que la home, existan 4 ventanas con topografía, las secciones no tengan
  `border-b`, Asesoría no use fondo marfil y la variable de parallax cambie al
  hacer scroll.

**Verificación**

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm build`,
  `pnpm test` (68), `pnpm test:integration` (52), `pnpm test:design` (11),
  `CI=1 pnpm test:a11y` (9), `CI=1 pnpm test:e2e` (62),
  `pnpm test:lighthouse` (JS 177.6 / 175.2 / 173.5 / 169.7 KB; performance
  95/98/100/100; LCP 2.80/2.25/1.44/0.92 s; CLS 0; TBT 101/72/14/10 ms) y
  `pnpm audit --prod --audit-level=high` sin vulnerabilidades.
- Capturas locales revisadas en desktop 1440 px y móvil 390 px: fondo continuo
  detrás de todas las ventanas, sin cortes horizontales entre secciones.

**Pendientes**

- UAT visual en dispositivo móvil real; Q-30/Nano Banana diferida; resto del
  plan sin cambios.

---

### 2026-12-27 — Subida directa de fotos JPG en el admin (F4.1)

**Hecho**

- **Requisitos y ADR:** `docs/00-discovery/requisitos-subida-imagenes-jpg.md`
  (`SU-01..SU-07`), feature `docs/features/f4-1-subida-imagenes-jpg.md` y
  ADR-0008. Se agregó `sharp@0.35.6` como dependencia directa (ya estaba vía
  Next) para validar/re-encodear/comprimir imágenes en servidor.
- **Esquema:** migración `0003_tiny_dracula.sql`: `product_images.mime_type`
  (`text`) y `product_images.data` (`bytea`), con checks de MIME JPEG y de
  consistencia `data`/`mime_type`.
- **Procesamiento:** `src/lib/admin/image-upload.ts` acepta solo JPG/JPEG,
  valida MIME + firma mágica + decodificación real con sharp, rechaza SVG/MIME
  falso/corruptos/mayores a 5 MB, elimina EXIF, redimensiona a máximo 1600×2000
  y comprime con mozjpeg (calidad 80 si >350 KB o dimensiones; 88 si no).
- **Persistencia y servido:** `createUploadedImage` guarda bytes en Postgres,
  `storage_key` lógico `products/<slug>/<uuid>.jpg` y `url=/api/media/<uuid>`;
  `GET /api/media/[id]` sirve JPEG con caché inmutable y `nosniff`.
- **Admin:** `ImageUploadForm` en `/admin/productos/[id]` con archivo, alt,
  imagen principal, estados de carga/éxito/error; la URL manual pasa a
  “Agregar por URL (avanzado)”; la tarjeta de imagen muestra miniatura y marca
  “JPG subido”. Rate limit de 20/min por actor+IP y
  `experimental.serverActions.bodySizeLimit: "6mb"`.
- **Auditoría:** nueva acción `image.upload` con metadatos (sin binario).

**Verificación**

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm build`.
- `pnpm test` (**73**, +5 de `image-upload`), `pnpm test:integration` (**53**,
  +1 de persistencia bytea/auditoría), `CI=1 pnpm test:e2e` (**64**, +2:
  subida/compresión/servido/render público y 404 de `/api/media`),
  `CI=1 pnpm test:a11y` (9),
  `pnpm test:design` (11), `pnpm test:lighthouse` (JS 177.6 / 175.2 / 173.5 /
  169.7 KB; performance 95/98/100/100; LCP 2.80/2.25/1.44/0.92 s; CLS 0) y
  `pnpm audit --prod --audit-level=high` sin vulnerabilidades.
- E2E de subida verifica JPG 2400×3000 → 1600×2000, respuesta JPEG por
  `/api/media/<uuid>`, render público con `next/image` y rechazo de archivo
  falso.

**Pendientes**

- UploadThing/CDN externo sigue opcional si se aporta `UPLOADTHING_TOKEN`
  (ADR-0008); PNG/WebP no se aceptan en esta iteración por pedido explícito.
- UAT móvil real y resto del plan sin cambios; Q-30/Nano Banana diferida.

---

### 2026-12-27 — Isotipo de marca y autocompletado con Fragrantica.es en el admin

**Hecho**

- **Requisitos y ADRs:** `docs/00-discovery/requisitos-isotipo-marca.md`
  (`IM-01..IM-07`), `docs/00-discovery/requisitos-autocompletado-fragrantica.md`
  (`AF-01..AF-07`), features `docs/features/admin-isotipo-marca.md` y
  `docs/features/admin-autocompletado-fragrantica.md`; ADR-0009 y ADR-0010.
- **Isotipo de marca:** migración `0004_sloppy_black_widow.sql` agrega
  `brands.logo_data bytea` y `brands.logo_mime_type` con CHECK `image/webp` y
  consistencia data/mime. `brand-logo-upload.ts` acepta PNG/WebP/JPG de hasta
  2 MB (rechaza SVG/GIF/MIME falso/corruptos), convierte con `sharp` a WebP
  ≤ 512×512 conservando alfa y elimina metadatos. `createBrand`/`updateBrand`
  guardan bytes y `logoUrl = /api/brand-logo/<uuid>`; `GET /api/brand-logo/[id]`
  sirve WebP con caché inmutable y `nosniff`. El admin suma campo de archivo,
  preview y rate limit 20/min; el home usa `logoUrl` de la base con fallback a
  `getBrandLogoUrl(slug)`. Auditoría con `uploadedLogo`/`logoBytes`, sin binario.
- **Autocompletado Fragrantica:** `fragrantica.ts` consulta `/buscar/` para leer
  la configuración Algolia en runtime (sin claves hardcodeadas), busca el
  perfume, valida el slug y parsea la ficha (`#perfume-description-content` y
  `<pyramid-level-new>`) extrayendo nombre, familia, género, concentración
  explícita, notas y descripción. `researchPerfumeAction` exige admin, valida
  Zod, verifica la marca y aplica rate limit 15/min por actor+IP. `EntityForm`
  incorpora el bloque “Autocompletar con Fragrantica”, aplica solo campos con
  valor y enlaza la ficha fuente. El transporte intenta `fetch` y cae a `curl`
  del sistema ante el reto 403 de Cloudflare; no se agregaron dependencias.
- **Rendimiento:** `ProductImage` aplica `fetchPriority="high"` cuando
  `preload` está activo para cumplir la auditoría de LCP de Lighthouse.
- **Diseño:** sin cambios visuales de marca; se siguen usando los tokens y
  componentes existentes (Stitch no requirió nueva pasada; Nano Banana diferida).

**Verificación**

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm build`.
- `pnpm test` (**85**, +12: 5 de `fragrantica`, 5 de `brand-logo-upload`, 2 de
  `EntityForm`), `pnpm test:integration` (**54**, persistencia y lectura de
  isotipo con auditoría), `CI=1 pnpm test:e2e` (**66**, +2: bloque de
  autocompletado con validación y alta de marca con PNG 800×800 → WebP 512×512
  servido con caché inmutable), `CI=1 pnpm test:a11y` (9),
  `CI=1 pnpm test:design` (11), `pnpm test:lighthouse` (4 URLs; JS 178.4 /
  176.1 / 174.4 / 170.6 KB; performance 95/98/100/99; LCP
  2819/2357/1463/927 ms; TBT 63/58/21/99 ms; CLS 0) y
  `pnpm audit --prod --audit-level=high` sin vulnerabilidades.
- Verificación manual local (no CI): autocompletado real con `Khamrah`/`Lattafa`
  (Oriental Especiada, unisex, notas y descripción aplicadas al formulario) y
  consulta `Club de Nuit Intense Man`/`Armaf`.

**Pendientes**

- Verificar en Vercel/staging el acceso a Fragrantica.es (disponibilidad de
  `curl` y comportamiento de Cloudflare desde datacenter) y confirmar el uso de
  la fuente; registrado como Q-31 en `preguntas-abiertas.md`.
- Confirmar si 2 MB y 512×512 son suficientes para isotipos; evaluar CDN si
  crece el catálogo de marcas. El resto del plan (F7/staging/ZAP/UAT/release)
  sigue igual; Q-30/Nano Banana diferida.

---

### 2026-12-28 — Eliminación de `encType` manual en formularios con Server Actions

**Hecho**

- Se quitó `encType="multipart/form-data"` de `ImageUploadForm`
  (`/admin/productos/[id]`) y de `EntityForm` (marcas con isotipo), porque React
  19 lo gestiona automáticamente cuando `action` es una función y emitía un
  error en consola (ERR-051). Los envíos de archivos siguen siendo multipart.
- Tests de componente nuevos/ajustados para verificar que React no emite el
  aviso al renderizar ambos formularios (86 unitarios).

**Verificación**

- `pnpm test` (86), `pnpm build`, `CI=1 pnpm test:e2e` (66) y gates de
  formato/lint/typecheck; sin cambios visuales.

**Pendientes**

- Sin cambios respecto al bloque anterior (Q-31 y resto del plan).

---

### 2026-12-28 — Directorio público de marcas (`/marcas`)

**Hecho**

- **Requisitos y feature:** `docs/00-discovery/requisitos-directorio-marcas.md`
  (`DM-01..DM-06`) y `docs/features/directorio-marcas.md`.
- **Home:** “Explorar todas las marcas” ahora enlaza a `/marcas` en lugar de
  `/catalogo`; se conserva la sección de marcas de la home con sus contadores.
- **Página `/marcas`:** Server Component cacheado (`getCachedBrandCatalogSummaries`)
  con encabezado editorial, resumen `N marcas · M perfumes`, panel
  `TopographyWindow variant="brands"` y grilla 1/2/3/4 columnas. Cada tarjeta
  muestra el isotipo (`brand.logoUrl` o `getBrandLogoUrl(slug)`; fallback al
  nombre en Bodoni), un texto pequeño y discreto `N perfumes` en
  `brand-directory-count`, y enlaza a `/catalogo?marca=<slug>`.
- **Datos:** `BrandCatalogSummary` añade `productCount` (productos publicados
  distintos) en `listBrandCatalogSummaries`; `availableCount` se mantiene para
  la home. La consulta sigue invalidándose con la etiqueta `catalog`.
- **SEO:** metadata, canonical `/marcas`, Open Graph, `index/follow` y entrada en
  `sitemap.xml`; enlace de regreso a home con `prefetch={false}`.
- **UI:** sin pantalla nueva de Stitch ni assets con Nano Banana (Q-30
  diferida); se reutilizan tokens, tipografías, `TopographyWindow` y tarjetas de
  marca aprobadas.

**Verificación**

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (86),
  `pnpm test:integration` (54), `pnpm build` (`/marcas` estática con revalidate
  1h), `CI=1 pnpm test:e2e` (68), `CI=1 pnpm test:a11y` (10),
  `CI=1 pnpm test:design` (11) y `pnpm audit --prod --audit-level=high`.
- E2E nuevo `e2e/marcas.spec.ts`: clic desde home, tarjetas con isotipo cargado,
  conteo `N perfumes`, enlace al catálogo filtrado y axe sin violaciones
  críticas/serias; `e2e/seo.spec.ts` valida canonical y sitemap de `/marcas`.

**Pendientes**

- Sin cambios respecto al bloque anterior (Q-31 y resto del plan); añadir
  `/marcas` a la navegación principal/footer queda como decisión futura.

---

### 2026-12-28 — Respaldo y transferencia del catálogo local a Neon

**Contexto**

El desarrollador pidió diseñar la base y conectarla con el catálogo actual para
que al desplegar no se pierdan los datos. El esquema Drizzle (12 tablas) y las 5
migraciones ya estaban implementados y la app ya consulta Postgres local; faltaba
una base persistente de producción (Neon) y una forma reproducible de trasladar
el catálogo local. El desarrollador eligió Neon nuevo e importar catálogo
completo, FAQs y owner/admin.

**Hecho**

- **Transferencia portable:** `src/lib/catalog/transfer.ts` define el formato
  JSON versionado (`CATALOG_TRANSFER_VERSION=1`) con Zod, exportación
  transaccional de marcas/familias/productos/variantes/imágenes/logos/FAQs e
  importación transaccional con `--dry-run`, bloqueo si el destino no está vacío
  y `--replace` explícito. No incluye usuarios, contraseñas, sesiones, auditoría
  ni intents; las imágenes/logos viajan en base64 y se validan referencias y
  consistencia.
- **CLI:** `pnpm db:export-catalog` (`scripts/export-catalog.ts`) y
  `pnpm db:import-catalog` (`scripts/import-catalog.ts`); el destino se lee de
  `PRODUCTION_DATABASE_URL` en `.env.production.local` o entorno, se bloquean
  hosts locales salvo `--allow-local-target` y se verifica que el esquema exista.
- **Respaldo actual:** generado `backups/catalogo-local-2026-12-28T22-50-47-364Z.json`
  (ignorado por Git): 4 marcas, 6 familias, 10 productos, 28 variantes, 14
  imágenes (1 con bytes en `bytea`) y 10 FAQs; sin usuarios/auditoría.
- **Pruebas:** `transfer.test.ts` (3) y `transfer.integration.test.ts` (2,
  round-trip contra `sesgo_perfum_test`, incluye importación CLI de prueba y
  bloqueo sin `--replace`).
- **Documentación:** feature `docs/features/persistencia-catalogo-neon.md`,
  runbook `base-datos.md` (procedimiento Neon), `deploy.md`, `backups.md`,
  `.env.example` (`PRODUCTION_DATABASE_URL` solo en `.env.production.local`) y
  `.gitignore` (`backups/`).

**Verificación**

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (89),
  `pnpm test:integration` (56), `pnpm audit --prod --audit-level=high`.
- Exportación real del catálogo local y prueba de importación contra
  `sesgo_perfum_test` con `--dry-run`, `--replace` y rechazo sin `--replace`.

**Pendientes / bloqueo**

- Resuelto en la sección siguiente (Neon vinculado y catálogo importado).

---

### 2026-12-28 — Neon vinculado, migraciones y catálogo importado

**Hecho**

- **Neon CLI:** instalado `neon@latest` (9.25.1); `neon init -y --agent opencode
  --org-id org-orange-unit-12754086 --project-id old-waterfall-01745349` vinculó
  el proyecto `old-waterfall-01745349` (rama `production`), creó `.neon`,
  `neon.ts`, instaló skills/MCP de Neon y pobló `.env.local` con las variables
  de la rama (`DATABASE_URL` pooled y `DATABASE_URL_UNPOOLED`), ignorado por Git.
- **Dependencias/config:** `neon init` agregó `@neon/config` y `@neon/env` a
  `package.json`/`pnpm-lock.yaml`, creó `neon.ts` y añadió `.neon` a `.gitignore`.
- **Migraciones:** se ejecutaron las 5 migraciones contra Neon usando
  `DATABASE_URL_UNPOOLED`; `drizzle.__drizzle_migrations` quedó con 5 registros.
- **Importación:** `pnpm db:import-catalog -- --input
  backups/catalogo-local-2026-12-28T22-50-47-364Z.json` (previa `--dry-run`)
  cargó 4 marcas, 6 familias, 10 productos, 28 variantes, 14 imágenes (1 con
  bytes en `bytea`) y 10 FAQs; sin usuarios/auditoría locales.
- **Owner:** se añadió `--owner-only` a `src/db/seed.ts` y el script
  `pnpm db:create-owner`; se creó 1 owner activo en Neon con las variables
  `SEED_ADMIN_*` de `.env.local` (sin imprimir credenciales).
- **Verificación:** consulta directa a Neon con los conteos anteriores y `pnpm
  build` exitoso consultando Neon (10 fichas estáticas generadas).

**Pendientes**

- Configurar `DATABASE_URL` de Neon en variables **Production** de Vercel;
  `BETTER_AUTH_URL`/`NEXT_PUBLIC_SITE_URL`/`BETTER_AUTH_SECRET` propios del
  dominio cuando exista (Q-10). No hay credenciales de Vercel en este entorno.
- Antes de correr e2e/desarrollo local, crear una rama Neon `dev`/`test`
  (`neon checkout dev --create`) para no modificar la rama `production`, ya que
  `.env.local` quedó apuntando a `production` como hace `neon init`.
- Cambiar la contraseña del owner de producción y rotar secretos por entorno
  cuando se configure el acceso real.

---

### 2026-12-28 — Corrección de build en Vercel: URL derivada y Node 24.x

**Contexto**

El primer deploy en Vercel falló con `Entorno público inválido` en
`src/lib/env.ts:71` → `src/lib/site.ts:1` → `site-footer.tsx:6` sobre
`/_not-found`, y mostró el warning de `engines.node: ">=24"` por posible salto
automático de major.

**Hecho**

- **URL de Vercel:** `src/lib/env-url.ts` resuelve `NEXT_PUBLIC_SITE_URL` con
  prioridad explícita y, si falta, `https://$VERCEL_PROJECT_PRODUCTION_URL` (o
  `VERCEL_URL` en preview). `resolveAuthBaseUrl` reutiliza esa URL para
  `BETTER_AUTH_URL` cuando falta, manteniendo la validación https/no-localhost.
  Si el usuario copió `http://localhost:3000` desde `.env.local` a Vercel, esas
  variables se ignoran en Vercel y se usa el dominio del proyecto.
- **Warning Node:** `package.json` fija `"engines": { "node": "24.x" }`.
- **Pruebas:** `src/lib/env-url.test.ts` (12 tests) cubre prioridad,
  producción/preview, sanitización de protocolo, fallback de auth e ignorar
  localhost copiado a Vercel.
- **Documentación:** `deploy.md` lista variables obligatorias/recomendadas de
  Vercel y aclara no copiar `http://localhost`; `.env.example` documenta el
  fallback; `errores.md` registra ERR-052 y ERR-053.

**Verificación**

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (97),
  `pnpm test:integration` (56), `pnpm build` local contra Neon.
- Simulación de build con `VERCEL_ENV=production`, sin `NEXT_PUBLIC_SITE_URL`
  ni `BETTER_AUTH_URL` explícitas y con `VERCEL_PROJECT_PRODUCTION_URL` de
  prueba para validar el fallback.

**Pendientes**

- Cargar en Vercel Production `DATABASE_URL` (Neon pooled) y
  `BETTER_AUTH_SECRET` (≥ 32 caracteres); opcionalmente
  `NEXT_PUBLIC_WHATSAPP_PHONE` y el dominio personalizado en
  `NEXT_PUBLIC_SITE_URL`/`BETTER_AUTH_URL`. No hay credenciales de Vercel en
  este entorno para hacerlo por CLI.

---

### 2026-12-28 — Endpoint consolidado de términos y políticas (`/legal`)

**Hecho**

- **Requisitos y feature:** `docs/00-discovery/requisitos-endpoint-legal.md`
  (`LG-01..LG-05`) y `docs/features/legal-endpoint.md`.
- **Nuevo endpoint:** `src/app/legal/page.tsx` + `LegalOverview` reúne en
  `/legal` los cuatro documentos vigentes de `legalDocuments` (privacidad,
  cookies, términos, envíos/devoluciones) con índice de anclas
  (`#privacidad`, `#cookies`, `#terminos`, `#envios`), fechas de vigencia, caja
  de contacto WhatsApp, `h1→h2→h3`, canonical `/legal`, `index/follow` y Open
  Graph.
- **Descubrimiento:** `legalNav` añade “Términos y políticas” → `/legal` al
  inicio del footer; se conservan los enlaces individuales. `/legal` se añade
  al sitemap con la fecha más reciente de los documentos legales.
- **Sin datos inventados:** se reutilizan los textos informativos existentes
  (sin datos fiscales Q-09/Q-23, pagos Q-21, envíos por confirmar Q-22, horario
  pendiente Q-20); no se agregaron cookies, JS cliente ni assets nuevos.
- **Pruebas:** `e2e/legal.spec.ts` suma prueba funcional de `/legal` y amplía
  axe al nuevo endpoint; `e2e/home.spec.ts` valida el enlace del footer;
  `e2e/seo.spec.ts` valida `/legal` en sitemap; `e2e/design-quality.spec.ts` lo
  revisa a 390 px.

**Verificación**

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (101),
  `pnpm test:integration` (56), `pnpm build`, `CI=1 pnpm test:e2e` (69),
  `CI=1 pnpm test:a11y` (10), `CI=1 pnpm test:design` (11) y
  `pnpm audit --prod --audit-level=high`.

**Pendientes**

- Revisión legal profesional y adecuación LOPCU antes de escalar (no bloqueante);
  resto de pendientes de Vercel/Neon sin cambios.

---

### 2026-12-28 — Contacto público y correo/contraseña del owner

**Hecho**

- **Contacto público:** `NEXT_PUBLIC_WHATSAPP_PHONE=584227804040` (desde
  `04227804040`) y nuevo `NEXT_PUBLIC_CONTACT_EMAIL=sesgostore@gmail.com`
  validado con Zod y expuesto en `siteConfig`.
- **UI:** el correo se muestra con enlace `mailto:` en `/contacto`, el footer,
  `/legal` y las páginas legales individuales; el teléfono se actualizó en
  `.env.local`, CI/Playwright y toda la documentación.
- **Owner:** en la rama `production` de Neon se cambió el correo del owner a
  `sesgostore@gmail.com`, se actualizó su contraseña en `account` (hash Better
  Auth) y se revocaron sus sesiones activas; `.env.local` también usa ese
  correo/contraseña para `SEED_ADMIN_*`. No se guardó la contraseña en el repo
  ni en la documentación.
- **Pruebas:** e2e de contacto/legales/home verifican el nuevo número y el
  correo; CI incorpora `NEXT_PUBLIC_CONTACT_EMAIL`.

**Verificación**

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (101),
  `pnpm test:integration` (56), `pnpm build`, `CI=1 pnpm test:e2e` (69 con
  `DATABASE_URL` de prueba local), `pnpm test:a11y` (10), `pnpm test:design` (11).
- En Neon: `verifyPassword` verdadero para el hash actualizado y 1 owner activo
  con `sesgostore@gmail.com`.

**Pendientes**

- Actualizar en Vercel Production `NEXT_PUBLIC_WHATSAPP_PHONE` y
  `NEXT_PUBLIC_CONTACT_EMAIL` (y opcionalmente `CONTACT_EMAIL_TO`) y redeploy;
  no hay acceso de Vercel en este entorno.

---

### 2026-12-31 — Correcciones de home: CTA del hero, swipe y CTA de Recién llegados

**Hecho**

- **CTA del hero:** `HeroProductStage` cambia el botón principal de “Explorar
  fragancia” (ficha activa) a “Explorar fragancias” con `href="/catalogo"`.
- **Swipe en destacados:** Pointer Events en `[data-testid="hero-product-stage"]`
  con `touch-action: pan-y` y `select-none`; swipe horizontal ≥ 45 px avanza o
  retrocede la fragancia; gestos verticales no cambian la slide; guard de clic
  de 350 ms evita navegar tras el arrastre. Funciona con touch y ratón en
  escritorio y móvil.
- **Recién llegados:** se eliminó el enlace pequeño “Ver todo el catálogo” del
  encabezado y se añadió al final de la sección un `ButtonLink` outline centrado
  “Ver catálogo completo” → `/catalogo`, igual que el patrón de marcas.
- **Pruebas:** `e2e/home.spec.ts` actualizado; `e2e/home-redesign.spec.ts` cubre
  el CTA inferior y el swipe con ratón (1440 px) y táctil (incluido 390 px sin
  navegación accidental).
- **Documentación:** `docs/00-discovery/requisitos-correcciones-home.md`
  (`CH-01..CH-04`), feature `docs/features/ui-home-correcciones.md`, testing y
  AGENTS. Sin Stitch/Nano Banana nuevos (Q-30 diferida).

**Verificación**

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (101),
  `pnpm test:integration` (56), `pnpm build`, `CI=1 pnpm test:e2e` (70),
  `CI=1 pnpm test:a11y` (10), `CI=1 pnpm test:design` (11) y
  `pnpm audit --prod --audit-level=high`.

**Pendientes**

- Redeploy en Vercel del nuevo `main`/`develop` para ver los cambios en
  producción; resto de pendientes sin cambios.

---

## Registro de cambios de alcance

| Fecha | Cambio | Motivo | Impacto |
| --- | --- | --- | --- |
| 2026-12-13 | v0.1 inicial | Puesta en marcha | Ninguno |
| 2026-12-14 | F4 se cierra con placeholders; subida real pasa a F4.1 | Falta `UPLOADTHING_TOKEN` y fotos reales | F4.1 nueva; F5–F7 sin cambios de orden |
| 2026-12-14 | Paginación pública por `?pagina=` (12/página) en lugar de cursor | RF-01 y URL pública lo piden así | Cursor queda como evolución documentada |
| 2026-12-14 | F5 implementa checkout con mensaje genérico; no incluye métodos de pago ni intents | Q-17/Q-21 siguen abiertas; no se inventan datos | La mecánica de carrito/WhatsApp queda lista; el contenido de pagos se agrega al confirmar Q-21 |
| 2026-12-14 | Rate limit del carrito con Upstash REST opcional + fallback en memoria | Evitar dependencia nueva y no romper local/preview sin credenciales | En producción/staging se debe configurar Upstash |
| 2026-12-15 | Rediseño de home/catálogo con logo centrado, hero topográfico, búsqueda, sidebar de filtros oculta por defecto, rango de precios, wishlist local, recién llegados y marcas | Instrucción explícita del desarrollador y referencia visual de inspiración | Wishlist sin cuentas ni backend; assets generados con Nano Banana 3 quedan pendientes por facturación (Q-30) |
| 2026-12-24 | Correcciones visuales: hero de productos sin titular, Bodoni Moda + DM Sans, WhatsApp icono, logos oficiales de marca, logos SESGO, nav activa animada y despliegue 3D ilustrativo en ficha | Instrucción explícita del desarrollador | Sin cambio de alcance funcional; se añaden assets de logo de marca y sección informativa 3D |
| 2026-12-27 | Retiro de modelos 3D, buscador inline de home, imágenes cuadradas, fondo parallax vertical de página completa con ventanas topográficas, sidebar compacta con slider de presupuesto y agregar al carrito desde home | Instrucción explícita del desarrollador | Sin cambio de alcance funcional; se añade `priceRange` público al endpoint de filtros y se reduce el JS inicial |
| 2026-12-27 | F4.1: subida directa de fotos JPG en admin con compresión sharp y almacenamiento en Postgres (`bytea`) en lugar de esperar `UPLOADTHING_TOKEN` | Instrucción explícita del desarrollador | UploadThing/CDN queda como evolución opcional (ADR-0008); se agrega `sharp` directo (ya presente vía Next) y migración 0003 |
| 2026-12-27 | Admin: subida de isotipo de marca (PNG/WebP/JPG ≤ 2 MB → WebP ≤ 512×512 en Postgres) y autocompletado de perfumes desde Fragrantica.es | Instrucción explícita del desarrollador | Nueva migración 0004 y ruta `/api/brand-logo/[id]`; el admin investiga datos desde Fragrantica.es (ADR-0009 y ADR-0010); sin dependencias nuevas; Vercel/Fragrantica queda por verificar (Q-31) |
| 2026-12-28 | Directorio público `/marcas` con isotipos y conteo discreto de perfumes; el botón “Explorar todas las marcas” de la home deja de apuntar al catálogo general | Instrucción explícita del desarrollador | Nueva ruta pública `/marcas` y campo `productCount` en el resumen de marcas; sin cambios de esquema ni nuevas dependencias |
| 2026-12-28 | Respaldo exportable del catálogo local y scripts de transferencia a Neon (`db:export-catalog`, `db:import-catalog`) | Pedido explícito de conectar el catálogo actual a una base persistente para no perder datos al desplegar | `backups/` ignorado por Git; sin cambios de esquema; conexión a Neon pendiente de credenciales del desarrollador |
| 2026-12-28 | Proyecto Neon `old-waterfall-01745349` vinculado con `neon init`, 5 migraciones aplicadas, catálogo y FAQs importados y owner creado | Instrucción explícita del desarrollador de configurar Neon con `prompt.md` | `.env.local` apunta a la rama `production` de Neon; `neon.ts` y deps `@neon/config`/`@neon/env` agregados; falta `DATABASE_URL` en Vercel Production |
| 2026-12-28 | Nuevo endpoint público `/legal` con términos y políticas consolidadas y enlace en footer/sitemap | Pedido explícito de publicar los términos y políticas necesarios como nuevo endpoint | Sin cambios de datos ni dependencias; se conservan las rutas legales individuales |
| 2026-12-28 | Contacto público actualizado a `04227804040` / `584227804040` y `sesgostore@gmail.com`; owner de Neon con ese correo y nueva contraseña | Pedido explícito del desarrollador | Nueva variable pública `NEXT_PUBLIC_CONTACT_EMAIL`; sesiones del owner revocadas; actualizar variables en Vercel |
| 2026-12-31 | CTA del hero a “Explorar fragancias” → `/catalogo`, swipe táctil/ratón en destacados y CTA inferior “Ver catálogo completo” en Recién llegados | Pedido explícito del desarrollador | Solo UI/JS del hero; sin cambios de datos, dependencias ni API |

## Enlaces

- [Requisitos](../00-discovery/requerimientos-sesgo-perfum.md)
- [Preguntas](../00-discovery/preguntas-abiertas.md)
- [ADRs](../adr/README.md)
- [Errores](../logs/errores.md)
