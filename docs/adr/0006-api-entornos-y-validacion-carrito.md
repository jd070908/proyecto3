# ADR-0006 — API pública, entornos y validación de carrito

- **Estado:** aceptado (2026-12-14)
- **Fecha:** 2026-12-14
- **Decisores:** desarrollador + IA

## Contexto

F5 incorpora la primera API pública de negocio (`POST /api/cart/validate`) y un
endpoint de salud (`GET /api/health`). La app corre en local, test, preview,
staging y producción, y cada entorno tiene base, secretos y nivel de exposición
distintos. ADR-0002 exige validar precios y stock en el servidor, y RNF-04 pide
rate limiting sin exponer datos internos.

## Decisión

1. **Entorno lógico explícito.** `getAppEnvironment()` devuelve
   `local | test | preview | staging | production`:
   - `APP_ENV` explícito si está definido (útil para staging);
   - si no, `VERCEL_ENV` (`preview`/`production`/`development`);
   - si no, `NODE_ENV` (`test` → `test`, `production` → `production`,
     `development` → `local`).
   Se valida con Zod en `env.server.ts`; nunca decide secretos, solo
   comportamiento operativo (health y logs).
2. **Contrato uniforme de API.**
   - JSON `{ ok: true, data }` o `{ ok: false, error: { code, message,
     fieldErrors? } }`.
   - Códigos: `validation_error` (400), `rate_limited` (429),
     `not_found` (404), `method_not_allowed` (405), `unsupported_media_type`
     (415), `payload_too_large` (413), `server_error` (500/503).
   - Respuestas con `Cache-Control: no-store` y `X-Content-Type-Options:
     nosniff`; sin detalles internos ni stack en el body.
   - POST estricto: `Content-Type: application/json`, tamaño máximo 10 KB,
     Zod antes de tocar la base, sin CORS abierto (same-origin).
3. **Validación de carrito en el servidor.** El cliente solo guarda
   `{ variantId, quantity }` en `localStorage`; nunca precios ni nombres. El
   endpoint consulta variante + producto + marca + imagen principal, recalcula
   precios en centavos, verifica publicado/activo/precio > 0 y stock suficiente
   (sin devolver la cantidad exacta), arma el mensaje y la URL `wa.me` con
   `buildCartMessage` + `buildWhatsAppUrl` y devuelve `items`, `rejected`,
   `totalCents`, `canCheckout` y `whatsappUrl`.
4. **Rate limit multi-entorno.** `createRateLimiter` usa Upstash Redis REST si
   `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN` están configurados
   (producción/staging); si faltan o falla la red, cae a un limitador en memoria
   por instancia. Clave: hash SHA-256 de la IP + nombre de bucket (no se guarda
   la IP en claro). Límite por defecto de `/api/cart/validate`: 30 requests por
   60 s. En local/test el fallback en memoria es suficiente; en producción se
   recomienda Upstash para compartir estado entre instancias.
5. **Sin CORS abierto.** El carrito es del mismo origen; no se emiten cabeceras
   `Access-Control-Allow-Origin`. Un origen externo no puede leer respuestas.
6. **Health check.** `GET /api/health` ejecuta `await connection()` (dinámico,
   no prerenderizado), comprueba `SELECT 1` en la base y responde `200` o `503`
   con `{ ok, environment, database, timestamp }`; sin versiones, hosts ni
   secretos.
7. **Degradación del checkout.** Si no hay número de WhatsApp válido, la API
   devuelve `whatsappUrl: null`, `canCheckout: false`, y la UI deriva a
   `/contacto`. Si un ítem falla validación, el checkout queda bloqueado hasta
   quitarlo o corregir la cantidad.

## Consecuencias

- **Positivas:** mismo contrato en todos los entornos; sin precios confiados al
  cliente; rate limit funciona aunque Upstash no esté configurado; sin datos
  personales en claves/logs; monitoreo y smoke tests tienen `/api/health`.
- **Negativas:** el fallback en memoria no coordina instancias serverless; hay
  que configurar Upstash en producción/staging. El endpoint consulta la base en
  cada validación (aceptable para el volumen v1).
- **Neutrales:** no se registran intents de compra (Q-17) ni métodos de pago
  (Q-21); el mensaje pide confirmación por WhatsApp.

## Alternativas consideradas

| Alternativa | Por qué se descartó |
| --- | --- |
| Confiar en precios del `localStorage` | Manipulable y desactualizado |
| Guardar snapshot de nombres/precios en el carrito | Más datos que se desincronizan; solo IDs/cantidades es más simple y seguro |
| Instalar `@upstash/redis` | Se puede usar la REST API con `fetch` sin dependencia nueva |
| Rate limit solo en memoria | No sirve en serverless multi-instancia; se usa Upstash si está configurado |
| CORS `*` en la API | No hay consumo cross-origin; ampliaría superficie sin necesidad |

## Seguimiento

- [x] Endpoint `/api/cart/validate`, `/api/health`, rate limit y helpers de
  respuesta.
- [x] Tests unitarios, integración y e2e.
- [ ] Configurar Upstash en producción/staging (F6/F7).
- [ ] Q-17 (intents) y Q-21 (pagos) si el desarrollador decide incluirlos.
