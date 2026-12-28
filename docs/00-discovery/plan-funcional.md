# Plan funcional — SESGO PERFUM

- **Fecha:** 2026-12-15
- **Estado:** planificación actualizada; sin implementación nueva en este documento.
- **Alcance:** ordenar las funciones pendientes, dependencias, criterios y
  trabajo de UI/UX para las próximas iteraciones.
- **Fuentes:** [requerimientos](requerimientos-sesgo-perfum.md),
  [preguntas abiertas](preguntas-abiertas.md),
  [features](../features/README.md),
  [seguridad](../operaciones/seguridad.md) y
  [herramientas de UI](../metodologia/ui-design-tools.md).

## 1. Estado actual

- F0–F5 completas; F6 funcional completada; F7 parcial (Lighthouse CI,
  `pnpm audit`, Dependabot, runbooks). Admin suma isotipo de marca y
  autocompletado desde Fragrantica.es (2026-12-27; ver §2.1.1 y Q-31).
- Catálogo demo, admin CRUD, carrito/WhatsApp, FAQ pública, legales, pagos
  (Pago Móvil, Binance y Divisa), tono neutro y auditoría de seguridad base
  entregados.
- **UI/UX:** el desarrollador indicó que, al llegar al apartado de UI, se
  trabaje con **Nano Banana 3** y **Google Stitch** (ver
  [ui-design-tools.md](../metodologia/ui-design-tools.md)). Todavía no se inició
  una pasada de rediseño/UI; avisar antes de comenzarla.
- Regla de trabajo: primero contratos, datos, validaciones y tests; después UI.
  Ninguna función asume datos de negocio no confirmados.

## 2. Funciones pendientes y plan

### 2.1 F4.1 — Subida real de imágenes (implementada 2026-12-27)

- **Estado:** **implementado 2026-12-27** con subida directa de JPG en el admin,
  validación real, compresión con `sharp@0.35.6` y almacenamiento en Postgres
  (`product_images.data bytea` + `/api/media/[id]`), sin depender de
  `UPLOADTHING_TOKEN`; ver
  [f4-1-subida-imagenes-jpg.md](../features/f4-1-subida-imagenes-jpg.md) y
  [ADR-0008](../adr/0008-upload-jpg-postgres.md). UploadThing/CDN queda como
  evolución opcional si se aporta token. El plan original se conserva abajo.
- **Requisito:** RF-26, RF-27; activos en `docs/00-discovery/activos-imagenes.md`.
- **Prioridad:** Must, bloqueada por `UPLOADTHING_TOKEN`, fotos reales y
  configuración de hosts.
- **Resultado observable:** desde `/admin/productos/[id]`, el admin sube una
  imagen JPG/PNG/WebP menor a 5 MB, se valida en servidor, se guarda con `alt`
  obligatorio y queda disponible en la ficha/catálogo con `next/image`.
- **Flujo propuesto:**
  1. **File router de UploadThing** (`src/app/api/uploadthing/`): middleware que
     valida sesión y rol admin activo en servidor (reutilizar `getSession`/
     `assertActiveAdmin`; rechazar 401/403); no confiar en el cliente.
  2. **Validaciones:** whitelist MIME real (`image/jpeg`, `image/png`,
     `image/webp`), máximo 5 MB, rechazar SVG, MIME falso y archivos corruptos;
     validar extensión/contenido en servidor y re-encodear antes de publicar.
     Definir si se agrega `sharp` (dependencia nueva: justificar en PR/ADR) o si
     se delega la transformación al proveedor; decisión `[POR CONFIRMAR]`.
  3. **Almacenamiento y DB:** conservar `storage_key` único, `url`, `alt`,
     `position`, `is_primary`. Las rutas lógicas seguirán
     `products/<slug>/...` o `brands/<slug>/...`; nunca guardar originales
     pesados en el repo. Configurar `remotePatterns`/hosts de UploadThing en
     `next.config.ts` y mantener `ProductImage` con `sizes`/`alt`.
  4. **UI admin (fase UI):** reemplazar el campo de URL por uploader con
     preview, estado de carga/error, reintento y campo `alt`; permitir
     reordenar/marcar principal como ya existe. La URL manual puede quedar como
     opción avanzada para assets locales/demo.
  5. **Seguridad/privacidad:** token solo en servidor; sin credenciales en
     cliente; límites de tamaño; rate limit en el endpoint de subida; validar
     autorización en cada request; no aceptar SVG.
  6. **Tests:** unitarios de MIME/tamaño/URL/alt; integración de `storage_key`
     único/principal/orden; e2e admin de subida y render público; seguridad de
     archivo falso/SVG/no autenticado.
