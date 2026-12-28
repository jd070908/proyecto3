# Persistencia del catálogo y transferencia local → Neon

- **Fecha:** 2026-12-28
- **Estado:** proyecto Neon vinculado y catálogo actual importado en la rama
  `production`; pendiente configurar `DATABASE_URL` en Vercel Production y
  verificar smoke tests remotos.
- **Relacionados:** [modelo-datos.md](../00-discovery/modelo-datos.md),
  [base-datos.md](../operaciones/base-datos.md),
  [deploy.md](../operaciones/deploy.md),
  [backups.md](../operaciones/backups.md).

## Contexto

La aplicación ya tenía el esquema Drizzle (12 tablas), 5 migraciones y el
catálogo conectado a Postgres local (`sesgo_perfum_dev`). En Vercel el
filesystem es efímero y la base local no existe, así que el despliegue necesita
una base persistente externa (Neon, según el stack aprobado) y trasladar el
catálogo actual sin perder marcas, familias, productos, variantes, imágenes,
logos ni FAQs.

## Resultado observable

1. `pnpm db:export-catalog` genera un respaldo JSON local en `backups/`
   (ignorado por Git) con marcas, familias, productos, variantes, imágenes
   (incluidos bytes subidos a Postgres), logos de marca y FAQs.
2. `pnpm db:import-catalog` valida el archivo con Zod y lo importa en una base
   destino migrada mediante una transacción, sin tocar usuarios, sesiones,
   auditoría ni intents; rechaza un destino con datos salvo `--replace`.
3. El catálogo actual quedó respaldado en
   `backups/catalogo-local-2026-12-28T22-50-47-364Z.json` (4 marcas, 6 familias,
   10 productos, 28 variantes, 14 imágenes incluyendo 1 subida en `bytea`, y 10
   FAQs). El archivo está ignorado por Git.
4. Proyecto Neon `old-waterfall-01745349` (organización
   `org-orange-unit-12754086`, rama `production`) vinculado con `neon init`
   usando el agente `opencode`: escribió `.neon`, `neon.ts`, instaló skills/MCP
   y pobló `.env.local` (ignorado por Git). Se aplicaron las 5 migraciones, se
   importó el respaldo y se creó el owner con `pnpm db:create-owner`; el `build`
   de Next.js ya consulta Neon correctamente.
5. Datos confirmados en Neon: **4 marcas, 6 familias, 10 productos, 28
   variantes, 14 imágenes (1 con bytes en `bytea`), 10 FAQs, 1 owner y 5
   migraciones**.

## Implementación

| Área | Cambio |
| --- | --- |
| Lógica de transferencia | `src/lib/catalog/transfer.ts`: esquema Zod versionado (`CATALOG_TRANSFER_VERSION = 1`), validación de conteos, referencias y consistencia de imágenes/logos, `exportCatalog` en transacción, `importCatalog` transaccional con `--dry-run`, bloqueo si el destino no está vacío y `--replace` explícito. |
| Exportación | `scripts/export-catalog.ts` + `pnpm db:export-catalog`: lee `DATABASE_URL`, escribe JSON con imágenes/logos en base64, imprime conteos y host sin credenciales. |
| Importación | `scripts/import-catalog.ts` + `pnpm db:import-catalog`: lee `PRODUCTION_DATABASE_URL` desde `.env.production.local` o entorno, verifica que el esquema exista, bloquea destinos locales salvo `--allow-local-target` (solo pruebas), soporta `--dry-run` y `--replace`. |
| Seguridad | El export no incluye `user`, `account`, `session`, `verification`, `audit_log` ni `order_intents`; nunca imprime URLs con contraseña; `backups/` está en `.gitignore`. El archivo sí contiene datos del catálogo e imágenes: tratarlo como confidencial y no commitearlo. |
| Pruebas | Unitarios `transfer.test.ts` (3): esquema válido, conteos incoherentes, referencias/base64/consistencia. Integración `transfer.integration.test.ts` (2): round-trip completo con bytes de imagen/logo, preservación de usuario, bloqueo sin `--replace`, reemplazo y rechazo de archivo manipulado sin tocar destino. |

## Verificación

- `pnpm test`: **89 tests** ✅
- `pnpm test:integration`: **56 tests** ✅
- Exportación real local: 4 marcas, 6 familias, 10 productos, 28 variantes, 14
  imágenes, 10 FAQs; respaldo `backups/catalogo-local-2026-12-28T22-50-47-364Z.json`.
- Importación de prueba contra `sesgo_perfum_test`: `--dry-run`, `--replace`
  exitoso y rechazo correcto sin `--replace`; el archivo no contiene usuarios ni
  auditoría.

## Pendientes

- Configurar `DATABASE_URL` de la rama `production` de Neon en las variables de
  entorno **Production** de Vercel (y `BETTER_AUTH_URL`,
  `NEXT_PUBLIC_SITE_URL`, `BETTER_AUTH_SECRET`, `SEED_ADMIN_*` no se usan en
  runtime). No hay credenciales de Vercel en este entorno.
- Verificar smoke tests contra el deploy (`/api/health`, `/catalogo`, `/marcas`,
  `/admin`), y confirmar backup/PITR en Neon.
- Para desarrollo local y e2e se recomienda una rama Neon `dev`/`test`
  (`neon checkout dev --create`); `.env.local` quedó apuntando a la rama
  `production` como hace `neon init` por defecto, por lo que correr e2e local
  modificaría la base de producción si no se cambia antes de rama.
- El owner de producción se creó con las variables `SEED_ADMIN_*` de
  `.env.local`; se recomienda cambiar la contraseña a una exclusiva de
  producción cuando se configure el dominio/acceso real y rotar
  `BETTER_AUTH_SECRET` por entorno.
