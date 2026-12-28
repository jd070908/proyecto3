# Auditoría de seguridad — SESGO PERFUM

- **Fecha:** 2026-12-15
- **Alcance:** aplicación Next.js, API pública, panel `/admin`, acceso a
  PostgreSQL, autenticación Better Auth, cookies, headers, configuración de
  entorno y dependencias de producción.
- **Estado:** hallazgos corregidos y verificados; quedan riesgos residuales
  documentados al final.

## 1. Resultado ejecutivo

No se encontraron inyecciones SQL explotables: todas las consultas usan Drizzle
ORM con parámetros enlazados o `sql` template con valores parametrizados; no hay
`sql.raw`, concatenación de entrada de usuario ni SQL dinámico. Se agregaron
pruebas de integración con payloads maliciosos en búsqueda y filtros.

Se endurecieron los controles preventivos: rate limit en todos los endpoints
públicos y de autenticación, validación estricta de URLs de imagen, cookies de
sesión HttpOnly/Secure/SameSite=Lax, acceso a base de datos solo desde módulos
`server-only`, validación de entorno HTTPS en producción/staging y headers
adicionales contra clickjacking, sniffing y fugas entre orígenes.

## 2. Revisión punto por punto

### 2.1 Inyecciones SQL

| Revisión | Resultado |
| --- | --- |
| Consultas de catálogo (`src/lib/catalog/queries.ts`) | Drizzle `select/where/orderBy/limit`; búsqueda con parámetro `LIKE` y `ESCAPE '!'`; `escapeLikePattern` escapa `!`, `%` y `_`. |
| Búsqueda por texto | `immutable_search_text` se aplica a la columna, no al parámetro; el término viaja como parámetro. |
| Filtros `marca`, `tipo`, `familia` | `eq` parametrizado y normalización previa de slugs/enums en `filters.ts`. |
| Carrito (`src/lib/cart/validate.ts`) | `inArray` con UUID validados por Zod; precios/stock siempre desde base. |
| Admin (`src/lib/admin/*`) | Drizzle con parámetros; bloqueo optimista y transacciones. |
| SQL crudo | Solo `select 1` de health (ahora en `src/db/health.ts`) y migraciones; el seed usa `sql` con parámetro para el email. |
| Pruebas | Nuevo test de integración con `%' OR 1=1 --`, `'; DROP TABLE...`, `UNION SELECT...`, `pg_sleep` y filtros maliciosos; el catálogo queda intacto. |

### 2.2 Rate limits

| Endpoint / flujo | Límite | Implementación |
| --- | --- | --- |
| `POST /api/cart/validate` | 30 req / 60 s por IP | `consumeRateLimit` (Upstash REST o memoria) + `Retry-After` |
| `GET /api/health` | 30 req / 60 s por IP | Igual que carrito; antes no tenía límite |
| `/api/auth/*` (wrapper) | 20 req / 60 s por IP | Wrapper `route.ts` con Upstash/memoria |
| Intención WhatsApp | `POST /api/intents/whatsapp-click` 30/60 s por IP | `consumeRateLimit`; registra `whatsapp_click` sin datos personales |
| Opciones de filtros | `GET /api/catalog/filters` 60/60 s por IP | `consumeRateLimit`; devuelve solo marcas/familias públicas con productos publicados |
| Subida de fotos JPG admin | 20/min por actor+IP | `consumeRateLimit` (`admin-image-upload`) + `requireAdminUser()` |
| Subida de isotipo de marca | 20/min por actor+IP | `consumeRateLimit` (`admin-brand-logo-upload`) + `requireAdminUser()` |
| Autocompletado Fragrantica | 15/min por actor+IP | `consumeRateLimit` (`admin-perfume-research`) + `requireAdminUser()` |
| Login Better Auth | 5 intentos / 60 s por IP | `rateLimit.customRules["/sign-in/email"]`; defensa en profundidad |
| Registro/cambio de contraseña/email | 3 req / 60 s por IP | `rateLimit.customRules` (registro público deshabilitado igualmente) |