- **Bloqueos:** `UPLOADTHING_TOKEN`, fotos reales del negocio, decisión sobre
  re-encode (`sharp`/proveedor) y hosts permitidos.

### 2.1.1 Mejoras de admin (implementadas 2026-12-27)

- **Isotipo de marca:** `/admin/marcas` y `/admin/marcas/[id]` suben PNG/WebP/JPG
  ≤ 2 MB; `sharp` normaliza a WebP ≤ 512×512 en `brands.logo_data` (migración
  0004) y `/api/brand-logo/[id]` lo sirve; el home usa `logoUrl` con fallback
  estático. Requisitos `IM-01..IM-07` en
  [requisitos-isotipo-marca.md](requisitos-isotipo-marca.md), feature
  [admin-isotipo-marca.md](../features/admin-isotipo-marca.md), ADR-0009.
- **Autocompletado desde Fragrantica.es:** botón “Investigar datos” en
  `/admin/productos/nuevo` y `/admin/productos/[id]` que consulta Fragrantica.es
  y aplica notas, familia mapeada, género, concentración y descripción previa
  revisión del admin. Requisitos `AF-01..AF-07` en
  [requisitos-autocompletado-fragrantica.md](requisitos-autocompletado-fragrantica.md),
  feature [admin-autocompletado-fragrantica.md](../features/admin-autocompletado-fragrantica.md),
  ADR-0010. Queda Q-31: verificar acceso desde Vercel y confirmar uso de la
  fuente; no bloquea la carga manual.
- **Rendimiento:** `ProductImage` añade `fetchPriority="high"` cuando `preload`
  está activo; Lighthouse quedó en JS 178.4 / 176.1 / 174.4 / 170.6 KB y LCP
  2.82 / 2.36 / 1.46 / 0.93 s.

### 2.2 Q-17 — Intents de compra (analítica de negocio sin datos personales)

- **Estado:** **implementado 2026-12-15** (sin datos personales, retención 90
  días).
- **Resultado observable:** registrar eventos agregados de intención de compra
  (validación de carrito exitosa y clic en “Comprar por WhatsApp”) para medir
  interés sin guardar emails, teléfonos, IPs ni contenido de conversaciones.
- **Implementación:**
  - Tabla `order_intents` (migración `0002_cloudy_johnny_storm.sql`):
    `id uuid`, `event` (`cart_validated` | `whatsapp_click` con CHECK),
    `item_count`, `total_cents`, `currency` (USD con CHECK), `created_at` con
    índices; sin columnas de IP, sesión, email o teléfono.
  - `POST /api/cart/validate` registra `cart_validated` en servidor cuando el
    carrito es válido (sin bloquear la respuesta si la analítica falla).
  - `POST /api/intents/whatsapp-click` valida `{ itemCount, totalCents }` con
    Zod, rate limit 30/60 s por IP, body máximo 1 KB y registra
    `whatsapp_click`; el drawer lo envía con `keepalive` sin bloquear la
    apertura de WhatsApp.
  - Purga de eventos con más de 90 días en cada registro; política de
    privacidad actualizada.
  - Tests: unit de schema, integración de inserción/retención/constraints y e2e
    del contrato del endpoint y privacidad.
