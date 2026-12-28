# Base de datos y autenticación — SESGO PERFUM

> Runbook operativo de F2–F4. No contiene secretos: solo indica dónde están y
> qué comandos se ejecutan. Las credenciales viven en `.env.local` (local) o en
> las variables del deploy (Vercel/Neon).

## Entornos

| Entorno | Motor | Base | Uso |
| --- | --- | --- | --- |
| Local | PostgreSQL 16 | `sesgo_perfum_dev` | Desarrollo diario |
| Local/test | PostgreSQL 16 | `sesgo_perfum_test` | `pnpm test:integration` |
| CI | PostgreSQL 16 (service) | `sesgo_perfum` | Jobs descartables |
| Producción | Neon (Postgres) | la del proyecto | Deploy en Vercel |

Variables de ejecución: `DATABASE_URL` (aplicación), `TEST_DATABASE_URL`
(tests), `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_SITE_URL`,
`NEXT_PUBLIC_WHATSAPP_PHONE`. Solo para el seed local/test:
`SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` (≥ 10 caracteres). Ver `.env.example`.

## Puesta en marcha local

1. Postgres 16 escuchando en `127.0.0.1:5432`.
2. Rol de aplicación y bases creadas (una sola vez):

   ```sql
   CREATE ROLE sesgo_app LOGIN PASSWORD '<password>';
   CREATE DATABASE sesgo_perfum_dev OWNER sesgo_app;
   CREATE DATABASE sesgo_perfum_test OWNER sesgo_app;
   ```

3. Extensiones en cada base (las migraciones las vuelven a pedir con
   `IF NOT EXISTS`):

   ```sql
   CREATE EXTENSION IF NOT EXISTS unaccent;
   CREATE EXTENSION IF NOT EXISTS pg_trgm;
   ```

4. Completar `.env.local` a partir de `.env.example`.
5. Aplicar migraciones y, si se quiere demo, seed:

   ```bash
   pnpm db:migrate
   pnpm db:seed
   ```

El seed es idempotente: usa `ON CONFLICT DO NOTHING` por slug/SKU/storage key y
solo inserta las FAQ si la tabla está vacía. Si `SEED_ADMIN_EMAIL` o
`SEED_ADMIN_PASSWORD` están vacíos, crea el catálogo pero no el owner. Si la
contraseña tiene menos de 10 caracteres, el seed falla con un mensaje claro
(Zod) y no toca el owner; la app y el build no se ven afectados.

## Migraciones

```bash
pnpm db:generate   # genera SQL en drizzle/ a partir del esquema
pnpm db:migrate    # aplica migraciones pendientes
pnpm db:studio     # inspección visual (opcional)
```

Migraciones actuales:

| Archivo | Contenido |
| --- | --- |
| `drizzle/0000_stiff_tarantula.sql` | Extensiones, enums, tablas, FKs, CHECKs e índices base |
| `drizzle/0001_search_indexes.sql` | `immutable_unaccent`, `immutable_search_text`, índices GIN trigram en nombres de productos/marcas e índice de orden de publicados |
| `drizzle/0002_cloudy_johnny_storm.sql` | Tabla `order_intents` (intents agregados sin datos personales) |
| `drizzle/0003_tiny_dracula.sql` | `product_images.data bytea` + `mime_type` con checks para fotos JPG subidas |
| `drizzle/0004_sloppy_black_widow.sql` | `brands.logo_data bytea` + `logo_mime_type` con checks para isotipos WebP subidos |

Reglas:

- Revisar el SQL generado antes de aplicarlo; a mano solo se agregan cosas que
  Drizzle no expresa (extensiones, `CHECK`, funciones SQL, índices con
  `lower()`/`unaccent()`). Para SQL manual usar:
  `pnpm drizzle-kit generate --custom --name=<nombre>`.
- Toda migración se prueba primero en `sesgo_perfum_test` y después en dev.
- **El build de la app consulta la base** (`generateStaticParams` de
  `/perfumes/[slug]` y `sitemap.xml`): hay que migrar antes de `pnpm build`.
  No hace falta seed para build/e2e; el catálogo vacío se maneja con un slug
  placeholder y el sitemap solo publica home/catálogo.
- En producción se aplica con `pnpm db:migrate` usando la `DATABASE_URL` del
  deploy, antes de levantar la versión nueva.
- Nunca usar `db:push` contra producción.
- No editar una migración ya aplicada en remoto; si hace falta corregir,
  agregar una nueva migración.

## Transferencia del catálogo local a producción (Neon)

La base local (`127.0.0.1/sesgo_perfum_dev`) no existe en Vercel: para que el
despliegue no pierda datos, la app debe conectarse a un Postgres persistente
(Neon) mediante `DATABASE_URL` en Production y el catálogo actual debe migrarse
una vez. El procedimiento es:

1. **Crear el proyecto/rama de producción en Neon** y copiar su connection
   string (`postgresql://...neon.tech/...?sslmode=require`).
2. **Guardar el destino fuera de Git:** crear `.env.production.local` (ignorado
   por `.gitignore`) con:

   ```dotenv
   PRODUCTION_DATABASE_URL="postgresql://...neon.tech/...?...sslmode=require"
   ```

   No commitear este archivo; el script de importación no imprime la contraseña.
