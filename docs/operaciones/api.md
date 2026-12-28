# API pública y entornos — SESGO PERFUM

> Runbook de la API de negocio y de salud. No contiene secretos: solo contratos,
> variables por entorno, límites y verificaciones. Ver
> [ADR-0006](../adr/0006-api-entornos-y-validacion-carrito.md).

## 1. Entornos lógicos

`getAppEnvironment()` (`src/lib/api/environment.ts`) devuelve uno de:
`local`, `test`, `preview`, `staging`, `production`.

Prioridad:

1. `APP_ENV` explícito (recomendado para staging).
2. `VERCEL_ENV`: `production` → `production`, `preview` → `preview`,
   `development` → `local`.
3. `NODE_ENV`: `test` → `test`, `production` → `production`, resto → `local`.

| Entorno | Base de datos | Upstash | Número WhatsApp | Origen de API |
| --- | --- | --- | --- | --- |
| Local | `sesgo_perfum_dev` | Opcional (fallback memoria) | `[POR CONFIRMAR]` / placeholder local | `http://localhost:3000` |
| Test local | `sesgo_perfum_test` | No aplica | No aplica (dominio) | Vitest integración |
| CI (e2e) | Postgres service descartable | No configurado (memoria) | `584249732967` (solo prueba) | `http://localhost:3000` |
| Preview | Rama Neon por PR | Opcional | Número de prueba | URL de preview |
| Staging | Neon staging | Recomendado | Número de prueba o real | `staging.<dominio>` |
| Producción | Neon prod | **Requerido** | Número real (Q-20) | `<dominio>` |

Cada entorno usa su propia `DATABASE_URL`, `BETTER_AUTH_SECRET`,
`NEXT_PUBLIC_SITE_URL` y `NEXT_PUBLIC_WHATSAPP_PHONE`. Jamás se comparten
secretos entre entornos. Las variables de seed (`SEED_ADMIN_*`) solo viven en
local/test y solo las lee `pnpm db:seed`.

## 2. Endpoints

### `GET /api/health`

- Dinámico (`await connection()`), nunca cacheado.
- Comprueba `SELECT 1` contra la base.
- Respuesta 200:

```json
{
  "ok": true,
  "data": {
    "service": "sesgo-perfum",
    "environment": "local",
    "database": "ok",
    "timestamp": "2026-12-14T00:00:00.000Z"
  }
}
```

- Si la base falla: 503 `{ "ok": false, "error": { "code": "server_error", "message": "La base de datos no está disponible." } }`.
- No expone versiones, hosts, credenciales ni stack traces.
- Rate limit por IP hasheada: **30 requests / 60 s** (`bucket: health`);
  responde 429 con `Retry-After` y `Cache-Control: no-store`.
- Uso: smoke tests post-deploy y monitoreo de uptime (F6/F7).

### `/api/auth/*`

- Proxy de Better Auth (`toNextJsHandler`) envuelto por rate limit de
  aplicación: **20 requests / 60 s por IP** (`bucket: auth`) con Upstash REST o
  fallback en memoria.
- Better Auth aplica además reglas propias: login `5/60 s`, registro y cambios
  sensibles `3/60 s`. El bypass de Playwright solo funciona con `APP_ENV=test`
  y `AUTH_E2E_DISABLE_RATE_LIMIT=1`.
- Cookies de sesión: `HttpOnly`, `SameSite=Lax`, `Path=/` y `Secure` cuando el
  `baseURL` es HTTPS; prefijo `sesgo-perfum`. Registro público deshabilitado.

### `POST /api/cart/validate`

- Público, same-origin, sin sesión y sin CORS abierto.
- Requiere `Content-Type: application/json`, cuerpo ≤ 10 KB.
- Rate limit por IP hasheada: **30 requests / 60 s** (Upstash REST si está
  configurado; si no o si falla, fallback en memoria por instancia).
- Body:

```json
{
  "items": [
    { "variantId": "uuid-de-variante", "quantity": 2 }
  ]
}
```

Reglas Zod: 1–50 ítems, variantes UUID únicas, cantidad entera 1–99.

- Respuesta 200:

