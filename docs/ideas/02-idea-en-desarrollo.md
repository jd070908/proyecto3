# Idea en desarrollo — bitácora

- **Etapa:** 2 de 3 — mientras se construye
- **Actualizado:** 2026-12-14
- **Fase actual:** F4 — Catálogo público (completada); próximas F4.1 / F5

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
| F4.1 Uploads reales | ⚪ Pendiente | UploadThing, hosts permitidos y fotos reales (bloqueada por token/fotos) |
| F5 Carrito + WhatsApp | ⚪ Bloqueada | Faltan número y métodos de pago (Q-20/Q-21) |
| F6 Legal/SEO/FAQ/Analytics | ⚪ Parcialmente bloqueada | Faltan datos fiscales/legales (Q-09/Q-15/Q-16/Q-22/Q-23/Q-27) |
| F7 QA + Release | ⚪ Pendiente | Depende de todo; dominio Q-10 |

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

## Registro de cambios de alcance

| Fecha | Cambio | Motivo | Impacto |
| --- | --- | --- | --- |
| 2026-12-13 | v0.1 inicial | Puesta en marcha | Ninguno |
| 2026-12-14 | F4 se cierra con placeholders; subida real pasa a F4.1 | Falta `UPLOADTHING_TOKEN` y fotos reales | F4.1 nueva; F5–F7 sin cambios de orden |
| 2026-12-14 | Paginación pública por `?pagina=` (12/página) en lugar de cursor | RF-01 y URL pública lo piden así | Cursor queda como evolución documentada |

## Enlaces

- [Requisitos](../00-discovery/requerimientos-sesgo-perfum.md)
- [Preguntas](../00-discovery/preguntas-abiertas.md)
- [ADRs](../adr/README.md)
- [Errores](../logs/errores.md)