3. **Aplicar migraciones a Neon** antes del primer build/despliegue y nunca con
   `db:push`:

   ```powershell
   $env:DATABASE_URL = "<connection-string-de-neon>"
   pnpm db:migrate
   ```

   En bash: `DATABASE_URL="<connection-string>" pnpm db:migrate`.
4. **Exportar el catálogo local** a un JSON versionado en `backups/` (ignorado
   por Git):

   ```bash
   pnpm db:export-catalog
   pnpm db:export-catalog -- --output backups/catalogo-local.json
   ```

   Incluye marcas, familias, productos, variantes, imágenes (bytes subidos en
   base64), logos de marca y FAQs. **No** incluye `user`, `account`, `session`,
   `verification`, `audit_log` ni `order_intents`. El archivo contiene datos del
   negocio: tratarlo como confidencial y no commitearlo.
5. **Previsualizar e importar** en Neon (el script valida el JSON con Zod,
   verifica consistencia de referencias/conteos y corre en una transacción):

   ```bash
   pnpm db:import-catalog -- --input backups/catalogo-local.json --dry-run
   pnpm db:import-catalog -- --input backups/catalogo-local.json --replace
   ```

   `--replace` es obligatorio si el destino ya tiene catálogo/FAQs y solo
   reemplaza las tablas de catálogo/FAQs; no toca usuarios, sesiones, auditoría
   ni intents. `--allow-local-target` existe únicamente para pruebas locales
   controladas (`sesgo_perfum_test`).
6. **Crear el owner de producción** con `pnpm db:create-owner` cargando
   `DATABASE_URL`, `SEED_ADMIN_EMAIL` y `SEED_ADMIN_PASSWORD` desde el entorno
   seguro (no desde Git). Este comando ejecuta solo `seedOwner` (no vuelve a
   insertar el catálogo demo ni toca el catálogo importado); es idempotente por
   email y conviene usar una contraseña distinta a la local.
7. **Configurar `DATABASE_URL` de Neon en Vercel** (Production y, si aplica,
   Preview/Staging con su propia rama) y ejecutar los smoke tests de
   [deploy.md](deploy.md). Los datos quedan en Neon, no en el filesystem del
   deploy.

## Autenticación

- Better Auth con email + contraseña; registro público deshabilitado
  (`disableSignUp`). Los usuarios se crean por seed o invitación del owner.
- Tablas: `user`, `session`, `account`, `verification`. `role` (`owner`/`admin`)
  e `is_active` viven en `user`, no se aceptan desde el cliente y tienen
  `CHECK`/defaults en la base.
- El owner inicial se crea con `pnpm db:seed` y las variables `SEED_ADMIN_*`.
- `/admin` redirige a `/admin/login` sin sesión y está marcado `noindex`.
- Cookies de sesión con `HttpOnly`, `SameSite=Lax`, `Path=/` y `Secure` bajo
  HTTPS; prefijo `sesgo-perfum`. `document.cookie` no puede leerlas.
- Rate limit: wrapper de aplicación 20 req/60 s por IP en `/api/auth/*` y reglas
  Better Auth (login 5/60 s; registro/cambios sensibles 3/60 s). El bypass de
  Playwright solo se honra con `APP_ENV=test` y `AUTH_E2E_DISABLE_RATE_LIMIT=1`;
  no usar esa bandera en producción.
- `src/db/client.ts`, `src/lib/env.server.ts`, `src/lib/auth.ts` y
  `src/lib/session.ts` son `server-only`; las consultas se agrupan en módulos de
  dominio (`src/db/health.ts`, `src/lib/*/queries.ts`, `src/lib/admin/*`).

## Caché y datos públicos

- `/catalogo` y sus filtros consultan la base en cada request dentro de
  `<Suspense>`; no requieren invalidación.
- La ficha `/perfumes/[slug]` y `/sitemap.xml` usan `use cache` con
  `cacheLife("hours")` y `cacheTag("catalog")`. Las Server Actions de admin
  llaman a `updateTag("catalog")` tras cada mutación exitosa.
- `src/proxy.ts` consulta la base a través de `isPublishedProductSlug` para
  devolver 404 HTTP real en slugs no publicados/inexistentes.

## Tests

```bash
pnpm test:integration   # constraints, auditoría, catálogo y cascadas contra Postgres real
pnpm test:e2e           # auth, admin, catálogo, filtros, búsqueda, ficha, SEO y axe
```

`src/db/schema.integration.test.ts`, `src/lib/admin/admin.integration.test.ts`
y `src/lib/catalog/catalog.integration.test.ts` truncan las tablas antes de cada
caso: nunca apuntar `TEST_DATABASE_URL` a una base con datos reales. En CI
puede compartir la base del job porque el runner es efímero; los jobs ejecutan
`pnpm db:migrate` antes de `pnpm build` y `pnpm test:e2e`.

## Respaldo y recuperación

Pendiente para F7 (`backups.md`). Mientras tanto, Neon ofrece point-in-time
recovery; no ejecutar pruebas destructivas contra producción.