```json
{
  "ok": true,
  "data": {
    "items": [
      {
        "variantId": "uuid",
        "productId": "uuid",
        "productName": "Oud Mood",
        "productSlug": "lattafa-oud-mood",
        "brandName": "Lattafa",
        "sizeMl": 50,
        "quantity": 2,
        "unitPriceCents": 4500,
        "subtotalCents": 9000,
        "image": { "url": "/img/products/placeholder.jpg", "alt": "..." }
      }
    ],
    "rejected": [],
    "totalCents": 9000,
    "itemCount": 2,
    "currency": "USD",
    "canCheckout": true,
    "whatsappUrl": "https://wa.me/584249732967?text=..."
  }
}
```

- `rejected` puede incluir `unavailable` (“Producto no disponible.”),
  `out_of_stock` (“Sin stock.”) o `insufficient_stock` (“No hay stock
  suficiente para la cantidad solicitada.”). Nunca devuelve la cantidad exacta
  de stock.
- `whatsappUrl` solo se genera si todos los ítems son válidos y el número de
  WhatsApp es válido; `canCheckout` es `true` solo en ese caso.
- Cuando hay ítems válidos y ningún rechazo, registra el evento agregado
  `cart_validated` en `order_intents` (sin datos personales); un fallo de
  analítica se ignora y no altera la respuesta del carrito.
- Errores uniformes:

| HTTP | code | Cuándo |
| --- | --- | --- |
| 400 | `validation_error` | JSON inválido, ítems vacíos, cantidades inválidas, duplicados |
| 405 | `method_not_allowed` | Método distinto de POST (`Allow: POST`) |
| 413 | `payload_too_large` | Cuerpo > 10 KB |
| 415 | `unsupported_media_type` | `Content-Type` no JSON |
| 429 | `rate_limited` | Límite excedido; incluye `Retry-After` |
| 500 | `server_error` | Error inesperado sin filtrar detalles |

Todas las respuestas llevan `Cache-Control: no-store` y
`X-Content-Type-Options: nosniff`.

### `POST /api/intents/whatsapp-click`

- Público, same-origin, sin sesión y sin CORS abierto.
- Registra el evento agregado `whatsapp_click` cuando el usuario pulsa
  “Comprar por WhatsApp” en el carrito; no guarda datos personales, IPs ni
  sesiones. Si falla, el checkout igual continúa.
- Rate limit por IP hasheada: **30 req / 60 s** (`bucket: whatsapp-intent`).
- Requiere `Content-Type: application/json`, cuerpo máximo 1 KB:
  `{ "itemCount": 2, "totalCents": 9000 }`.
- Validación Zod: `itemCount` entero 1–4950; `totalCents` entero ≥ 0 y acotado.
- Respuesta 200: `{ "ok": true, "data": { "recorded": true } }`.
- Errores: 400 `validation_error`, 405 `method_not_allowed` (`Allow: POST`),
  413 `payload_too_large`, 415 `unsupported_media_type`, 429 `rate_limited`
  con `Retry-After`, 500 `server_error` genérico.

### `GET /api/catalog/filters`

- Público, sin sesión; alimenta la barra lateral de categorías/filtros con las
  marcas y familias que tienen al menos un producto publicado.
- Rate limit por IP hasheada: **60 req / 60 s** (`bucket: catalog-filters`).
- Respuesta 200: `{ "ok": true, "data": { "brands": [{ "name", "slug" }], "families": [{ "name", "slug" }] } }`
  con `Cache-Control: no-store`.
- Errores: 429 `rate_limited` con `Retry-After` o 500 `server_error` genérico;
  no expone tablas ni stock.

### `GET /api/brand-logo/[id]`

- Público, sin sesión; sirve el isotipo WebP subido desde `/admin/marcas` y
  guardado en `brands.logo_data`.
- `id` debe ser UUID; si es inválido, no existe o la marca no tiene bytes
  devuelve 404 con `Cache-Control: no-store`.
- Respuesta 200: cuerpo `image/webp` con `Content-Length`,
  `Cache-Control: public, max-age=31536000, immutable`,
  `X-Content-Type-Options: nosniff` y `Content-Disposition: inline`.
- No expone binarios de productos ni datos de la marca; el mismo patrón de
  servido que `/api/media/[id]` (ADR-0009).

## 3. Rate limit

- Local/test/desarrollo: fallback en memoria (`createMemoryRateLimiter`), con
  tope de 10.000 claves y purga de entradas vencidas; sin dependencias externas.