- **Pendiente/futuro (UI):** panel admin de métricas agregadas de intents, sin
  exportar datos personales; no bloquea la función.

### 2.3 RF-39 / Q-04 — Gestión de administradores y 2FA

- **Prioridad:** Could/futuro; hoy hay un solo owner. Diseñar sin implementar
  hasta priorización.
- **Resultado observable:** un `owner` puede crear/invitar administradores,
  asignar rol `admin`, desactivar/reactivar cuentas y revocar sesiones; un
  `admin` no puede gestionar usuarios ni elevar privilegios. 2FA (TOTP)
  recomendado para owner `[POR CONFIRMAR si es obligatorio]`.
- **Flujo/seguridad:**
  - Reutilizar Better Auth y `user.role`/`is_active`; nunca aceptar rol o
    `isActive` desde el cliente.
  - Server Actions/route handlers con `requireOwner` en servidor, auditoría de
    cada mutación y bloqueo de auto-desactivación/último owner.
  - Definir mecanismo de invitación (email con Resend o credencial temporal)
    `[POR CONFIRMAR]`, expiración y rotación de sesiones.
  - UI admin (fase UI): listado, alta/invitación, rol, estado, revocación.
  - Tests de acceso (admin no gestiona usuarios), integración de auditoría y e2e.
- **Bloqueo:** decisión de prioridad/alcance y método de invitación. `RESEND_*`
  solo si se usa correo.

### 2.4 Q-12 — Filtros adicionales de catálogo

- **Estado:** **implementado 2026-12-15** para género y disponibilidad; rango de
  precio/concentración quedan fuera hasta que el catálogo crezca.
- **Alcance implementado:** `genero` (`femenino` | `masculino` | `unisex`) y
  `disponible=1` (solo productos con al menos una variante activa, con precio
  mayor a 0 y stock mayor a 0). URL normalizada, `noindex` en filtros activos,
  paginación 12/página y `hasActiveFilters` actualizado.
- **Plan técnico ejecutado:** ampliado `src/lib/catalog/filters.ts`, condición
  SQL parametrizada (`EXISTS` sobre variantes) en `src/lib/catalog/queries.ts`,
  controles de Género y Disponibilidad en `CatalogFilters`, tests unitarios,
  integración y e2e. Búsqueda/Lighthouse sin regresiones.
- **Fuera de alcance:** rango de precio y concentración (requieren decisión
  futura si el catálogo crece).

### 2.5 Listado admin: paginación y búsqueda

- **Estado:** mejora F7/futuro cuando el catálogo crezca (hoy el admin lista
  todos los productos).
- **Plan:** query params Zod (`q`, `pagina`, `estado`), límite por página
  (p. ej. 20–25, máximo 100), búsqueda por nombre/marca/slug con `pg_trgm`,
  consultas en `src/lib/admin/queries.ts`, UI de tabla/paginación (fase UI),
  tests de integración/e2e y sin caché de datos admin.
- **No bloquea** el catálogo público ni el release v1 si el catálogo es chico.

### 2.6 Datos de negocio pendientes: Q-20, Q-22 y Q-15

- **Q-20 (horario):** cuando el negocio lo confirme, actualizar `/contacto`,
  FAQ (seed/admin), legales si aplica y datos de `Organization`/FAQ; no
  inventar horarios. Hasta entonces se mantiene “se confirmará próximamente”.
- **Q-22 (courier, costos, retiro):** actualizar FAQ, `/legal/envios`, tal vez
  `/contacto`; mantener la confirmación por WhatsApp hasta tener datos reales.
- **Q-15 (tienda física):** si existe, definir si se agrega `LocalBusiness` o
  solo texto de retiro; no se usa hoy.
- **Plan:** cambios de contenido + FAQ/seed/DB local + tests e2e de textos; sin
  lógica nueva hasta recibir datos.

