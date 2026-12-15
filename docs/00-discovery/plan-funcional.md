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
  `pnpm audit`, Dependabot, runbooks).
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

### 2.1 F4.1 — Subida real de imágenes (UploadThing)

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

### 2.2 Q-17 — Intents de compra (analítica de negocio sin datos personales)

- **Estado:** pendiente de confirmación explícita (recomendación: sí, sin datos
  personales, retención 90 días).
- **Resultado observable:** registrar eventos agregados de intención de compra
  (validación de carrito exitosa y clic en “Comprar por WhatsApp”) para medir
  interés sin guardar emails, teléfonos, IPs ni contenido de conversaciones.
- **Propuesta técnica:**
  - Tabla `order_intents`: `id uuid`, `event` (`cart_validated` |
    `whatsapp_click`), `item_count`, `total_cents`, `currency`, `created_at`;
    opcionalmente IDs de producto/variante sin datos personales; retención
    90 días con limpieza programada/documentada.
  - Registrar `cart_validated` en servidor dentro de la validación (sin IP ni
    headers persistidos); `whatsapp_click` mediante endpoint/Server Action con
    Zod, body pequeño y rate limit; no bloquear el checkout si falla el registro.
  - Panel admin (fase UI): métrica simple de intents; sin exportar datos
    personales.
  - Actualizar política de privacidad y FAQ si se implementa.
  - Tests: unit de schema/eventos, integración de inserción/retención,
    e2e de que el checkout no se rompe si falla la analítica.
- **Bloqueo:** confirmar Q-17 antes de crear migración/endpoint.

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

- **Estado:** pendiente de confirmación (los filtros Must de marca, tipo y
  familia ya están implementados).
- **Alcance posible:** género, disponibilidad y, si el catálogo crece, rango de
  precio. Mantener URLs con parámetros normalizados, índice y paginación 12/página.
- **Plan técnico:** ampliar `src/lib/catalog/filters.ts` (parseo, límites,
  URL canónica, `noindex` en filtros), condiciones Drizzle parametrizadas e
  índices si corresponde en `src/lib/catalog/queries.ts`, UI de filtros (fase
  UI), tests unitarios/integración/e2e y revisión de Lighthouse.
- **Bloqueo:** confirmar Q-12 antes de agregar parámetros/UI.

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

### 2.8 Pasada de UI/UX (cuando llegue el momento)

- **Estado:** no iniciada; **avisar al desarrollador al comenzar**.
- **Herramientas indicadas:** Nano Banana 3 para generación/edición de imágenes
  y Google Stitch para exploración/prototipado de UI. Ver
  [ui-design-tools.md](../metodologia/ui-design-tools.md).
- **Alcance preliminar:** auditoría visual/responsive/accesibilidad de home,
  catálogo, ficha, FAQ, contacto, legales y panel admin; coherencia con el logo
  (negro/dorado/marfil, Fraunces + Manrope, editorial asimétrico); estados
  vacío/carga/error; generar assets de apoyo (texturas/fondos/OG/placeholders)
  sin sustituir fotos reales de producto por imágenes inventadas; mantener
  Lighthouse, axe y tests e2e en verde.
- **Entregables:** referencias de Stitch/export, assets locales optimizados en
  `public/img/`, componentes actualizados y documentación de decisiones.
- **Dependencias:** acceso/export de Google Stitch y confirmación del modelo
  exacto de Nano Banana 3 `[POR CONFIRMAR]`; no hay integración automática de
  Stitch en el entorno del agente.

## 3. Orden sugerido de trabajo

1. **Decisiones de negocio:** confirmar Q-17, Q-12, Q-18, Q-19, Q-28 y
   prioridad de RF-39/Q-04; pedir token de UploadThing/fotos reales cuando
   estén disponibles.
2. **Funciones backend sin UI:** Q-17 si se aprueba (migración/endpoint/tests);
   paginación/búsqueda admin en queries; dejar contratos listos para F4.1.
3. **UI/UX:** avisar y ejecutar pasada con Nano Banana 3 + Google Stitch;
   implementar uploader F4.1, filtros Q-12 y panel de usuarios si se aprueban,
   manteniendo presupuestos de rendimiento y accesibilidad.
4. **F7 release:** staging, ZAP, UAT, backup/restore y merge a `main` con tag
   `v1.0.0` cuando dominio/credenciales estén disponibles.

## 4. Decisiones abiertas específicas de este plan

- **Q-29 (nueva):** acceso/export de Google Stitch y modelo exacto de Nano
  Banana 3 para el trabajo de UI. Recomendación: coordinar al iniciar UI;
  bloquea la generación de referencias/assets, no el backend.
- **F4.1:** confirmar si se permite agregar `sharp` para re-encode o si se
  resuelve con transformación del proveedor; confirmar `UPLOADTHING_TOKEN` y
  fotos reales.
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