- La clave de rate limit es `rl:<bucket>:<sha256(ip).slice(32)>`; no se guarda
  la IP en claro.
- `extractClientIp` prioriza `x-vercel-forwarded-for`, `x-real-ip` y
  `x-forwarded-for` (en Vercel la plataforma sobrescribe esos headers) y valida
  que el valor tenga forma de IP.
- El fallback en memoria tiene tope de 10.000 claves y purga entradas vencidas
  para evitar agotamiento de memoria; en producción/staging se recomienda
  configurar Upstash para compartir límites entre instancias.
- El bypass de tests (`AUTH_E2E_DISABLE_RATE_LIMIT=1`) solo aplica si
  `APP_ENV=test`; no se puede activar por accidente en producción/staging.
- Auth wrapper y Better Auth responden 429 con `Retry-After`; `cart/validate` y
  `health` usan el contrato JSON uniforme y `Cache-Control: no-store`.

### 2.3 Claves y secretos

| Revisión | Resultado |
| --- | --- |
| Secretos en frontend | `src/` solo usa variables `NEXT_PUBLIC_*` para URL del sitio, teléfono público, Umami; `BETTER_AUTH_SECRET`, `DATABASE_URL`, `UPSTASH_*` solo se leen en módulos `server-only`. |
| `.env` en Git | Solo se versiona `.env.example` con placeholders; `.env.local` está ignorado. |
| `public/` | Solo contiene imágenes; sin archivos de configuración ni secretos. |
| Bundle cliente | Test e2e verifica que HTML y chunks JS de `/` y `/admin/login` no contienen los valores de `BETTER_AUTH_SECRET`, `DATABASE_URL` ni `UPSTASH_REDIS_REST_TOKEN`, ni `postgresql://`. |
| Better Auth | `secret`, `baseURL` y `trustedOrigins` se toman de `serverEnv`/`publicEnv` validados; en producción/staging `BETTER_AUTH_URL` y `NEXT_PUBLIC_SITE_URL` deben ser `https://` y no `localhost`. |
| Orígenes confiables | `localhost`/`127.0.0.1` solo se agregan fuera de `NODE_ENV=production`; en e2e aplica el `BETTER_AUTH_URL` local explícito del entorno de prueba. |
| Tests e2e | El usuario/contraseña de fixtures (`e2e-owner@sesgo.test`) es exclusivo de la base local/CI y no forma parte del bundle de la aplicación. |

### 2.4 Exposición de tablas y datos

- No existe endpoint de consulta genérica ni consola SQL expuesta: solo
  `/api/health`, `/api/cart/validate`, `/api/intents/whatsapp-click`,
  `/api/catalog/filters` (opciones públicas de filtros) y `/api/auth/*`.
- `/api/health` responde únicamente `service`, `environment`, `database: "ok"` y
  `timestamp`; no incluye hosts, versiones, stack traces ni consultas.
- `/api/cart/validate` devuelve solo campos públicos canónicos del producto y
  nunca la cantidad exacta de stock.
- Los errores de API y de Server Actions son genéricos; no devuelven el error
  crudo de PostgreSQL ni detalles de esquema.
- El panel `/admin` está protegido por layout y cada Server Action revalida
  sesión y rol en servidor; no alcanza con ocultar enlaces.
- **Acceso a datos modularizado:** la conexión y el cliente Drizzle viven en
  `src/db/client.ts` (`server-only`); las consultas se agrupan en
  `src/lib/catalog/queries.ts`, `src/lib/cart/validate.ts`,
  `src/lib/admin/*` y `src/db/health.ts`. `proxy.ts` y la ruta de health ya no
  ejecutan consultas directas: reutilizan `isPublishedProductSlug` y
  `checkDatabaseConnection`. Los módulos de entorno de servidor, auth y sesión
  también están marcados `server-only` para fallar en build si se importan desde
  un Client Component.
