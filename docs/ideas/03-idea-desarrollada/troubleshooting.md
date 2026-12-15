# Troubleshooting — wiki operativa

- **Propósito:** errores conocidos del proyecto y cómo resolverlos.
- **Fuente ampliada:** [docs/logs/errores.md](../../logs/errores.md) (ERR-001 a
  ERR-029).

## Build

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| `Entorno del servidor inválido: SEED_ADMIN_PASSWORD` al construir/arrancar | Versión anterior de `env.server.ts` validaba seed en runtime | Ya corregido en F4: el seed se valida solo en `pnpm db:seed`. Si persiste, revisar `src/lib/env.server.ts` |
| Build falla al consultar tablas (“no existe la relación”) | Base sin migrar (build consulta `generateStaticParams` y sitemap) | `pnpm db:migrate` en la base de `DATABASE_URL` antes de `pnpm build` |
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
| Producto recién publicado no aparece en ficha/sitemap | Caché de tag `catalog` no invalidada (mutación fuera de Server Action) | Usar el admin; en F4 las acciones llaman a `updateTag("catalog")`. El listado `/catalogo` no usa caché |
| Búsqueda no encuentra “J'adore” con “jadore” | Versión anterior buscaba sin quitar apóstrofes | Verificar `immutable_search_text` de la migración 0001 aplicada |
| Imagen externa rompe o no se optimiza | Host fuera de `remotePatterns`; F4 las sirve con `unoptimized` | Es lo esperado hasta F4.1 (UploadThing y hosts permitidos) |
| E2E de login falla con “Email o contraseña incorrectos” en producción | Rate limit de Better Auth (3/10 s) con varios workers | Playwright ya setea `AUTH_E2E_DISABLE_RATE_LIMIT=1` en su webServer; si se corre contra un server existente, iniciarlo con esa variable o esperar 10 s |
| E2E de filtros no ve una marca recién creada en DB | Caché vieja de opciones de filtros (versión anterior) | En F4 las opciones no se cachean; si se corre contra build viejo, rebuildear |
| Contraste/link en ficha reportado por axe | Uso de `text-muted/70` o enlace sin subrayado | Usar tokens completos y subrayado en enlaces en texto |

## Autenticación

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| Login redirige a `/admin/login` aún con credenciales | Usuario inactivo (`is_active=false`) o rol inválido | Revisar `user` en DB; el guard exige `is_active` y rol `owner`/`admin` |
| `pnpm db:seed` dice que el owner ya existe | Email ya registrado | Si es correcto, iniciar sesión; si hay que resetear, hacerlo con procedimiento seguro en desarrollo |
| Sesiones no persisten entre orígenes | `localhost` vs `127.0.0.1` | Usar un solo origen (`http://localhost:3000`) y revisar `trustedOrigins` |

## Errores históricos

Ver [docs/logs/errores.md](../../logs/errores.md) para el detalle de
ERR-001..ERR-029, incluidos CRLF en Windows, `cacheComponents` en `/admin`,
orígenes de Better Auth, formularios duplicados en transiciones y errores de
Postgres envueltos por Drizzle.