- Preview/staging/producción: configurar `UPSTASH_REDIS_REST_URL` y
  `UPSTASH_REDIS_REST_TOKEN`. La clave es
  `rl:<bucket>:<sha256(ip).slice(32)>`; no se guarda la IP en claro.
- Si Upstash falla o no está configurado, la API no se cae: usa el limitador en
  memoria (en serverless esto limita por instancia; por eso en producción se
  requiere Upstash).
- Reglas centralizadas en `src/lib/api/rate-limit-rules.ts`:
  - `cart-validate`: 30 req / 60 s.
  - `health`: 30 req / 60 s.
  - `whatsapp-intent`: 30 req / 60 s.
  - `catalog-filters`: 60 req / 60 s.
  - `auth`: 20 req / 60 s; Better Auth suma login 5/60 s y cambios sensibles
    3/60 s.
  - `admin-image-upload` y `admin-brand-logo-upload`: 20/min por actor+IP
    (Server Actions autenticadas).
  - `admin-perfume-research`: 15/min por actor+IP (consulta Fragrantica.es).
- IP: se priorizan `x-vercel-forwarded-for`, `x-real-ip` y `x-forwarded-for`
  (en Vercel la plataforma sobrescribe esos encabezados) y se valida el formato
  antes de hashear.
- Todas las respuestas 429 incluyen `Retry-After`; `cart/validate` y `health`
  usan el contrato uniforme con `Cache-Control: no-store`.

## 4. Seguridad

- Headers globales (`next.config.ts`): `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`,
  `X-DNS-Prefetch-Control: off`, `X-Permitted-Cross-Domain-Policies: none`,
  `Cross-Origin-Opener-Policy: same-origin`,
  `Cross-Origin-Resource-Policy: same-origin`, `Permissions-Policy`
  (cámara/micrófono/geolocalización/pago/usb deshabilitados),
  `Content-Security-Policy: frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'`
  y sin `X-Powered-By`. HSTS se agrega solo en producción de Vercel.
- No hay CORS abierto ni credenciales en la API de carrito.
- Los precios/nombres salen siempre de la base, nunca del cliente.
- Los logs de error no incluyen cuerpos del carrito ni datos personales.
- Base de datos y auth solo en módulos `server-only`; las consultas se agrupan
  en `src/lib/*/queries.ts`, `src/lib/admin/*`, `src/db/health.ts` y
  `src/lib/cart/validate.ts`. No hay endpoint que exponga tablas ni esquema.
- En producción/staging, `BETTER_AUTH_URL` y `NEXT_PUBLIC_SITE_URL` deben usar
  `https://` y no apuntar a localhost (validado por Zod al arranque).
- Auditoría completa y riesgos residuales: [seguridad.md](seguridad.md),
  [ADR-0007](../adr/0007-endurecimiento-seguridad.md).
- Pendiente F6/F7: CSP completa con nonce, Sentry y configuración real de
  Upstash en producción/staging.

## 5. Verificación por entorno

```bash
# Local
curl -s http://localhost:3000/api/health
curl -s -X POST http://localhost:3000/api/cart/validate \
  -H "Content-Type: application/json" \
  -d '{"items":[]}'

# Preview / staging / producción (reemplazar BASE_URL)
curl -s "$BASE_URL/api/health"
```

Smoke tests post-deploy:

- [ ] `/api/health` responde 200 con `database: "ok"` y el entorno esperado.
- [ ] `POST /api/cart/validate` con ítems inválidos responde 400 JSON.
- [ ] `GET /api/health` no expone secretos ni versión.
- [ ] Desde el navegador: agregar al carrito y abrir el enlace `wa.me`.
- [ ] `pnpm test:e2e` local/CI verde.

## 6. Notas de despliegue

- El build consulta la base para sitemap/`generateStaticParams`; ejecutar
  `pnpm db:migrate` antes de `pnpm build` en CI/Vercel.
- `NEXT_PUBLIC_WHATSAPP_PHONE` se inlinea en build; configurar el número real
  en el entorno de build de producción (no solo en runtime).
- `APP_ENV` es opcional; en Vercel se infiere de `VERCEL_ENV`, y en staging se
  puede fijar explícitamente `APP_ENV=staging`.