- `robots.txt` bloquea `/admin` y `/api`; no hay archivos de base de datos en
  `public/`.

### 2.5 Cookies y sesión

- Better Auth usa cookies de sesión con `HttpOnly`, `SameSite=Lax`, `Path=/` y
  `Secure` cuando `BETTER_AUTH_URL` es HTTPS (obligatorio en producción/staging).
  Se fijó `cookiePrefix: "sesgo-perfum"` y atributos explícitos.
- El sitio público no crea cookies de seguimiento; el carrito usa
  `localStorage` solo con `{ variantId, quantity }`.
- Test e2e verifica que la cookie de sesión admin tiene `httpOnly`, `sameSite`
  Lax, `path` `/`, y que `document.cookie` no contiene el token ni su nombre.
- El registro público está deshabilitado (`disableSignUp`), `role` e `isActive`
  no se aceptan desde el cliente y las sesiones expiran a los 7 días.

### 2.6 Otros fallos comunes revisados

| Riesgo | Estado |
| --- | --- |
| XSS en JSON-LD | `serializeJsonLd` escapa `<` como `\u003c`; test unitario existente. |
| XSS en UI React | Sin `dangerouslySetInnerHTML` salvo JSON-LD serializado; textos escapados por React. |
| Inyección HTML en 404 del proxy | El HTML de 404 es estático y no refleja el slug; test e2e con `<script>`. |
| URL de imagen maliciosa | `imageSchema` y `logoUrl` rechazan `javascript:`, `http://`, `//host`, barras invertidas, controles y credenciales embebidas; solo `/ruta` o `https://` sin usuario/contraseña. |
| Subida de imágenes admin | Solo admin activo; rate limit 20/min por actor+IP; límite 5 MB y body de Server Action 6 MB; se valida MIME JPG, firma mágica `ff d8 ff` y decodificación real con sharp; se rechazan SVG/PNG/WebP/MIME falso/corruptos; re-encode elimina EXIF y guarda bytes en Postgres; `/api/media/[id]` sirve con `nosniff` y caché inmutable (ADR-0008). |
| Subida de isotipo de marca | Solo admin activo; rate limit 20/min por actor+IP; PNG/WebP/JPG ≤ 2 MB, sin SVG/GIF, MIME + decodificación real con sharp, re-encode WebP ≤ 512×512 con alfa y sin metadatos; bytes en Postgres; `GET /api/brand-logo/[id]` valida UUID, sirve WebP con `nosniff` y caché inmutable o 404 (ADR-0009). |
| Autocompletado Fragrantica | Solo admin activo; rate limit 15/min por actor+IP; Zod en nombre/marca; solo URLs construidas sobre `https://www.fragrantica.es` (sin SSRF ni URL arbitraria); clave Algolia leída del HTML en runtime y no hardcodeada; `curl` con `execFile` y argumentos fijos sin shell; slug validado por regex; sin escrituras automáticas ni datos de reseñas (ADR-0010). |
| Dependencias externas de datos | Fragrantica.es es una fuente de terceros: el admin revisa antes de guardar; el acceso desde Vercel y el cumplimiento de sus términos quedan por confirmar (Q-31) y no bloquean la carga manual. |
| Content-Type / tamaño de body | `cart/validate` exige media type exacto `application/json`, límite 10 KB por `Content-Length` y bytes UTF-8 reales; responde 413/415. |
| CSRF / redirecciones abiertas | Better Auth mantiene validación de Origin y `trustedOrigins`; no hay parámetros de redirección libres en la app. |
| Clickjacking / sniffing / fuga entre orígenes | `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `nosniff`, `Referrer-Policy`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, `X-DNS-Prefetch-Control: off`, `X-Permitted-Cross-Domain-Policies: none`; CSP incluye `base-uri`, `form-action` y `object-src` además de `frame-ancestors`. |
| Fuerza bruta admin | Rate limit de aplicación + rate limit Better Auth; mensajes de error genéricos (“Email o contraseña incorrectos”). |
| Fugas en errores/logs | Respuestas genéricas; sin `console.log` de cuerpos/datos personales; `poweredByHeader: false`. |
| Dependencias | `pnpm audit --prod --audit-level=high`: sin vulnerabilidades conocidas al 2026-12-27. |
| HSTS | Solo en producción de Vercel (`Strict-Transport-Security` con `includeSubDomains`). |

## 3. Verificación ejecutada

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test                 # 85 tests (2026-12-27)
pnpm test:integration     # 54 tests, incluidos payloads SQL, intents e isotipos
pnpm build
CI=1 pnpm test:e2e        # 66 tests en producción, incluido e2e/security.spec.ts
pnpm test:lighthouse      # 4 URLs y presupuesto JS
pnpm audit --prod --audit-level=high
```

