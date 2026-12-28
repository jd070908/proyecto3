# Persistencia del catálogo y transferencia local → Neon

- **Fecha:** 2026-12-28
- **Estado:** herramientas de exportación/importación y respaldo local listos;
  conexión real al proyecto Neon y carga del catálogo pendientes de las
  credenciales del desarrollador.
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
4. Cuando exista `PRODUCTION_DATABASE_URL` de Neon, se aplican migraciones y se
   importa el respaldo; el owner se crea con `pnpm db:seed` usando las
   credenciales de producción fuera del repositorio.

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

## Pendiente (bloqueado por credenciales)

- Crear el proyecto Neon o recibir su connection string en
  `.env.production.local` (ignorado por Git) como `PRODUCTION_DATABASE_URL`.
- Aplicar `pnpm db:migrate` contra Neon, ejecutar
  `pnpm db:import-catalog -- --input backups/...` y crear el owner de
  producción con `pnpm db:seed` (credenciales en el entorno, nunca en Git).
- Configurar `DATABASE_URL` de Neon en las variables de Production de Vercel.
- Verificar smoke tests (`/api/health`, `/catalogo`, `/admin` y `/marcas`) y
  confirmar backup/PITR en Neon.
