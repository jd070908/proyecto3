# Troubleshooting — wiki operativa

- **Propósito:** errores conocidos del proyecto y cómo resolverlos.
- **Fuente ampliada:** [docs/logs/errores.md](../../logs/errores.md)
  (ERR-001 a ERR-036).

## Build

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| `Entorno del servidor inválido: SEED_ADMIN_PASSWORD` al construir/arrancar | Versión anterior de `env.server.ts` validaba seed en runtime | Ya corregido en F4: el seed se valida solo en `pnpm db:seed`. Si persiste, revisar `src/lib/env.server.ts` |
| Build falla al consultar tablas (“no existe la relación”) | Base sin migrar (build consulta `generateStaticParams` y sitemap) | `pnpm db:migrate` en la base de `DATABASE_URL` antes de `pnpm build` |
| Build falla: `BETTER_AUTH_URL`/`NEXT_PUBLIC_SITE_URL` debe usar https o no localhost | Validación de entorno productivo/staging | Configurar dominio HTTPS real en Vercel (o `APP_ENV`/`VERCEL_ENV` correspondiente) |
| `pnpm db:seed` no crea el owner | `SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD` vacíos o contraseña < 10 | Completar `.env.local` y volver a ejecutar; el catálogo sí se crea |
| Error `duplicate key` al correr seed | Datos previos con el mismo slug/SKU/FAQ | El seed es idempotente por slug/SKU; revisar datos existentes |

## Base de datos y tests de integración

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| `TEST_DATABASE_URL no está definida` | Falta en `.env.local`/CI | Agregar variable apuntando a `sesgo_perfum_test` (nunca producción) |
| Tests de integración fallan con tablas faltantes | Migraciones no aplicadas en test DB o esquema `drizzle` desactualizado | Recrear/limpiar la base de test y volver a correr `pnpm test:integration` (aplica migraciones) |
| `unaccent`/`pg_trgm` faltan | Extensiones no disponibles en la base | La migración 0000 las crea con `IF NOT EXISTS`; verificar permisos del rol |

## Catálogo y producción

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| `/perfumes/<slug>` muestra 404 correcto pero en dev parecía 200 | Streaming de Cache Components fija status 200 antes de `notFound()` | El Proxy (`src/proxy.ts`) devuelve el 404 HTTP real; probar con `pnpm start` |
| Producto recién publicado no aparece en ficha/sitemap | Caché de tag `catalog` no invalidada (mutación fuera de Server Action) | Usar el admin; las acciones llaman a `updateTag("catalog")`. El listado `/catalogo` no usa caché |
| Búsqueda no encuentra “J'adore” con “jadore” | Versión anterior buscaba sin quitar apóstrofes | Verificar `immutable_search_text` de la migración 0001 aplicada |
| Imagen externa rompe o no se optimiza | Host fuera de `remotePatterns`; F4 las sirve con `unoptimized` | Es lo esperado hasta F4.1 (UploadThing y hosts permitidos) |
| E2E de login falla con “Email o contraseña incorrectos” en producción | Rate limit de Better Auth o error de contraseña | Playwright setea `APP_ENV=test` y `AUTH_E2E_DISABLE_RATE_LIMIT=1` en su webServer; si se corre contra un server existente, iniciarlo con esas variables o esperar la ventana |
| E2E de filtros no ve una marca recién creada en DB | Caché vieja de opciones de filtros (versión anterior) | En F4 las opciones no se cachean; si se corre contra build viejo, rebuildear |
| Contraste/link en ficha reportado por axe | Uso de `text-muted/70` o enlace sin subrayado | Usar tokens completos y subrayado en enlaces en texto |
| Carrito no valida o queda “Validando…” | Base caída o error en `/api/cart/validate` | Revisar drawer (mensaje + Reintentar), logs del servidor y `/api/health`; confirmar migraciones aplicadas |
| Checkout de WhatsApp deshabilitado con ítems válidos | `NEXT_PUBLIC_WHATSAPP_PHONE` ausente/inválido o inlined en build con valor viejo | Configurar el número real en el entorno de **build** (Vercel) y redeploy; en local revisar `.env.local` |
| `429 rate_limited` en `/api/cart/validate` o `/api/health` | Límite 30/60 s por IP o Upstash sin configurar con fallback por instancia | Esperar `Retry-After`; configurar `UPSTASH_REDIS_REST_*` en producción/staging; usar `/api/health` como máximo 1 req/min en monitores |
| Error de ESLint `set-state-in-effect` | `setState` sincrónico dentro de `useEffect` | Diferir hidratación/validación en callbacks async o derivar estado; ver ERR-030 |
| Error de axe `label-content-name-mismatch` | `aria-label` no contiene el texto visible del botón | Quitar el label o incluir literalmente el texto visible; ver ERR-031 |
| E2E en producción: “strict mode violation: resolved to 2 elements” en ficha/catálogo/FAQ | Stream de PPR deja una copia oculta temporal mientras hidrata o transiciona | Usar `.filter({ visible: true })` en locators de texto/testid; ver ERR-032 y ERR-035 |
| `pnpm lint` falla dentro de `playwright-report/` | Artefactos de Playwright no ignorados por ESLint | Ya agregado a `globalIgnores`; ver ERR-033 |
| FAQ pública no muestra fixture insertado directo en DB | Versión anterior cacheaba `/faq` con `use cache` | En F6 `/faq` lee la base en cada request detrás de `<Suspense>`; ver ERR-034 |
| E2E legal falla buscando “almacenamiento local” en privacidad | La aserción usaba una frase de otro documento | El test verifica el texto real de privacidad; ver ERR-036 |
| `pnpm test:lighthouse` falla con `NO_NAVSTART` en Windows | Lighthouse/Chrome headless local intermitente | Usar el Chromium headless de Playwright (`CHROME_PATH`); en CI el job `lighthouse` lo resuelve automáticamente |
| `pnpm test:lighthouse` falla por JS > 180 KB | Creció el bundle inicial de alguna página | Revisar el reporte en `.lighthouseci/` y dividir/cargar componentes bajo demanda |

## Autenticación

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| Login redirige a `/admin/login` aún con credenciales | Usuario inactivo (`is_active=false`) o rol inválido | Revisar `user` en DB; el guard exige `is_active` y rol `owner`/`admin` |
| `429` en `/api/auth/*` o login | Rate limit de aplicación (20/60 s) o de Better Auth (login 5/60 s) | Esperar `Retry-After`; no desactivar límites en producción |
| `pnpm db:seed` dice que el owner ya existe | Email ya registrado | Si es correcto, iniciar sesión; si hay que resetear, hacerlo con procedimiento seguro en desarrollo |
| Sesiones no persisten entre orígenes | `localhost` vs `127.0.0.1` | Usar un solo origen (`http://localhost:3000`) y revisar `trustedOrigins` |
| `document.cookie` no muestra la sesión | Las cookies de sesión son `HttpOnly` por diseño | Verificar en DevTools → Application → Cookies; no intentar leerlas desde JS |

## Errores históricos

Ver [docs/logs/errores.md](../../logs/errores.md) para el detalle de
ERR-001..ERR-036, incluidos CRLF en Windows, `cacheComponents` en `/admin`,
orígenes de Better Auth, formularios duplicados en transiciones, errores de
Postgres envueltos por Drizzle, PPR/streaming y FAQ pública.