`e2e/security.spec.ts` cubre: health sin secretos, HTML/JS sin valores privados,
404 sin reflejo de slug, cookie de sesión HttpOnly no legible por JS, y rate
limit 429 con `Retry-After` en `cart/validate` y `health`.

Verificación manual adicional con `next start` sin bypass de tests:
- `/api/health`: 200 con CSP/COOP/CORP esperados.
- `/api/auth/get-session`: las primeras 20 solicitudes respondieron 200; la 21.ª
  respondió 429 (wrapper de aplicación).
- `/api/auth/sign-in/email` con contraseña incorrecta: 5 respuestas 401 y la
  6.ª 429 con `Retry-After` (regla Better Auth).

## 5. Escaneo ZAP baseline (staging)

Pendiente de ejecutar cuando exista URL de staging y dominio (Q-10). No apuntar
el escáner a producción.

```bash
# Reemplazar STAGING_URL por la URL real de staging
docker run --rm -v "$PWD/zap-report:/zap/wrk:rw" \
  ghcr.io/zaproxy/zaproxy:stable \
  zap-baseline.py -t "$STAGING_URL" \
  -r zap-report.html -J zap-report.json -m 5
```

Criterios antes del release:

- [ ] Sin alertas **High** abiertas.
- [ ] Alertas **Medium** revisadas y corregidas o justificadas por escrito.
- [ ] Confirmar headers CSP parcial, HSTS, COOP/CORP, cookies HttpOnly y
  ausencia de fugas de stack/SQL.
- [ ] Ejecutar también contra `/admin/login`, `/catalogo`, `/faq` y una ficha de
  producto.
- [ ] Guardar reporte en `docs/` o adjunto de release sin datos sensibles.

## 6. Riesgos residuales y pendientes

- **CSP completa con nonce:** sigue pendiente (F6/F7); la política actual
  restringe `frame-ancestors`, `base-uri`, `form-action` y `object-src`, pero no
  fija `script-src`/`style-src` para no romper Next sin nonces. Debe hacerse con
  nonce y pruebas de regresión.
- **Upstash en producción/staging:** el fallback en memoria limita por instancia
  y no coordina múltiples réplicas serverless. Configurar
  `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN` antes del lanzamiento.
- **Sentry y monitoreo:** sin DSN no hay alertas de errores 500 ni de picos de
  rate limit; queda para F7.
- **2FA:** recomendado para el owner en Q-04; no implementado.
- **Revisión de dependencias:** el resultado de `pnpm audit` es una foto al
  2026-12-15; debe repetirse en CI/release.
- **WAF/CDN:** no hay reglas perimetrales propias; en Vercel se depende de la
  plataforma. El rate limit de aplicación es la primera barrera.
- **Legales y datos de negocio:** sin impacto en esta auditoría; siguen las
  decisiones registradas en `docs/00-discovery/preguntas-abiertas.md`.
