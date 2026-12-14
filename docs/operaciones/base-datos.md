# Base de datos y autenticación — SESGO PERFUM

> Runbook operativo de F2. No contiene secretos: solo indica dónde están y qué
> comandos se ejecutan. Las credenciales viven en `.env.local` (local) o en las
> variables del deploy (Vercel/Neon).

## Entornos

| Entorno | Motor | Base | Uso |
| --- | --- | --- | --- |
| Local | PostgreSQL 16 | `sesgo_perfum_dev` | Desarrollo diario |
| Local/test | PostgreSQL 16 | `sesgo_perfum_test` | `pnpm test:integration` |
| CI | PostgreSQL 16 (service) | `sesgo_perfum` | Job descartable |
| Producción | Neon (Postgres) | la del proyecto | Deploy en Vercel |

Variables: `DATABASE_URL` (aplicación), `TEST_DATABASE_URL` (tests),
`BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `SEED_ADMIN_EMAIL`,
`SEED_ADMIN_PASSWORD`. Ver `.env.example`.

## Puesta en marcha local

1. Postgres 16 escuchando en `127.0.0.1:5432`.
2. Rol de aplicación y bases creadas (una sola vez):

   ```sql
   CREATE ROLE sesgo_app LOGIN PASSWORD '<password>';
   CREATE DATABASE sesgo_perfum_dev OWNER sesgo_app;
   CREATE DATABASE sesgo_perfum_test OWNER sesgo_app;
   ```

3. Extensiones en cada base (la migración las vuelve a pedir con
   `IF NOT EXISTS`):

   ```sql
   CREATE EXTENSION IF NOT EXISTS unaccent;
   CREATE EXTENSION IF NOT EXISTS pg_trgm;
   ```

4. Completar `.env.local` a partir de `.env.example`.
5. Aplicar migraciones y seed:

   ```bash
   pnpm db:migrate
   pnpm db:seed
   ```

El seed es idempotente: usa `ON CONFLICT DO NOTHING` por slug/SKU y solo inserta
las FAQ si la tabla está vacía. Si `SEED_ADMIN_EMAIL` o `SEED_ADMIN_PASSWORD`
están vacíos, crea el catálogo pero no el owner.

## Migraciones

```bash
pnpm db:generate   # genera SQL en drizzle/ a partir del esquema
pnpm db:migrate    # aplica migraciones pendientes
pnpm db:studio     # inspección visual (opcional)
```

Reglas:

- Revisar el SQL generado antes de aplicarlo; a mano solo se agregan cosas que
  Drizzle no expresa (extensiones, `CHECK`, índices con `lower()`).
- Toda migración se prueba primero en `sesgo_perfum_test` y después en dev.
- En producción se aplica con `pnpm db:migrate` usando la `DATABASE_URL` del
  deploy, antes de levantar la versión nueva.
- Nunca usar `db:push` contra producción.

## Autenticación

- Better Auth con email + contraseña; registro público deshabilitado
  (`disableSignUp`). Los usuarios se crean por seed o invitación del owner.
- El owner inicial se crea con `pnpm db:seed` y las variables `SEED_ADMIN_*`.
- Campos `role` (`owner`/`admin`) e `isActive` no se aceptan desde el cliente.
- `/admin` redirige a `/admin/login` sin sesión y está marcado `noindex`.

## Tests

```bash
pnpm test:integration   # constraints y cascadas contra Postgres real
pnpm test:e2e           # login, logout, redirección y axe
```

`src/db/schema.integration.test.ts` trunca las tablas antes de cada caso: nunca
apuntar `TEST_DATABASE_URL` a una base con datos reales. En CI puede compartir
la base del job porque el runner es efímero.

## Respaldo y recuperación

Pendiente para F7 (`backups.md`). Mientras tanto, Neon ofrece point-in-time
recovery; no ejecutar pruebas destructivas contra producción.
