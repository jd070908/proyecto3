# Feature F3 — CRUD administrativo del catálogo

- **Fase:** F3
- **Estado:** completada
- **Fecha:** 2026-12-14
- **Rama:** `feat/f3-admin-crud` (integrada a `develop` en `266cfdc`)

## Resultado observable

Un usuario autenticado con rol `owner` o `admin` gestiona desde `/admin` marcas,
familias olfativas, preguntas frecuentes y productos con variantes e imágenes;
toda mutación revalida sesión/rol en el servidor, se audita y respeta los
invariantes del modelo.

## Actor

Administrador (`owner` o `admin` activo). El público no ve el acceso.

## Criterios de aceptación

- **RF-18/RF-19** — Sin sesión válida, `/admin/*` redirige al login y cada
  Server Action revalida sesión, `isActive` y rol en el servidor.
- **RF-20/RF-21** — Crear y editar perfumes con datos, notas, marca, familia,
  variantes e imágenes; bloqueo optimista por `version`.
- **RF-22** — Archivar conserva historial; borrar definitivamente exige el slug
  exacto y elimina variantes e imágenes en cascada.
- **RF-23** — Zod valida en el borde precios, stock, slugs, SKUs y demás campos;
  los errores se muestran por campo y no persisten.
- **RF-24/RF-25** — CRUD de marcas y familias con nombre/slug únicos; no se
  borran si tienen productos.
- **RF-27** — Crear, editar, reordenar, marcar principal y eliminar imágenes
  (metadatos; la subida real queda en F4.1).
- **RF-28** — Publicar, despublicar y archivar; publicar exige ≥ 1 imagen y ≥ 1
  variante activa con precio > 0.
- **RF-29** — FAQ con alta, edición, orden y estado publicado/oculto.
- **RF-30** — Cada mutación registra `audit_log` en la misma transacción con
  actor, acción, entidad y diff.

## No objetivos de F3

- Subida real de archivos a UploadThing (F4.1).
- Catálogo público con filtros y ficha (F4).
- Gestión de múltiples administradores desde la UI (RF-39, Could).

## Diseño de test

| Nivel | Test | Qué prueba |
| --- | --- | --- |
| Unit | `src/lib/admin/schemas.test.ts` | Schemas Zod y helpers de slug/precio/notas |
| Unit | `src/lib/admin/access.test.ts` | Regla pura de autorización |
| Integración | `src/db/schema.integration.test.ts` | Constraints, cascadas y unicidad |
| Integración | `src/lib/admin/admin.integration.test.ts` | CRUD, auditoría, rollback, bloqueo optimista, publicación, imágenes y consultas |
| E2E | `e2e/admin.spec.ts` | Redirección, login inválido/válido, logout y axe |
| E2E | `e2e/admin-crud.spec.ts` | CRUD de marca/familia/producto, variantes, imágenes, publicación, archivado, borrado, FAQ y axe |

## Casos borde

- Falla la auditoría (actor inexistente) → rollback total.
- Dos ediciones con la misma versión → conflicto sin pisar datos.
- Última variante publicable o última imagen de un producto publicado → no se
  puede eliminar/dejar inválida.
- Marca/familia con productos → rechazo por FK y mensaje amigable.
- Formularios duplicados durante la transición de rutas en Playwright
  (ERR-023) → locators acotados al formulario.

## Evidencia

- [x] `pnpm format:check`
- [x] `pnpm lint`
- [x] `pnpm typecheck`
- [x] `pnpm test` (30 tests al cerrar F3)
- [x] `pnpm test:integration` (28 tests al cerrar F3)
- [x] `pnpm build`
- [x] `pnpm test:e2e` (10 tests al cerrar F3)
- [x] Bitácora y errores actualizados (ERR-022, ERR-023)