### 2.7 Observabilidad y endurecimiento pendientes (F6/F7)

- **Upstash en producción/staging:** configurar credenciales; permite rate
  limit compartido entre instancias (ya integrado).
- **Sentry:** cargar DSN y verificar error de prueba sin datos personales;
  requiere cuenta `[POR CONFIRMAR]`.
- **Umami:** cargar website ID real; el script ya es condicional.
- **CSP completa con nonce:** afecta el renderizado (nonce exige dinámico o
  estrategia equivalente) y debe evaluarse contra Lighthouse/caché antes de
  implementar; planificar en el bloque de UI/seguridad con pruebas de
  regresión.
- **ZAP baseline y UAT:** contra staging cuando exista dominio/credenciales
  (procedimiento en `docs/operaciones/seguridad.md`).

### 2.8 Pasada de UI/UX

- **Estado (2026-12-15):** **primera iteración visual implementada** con
  referencias de Google Stitch (proyecto `SESGO-PERFUM-Editorial-UI-Pass`,
  `projects/13321430817810094161`; pantallas desktop de home, catálogo y ficha
  de producto). Los controles funcionales de filtros (Q-12) se mantienen.
  Google Stitch quedó accesible por MCP remoto (`STITCH_API_KEY`) y el modelo
  exacto de Nano Banana 3 quedó confirmado como `gemini-nano-banana-3`; la
  generación de assets con Nano Banana 3 está **bloqueada por facturación**
  (HTTP 429, cuota free tier 0; Q-30). No se agregaron imágenes generadas ni se
  sustituyeron fotos reales.
- **Cambios de la primera iteración:** home con placa de logo de doble marco,
  escuadras doradas y paneles “Dos caminos” con borde/foco editorial, y lista
  de familias con regla inferior; catálogo con regla superior de sección y
  estados de foco en tarjetas; ficha con grilla editorial de metadatos, notas
  en filas compactas y selector de variantes en tarjetas. Sin cambios de copy
  de negocio, datos, lógica de carrito ni JavaScript cliente nuevo.
- **Herramientas indicadas:** Nano Banana 3 para generación/edición de imágenes
  y Google Stitch para exploración/prototipado de UI. Ver
  [ui-design-tools.md](../metodologia/ui-design-tools.md).
- **Alcance restante:** UAT visual final en dispositivo móvil real y revisión
  con el desarrollador; assets de apoyo con Nano Banana 3 quedan diferidos por
  instrucción (usar Stitch, no Nano Banana), manteniendo Lighthouse, axe y
  tests e2e en verde.
- **Entregables:** referencias de Stitch/export registradas en
  `ui-design-tools.md`, componentes actualizados en `src/app/page.tsx`,
  `src/app/catalogo/page.tsx`, `src/app/perfumes/[slug]/page.tsx`,
  `src/components/catalog/product-card.tsx` y
  `src/components/catalog/product-purchase-panel.tsx`, y documentación de
  decisiones.
- **Dependencias:** facturación de Gemini API para generar assets con Nano
  Banana 3 (Q-30); el resto de la UI puede avanzar sin imágenes generadas.
- **Segunda iteración (2026-12-15):** rediseño de home y catálogo inspirado en
  <https://elisiroficial.com/home> sin copiarlo, con proyecto Stitch
  `SESGO-PERFUM-Home-Redesign` (`projects/12959137756807729709`): header con
  logo centrado y acciones de búsqueda/wishlist/carrito, hero topográfico con
  fotos reales y sellos, búsqueda inline + diálogo, sidebar global de
  categorías/filtros oculta por defecto con rango de precios
  (`precioMin`/`precioMax`) y opciones dinámicas vía
  `GET /api/catalog/filters`, wishlist local sin cuentas, “Recién llegados” y
  “Explora por marca” con conteos disponibles. Requisitos en
  [requisitos-home-rediseno.md](requisitos-home-rediseno.md), feature en
  [ui-home-rediseno.md](../features/ui-home-rediseno.md) y pipeline de calidad
  de diseño (`pnpm test:design`) en [testing.md](../metodologia/testing.md).
