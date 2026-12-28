# F4.1 — Subida directa de fotos JPG en el admin

- **Fecha:** 2026-12-27
- **Estado:** implementado y verificado en `feat/admin-jpg-upload`.
- **Requisitos:** [requisitos-subida-imagenes-jpg.md](../00-discovery/requisitos-subida-imagenes-jpg.md)
  (`SU-01` a `SU-07`).
- **Decisión de arquitectura:** [ADR-0008](../adr/0008-upload-jpg-postgres.md).

## Resultado observable

El administrador sube una foto JPG directamente desde `/admin/productos/[id]`,
sin pegar URLs. Si la foto es muy grande o pesada, el servidor la redimensiona
y comprime antes de guardarla; la imagen queda visible en el admin, servida por
`/api/media/[id]`, y se renderiza en la ficha y el catálogo con `next/image`.

## Criterios y cambios implementados

| Requisito | Implementación | Tests principales |
| --- | --- | --- |
| SU-01 Formulario | `src/components/admin/image-upload-form.tsx` con archivo JPG, alt, principal, estados pending/éxito/error; integrado en `src/app/admin/(protected)/productos/[id]/page.tsx`. URL manual movida a “Agregar por URL (avanzado)”. | `e2e/admin-crud.spec.ts` (subida y URL manual) |
| SU-02 Auth/límites | `uploadImageAction` en `productos/actions.ts`: `requireAdminUser()`, `consumeRateLimit` bucket `admin-image-upload` con `ADMIN_IMAGE_UPLOAD_RATE_LIMIT` (20/60 s), `experimental.serverActions.bodySizeLimit: "6mb"` en `next.config.ts`. | unit/gates; e2e admin autenticado |
| SU-03 Validación JPG | `src/lib/admin/image-upload.ts`: MIME `image/jpeg`/`image/jpg`, firma mágica `ff d8 ff`, tamaño ≤ 5 MB, `sharp.metadata().format === "jpeg"`, `limitInputPixels` 40 M, rechazo de SVG/PNG/MIME falso/corrupto/vacío. | `src/lib/admin/image-upload.test.ts` (5 tests) |
| SU-04 Compresión | `sharp().rotate().resize({ width: 1600, height: 2000, fit: "inside", withoutEnlargement: true }).jpeg({ quality: needsCompression ? 80 : 88, mozjpeg: true, progressive: true })`; umbral de peso 350 KB; mensaje con dimensiones y tamaño original → final. | `image-upload.test.ts` (redimensión 2400×3000 → 1600×2000 y compresión de ruido >350 KB) |
| SU-05 Persistencia/servido | Migración `drizzle/0003_tiny_dracula.sql`: `mime_type text`, `data bytea`, checks de MIME/consistencia; `createUploadedImage` guarda `storage_key` lógico `products/<slug>/<uuid>.jpg`, `url=/api/media/<uuid>`; `GET /api/media/[id]` sirve bytes con caché inmutable y `nosniff`, 404 para UUID inválido/inexistente. | `admin.integration.test.ts` (fila bytea/url/auditoría), e2e (fetch JPEG + sharp metadata) |
| SU-06 Catálogo/admin | `getAdminProductDetail` y `loadImageForUpdate` excluyen `data` para no cargar binarios; tarjeta con miniatura `ProductImage`, marca “JPG subido”; principal/reordenar/eliminar intactos; `next/image` optimiza la ruta `/api/media/...` en ficha pública. | `e2e/admin-crud.spec.ts` (subida, principal, imagen pública cargada, archivo inválido rechazado) |
| SU-07 Calidad/docs | Dependencia directa `sharp@0.35.6` (ya presente vía Next) justificada en ADR-0008; documentación, plan y bitácora actualizados. | Todos los gates |

## Seguridad

- Solo un admin activo puede subir; nunca se confía en el MIME/extensión del
  cliente (se valida firma mágica y decodificación real).
- No se aceptan SVG ni archivos arbitrarios; se re-encodea siempre para
  eliminar EXIF/metadatos.
- Límite de tamaño en cliente (5 MB), Server Action (6 MB) y rate limit (20/min)
  por actor + IP.
- `audit_log` guarda solo metadatos (`image.upload`), nunca el binario.
- `data`/`mime_type` tienen checks de consistencia en Postgres; el servido
  responde `X-Content-Type-Options: nosniff` y caché inmutable.

## Evidencia de verificación

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm build`.
- `pnpm test` (**73**; 5 nuevos de `image-upload`).
- `pnpm test:integration` (**53**; persistencia bytea/auditoría).
- `CI=1 pnpm test:e2e` (**64**; subida JPG real, compresión 1600×2000, servido
  `/api/media`, render público, rechazo de archivo falso y 404 de media).
- `CI=1 pnpm test:a11y` (**9**).
- `pnpm test:design` (**11**).
- `pnpm test:lighthouse` (4 URLs; JS 177.6 / 175.2 / 173.5 / 169.7 KB;
  performance 95/98/100/100; LCP 2.80/2.25/1.44/0.92 s; CLS 0).
- `pnpm audit --prod --audit-level=high` sin vulnerabilidades conocidas.

## Pendientes/riesgos

- **Almacenamiento:** los bytes viven en Postgres (`bytea`); si el catálogo
  crece mucho conviene migrar a UploadThing/CDN con `UPLOADTHING_TOKEN`. El
  `storage_key` ya está preparado para esa migración.
- **Formatos:** hoy solo JPG/JPEG por pedido explícito; PNG/WebP se rechazan
  (ADR-0008).
- **Formato de imagen:** el compresor no genera miniaturas AVIF/WebP propias;
  `next/image` sigue optimizando la respuesta JPEG para cada tamaño.
- **UAT móvil real** y pendientes del plan (Q-20/Q-22, Q-15/Q-16, Q-10,
  staging/ZAP/release); Q-30/Nano Banana diferida.
