# ADR-0007 — Endurecimiento de seguridad en API, auth, cookies y acceso a datos

- **Estado:** aceptado
- **Fecha:** 2026-12-15
- **Decisores:** desarrollador y equipo de implementación

## Contexto

La aplicación pública expone `/api/cart/validate`, `/api/health` y
`/api/auth/*`, además del panel `/admin` con Better Auth. Antes de esta decisión
`/api/health` no tenía rate limit, el rate limit de auth dependía solo de la
memoria por instancia de Better Auth y se podía desactivar en cualquier entorno
con `AUTH_E2E_DISABLE_RATE_LIMIT=1`. Además, el cliente de base de datos no
tenía una barrera explícita de importación desde componentes cliente y algunos
módulos de infraestructura ejecutaban consultas directamente.

## Decisión

1. **Rate limit uniforme:** todos los endpoints públicos y de auth pasan por
   `consumeRateLimit` (Upstash REST si está configurado; memoria con tope de
   10.000 claves como fallback). Límites: carrito 30/60 s, health 30/60 s, auth
   20/60 s; Better Auth mantiene reglas estrictas para login (5/60 s), registro y
   cambios sensibles (3/60 s).
2. **Bypass E2E acotado:** `AUTH_E2E_DISABLE_RATE_LIMIT=1` solo se honra cuando
   el entorno lógico resuelto es `test` (`APP_ENV=test` en Playwright).
3. **Cookies de sesión:** atributos explícitos `HttpOnly`, `SameSite=Lax`,
   `Path=/` y `Secure` cuando `BETTER_AUTH_URL` usa HTTPS; `cookiePrefix`
   propio. En producción/staging el entorno exige HTTPS y prohíbe `localhost`
   para `BETTER_AUTH_URL` y `NEXT_PUBLIC_SITE_URL`.
4. **Acceso a datos modular y server-only:** `src/db/client.ts`,
   `src/lib/env.server.ts`, `src/lib/auth.ts` y `src/lib/session.ts` importan
   `server-only`; las consultas se concentran en módulos de dominio. `health` y
   el proxy usan `src/db/health.ts` e `isPublishedProductSlug` en vez de SQL
   directo.
5. **Validación de imágenes:** solo rutas internas `/...` (sin `//`, barras
   invertidas ni controles) o URLs `https://` sin credenciales embebidas.
6. **Headers:** se suman `Cross-Origin-Opener-Policy: same-origin`,
   `Cross-Origin-Resource-Policy: same-origin`, `X-DNS-Prefetch-Control: off`,
   `X-Permitted-Cross-Domain-Policies: none` y directivas CSP `base-uri`,
   `form-action` y `object-src` además de `frame-ancestors 'none'`.

## Consecuencias

- **Positivas:** límites consistentes entre instancias cuando hay Upstash;
  cookies no accesibles desde JavaScript; menor superficie de importación de
  secretos al bundle cliente; protección contra fuerza bruta y abuso de health;
  URLs de imagen más seguras.
- **Negativas:** el fallback en memoria no coordina múltiples instancias; el
  bypass E2E requiere `APP_ENV=test` además de la bandera; en producción sin
  Upstash los límites son por instancia.
- **Neutrales:** CSP completa con nonce y Sentry siguen pendientes de F6/F7.
  Better Auth conserva su limitador en memoria como defensa en profundidad.

## Alternativas consideradas

| Alternativa | Por qué se descartó |
| --- | --- |
| Solo rate limit en memoria | No sirve entre réplicas serverless. |
| Rate limit global en el proxy | Mezcla páginas públicas con API y complica el contrato JSON. |
| `sql.raw` con lista blanca para filtros | Drizzle ya cubre los casos con parámetros; no hace falta SQL dinámico. |
| Cookies de sesión legibles por JS | Expone el token a XSS; se usa HttpOnly. |
| CSP `default-src 'self'` sin nonce | Rompe los scripts inline de Next; se pospuso a la CSP con nonce. |

## Seguimiento

- [x] Rate limit en carrito, health y auth con pruebas e2e.
- [x] Cookies HttpOnly/SameSite/Secure y verificación e2e.
- [x] Módulos server-only y consultas modularizadas.
- [x] Pruebas de inyección SQL y validación de URLs de imagen.
- [ ] Configurar Upstash real en producción/staging.
- [ ] CSP completa con nonce y Sentry (F6/F7).