- **Tercera iteración (2026-12-15):** pulido editorial de FAQ, contacto,
  legales y panel admin con Stitch (`SESGO-PERFUM-Pages-Polish`,
  `projects/17678089877499417452`), sin usar Nano Banana por instrucción del
  desarrollador; requisitos en
  [requisitos-paginas-interiores.md](requisitos-paginas-interiores.md) y
  feature en [ui-pages-polish.md](../features/ui-pages-polish.md).

## 3. Orden sugerido de trabajo

1. **Decisiones de negocio:** confirmar Q-18, Q-19 y Q-28, prioridad de
   RF-39/Q-04 y datos Q-20/Q-22/Q-15; pedir token de UploadThing/fotos reales
   cuando estén disponibles.
2. **Ejecutado (2026-12-15):** Q-12 (filtros de género y disponibilidad) y
   Q-17 (intents de compra sin datos personales, retención 90 días). Los
   controles funcionales de filtros se integraron con el sistema de diseño
   existente.
3. **Funciones backend sin UI pendientes:** paginación/búsqueda admin en
   queries; contratos listos para F4.1; panel admin de métricas de intents si
   se decide.
4. **UI/UX:** Stitch ya está accesible y la primera iteración visual está
   implementada (home, catálogo y ficha); continuar con FAQ, contacto, legales
   y panel admin, y generar assets de apoyo con Nano Banana 3 cuando se
   habilite facturación (Q-30). Implementar uploader F4.1, panel de usuarios u
   otras pantallas cuando se aprueben, manteniendo presupuestos de rendimiento y
   accesibilidad.
5. **F7 release:** staging, ZAP, UAT, backup/restore y merge a `main` con tag
   `v1.0.0` cuando dominio/credenciales estén disponibles.

## 4. Decisiones abiertas específicas de este plan

- **Q-29 (resuelta 2026-12-15):** acceso a Google Stitch vía MCP remoto con
  `STITCH_API_KEY` y modelo exacto de Nano Banana 3 = `gemini-nano-banana-3`
  (MCP local `@nanobanana/mcp`). Proyecto Stitch
  `SESGO-PERFUM-Editorial-UI-Pass` creado con 3 referencias desktop.
- **Q-30 (nueva):** Nano Banana 3 es solo paid tier; la API key actual responde
  429 con cuota free tier 0. Queda pendiente habilitar facturación o diferir
  assets generados.
- **F4.1 (resuelta 2026-12-27):** se autorizó y agregó `sharp@0.35.6` para
  re-encode/compresión; la subida JPG quedó implementada con almacenamiento en
  Postgres (`bytea`) y servido por `/api/media/[id]` (ADR-0008).
  `UPLOADTHING_TOKEN` y fotos reales del negocio quedan como evolución
  opcional/CDN, no como bloqueo de la función.
- **Q-17/Q-12/RF-39:** confirmar alcance/prioridad antes de implementar; el
  plan no crea tablas ni endpoints por suposición.

## 5. Criterios transversales para toda función

- Resultado observable + criterios de aceptación + test antes del código (ODD).
- TypeScript estricto, Zod en el borde, sin `any`, dinero en centavos, fechas
  UTC, textos de UI en español neutro.
- Seguridad: sesión/rol en servidor, rate limit si hay endpoint público,
  entradas validadas, sin secretos en cliente, sin exponer tablas/errores.
- Documentación actualizada (bitácora, feature, preguntas, errores si aplica).
- Gates: `pnpm format:check`, `lint`, `typecheck`, `test`,
  `test:integration`, `build`, `test:e2e`, `test:lighthouse`, `pnpm audit`.
