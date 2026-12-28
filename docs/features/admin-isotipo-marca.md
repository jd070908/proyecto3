# Isotipo de marca con subida directa en el admin

- **Fecha:** 2026-12-27
- **Estado:** implementado en `feat/admin-fragrantica-autocomplete-brand-logo`.
- **Requisitos:** [requisitos-isotipo-marca.md](../00-discovery/requisitos-isotipo-marca.md)
  (`IM-01..IM-07`).
- **ADR:** [ADR-0009](../adr/0009-isotipo-marca-postgres.md).
- **Relacionados:** [ADR-0008](../adr/0008-upload-jpg-postgres.md),
  [f4-1-subida-imagenes-jpg.md](f4-1-subida-imagenes-jpg.md),
  [admin.md](../ideas/03-idea-desarrollada/admin.md).

## Resultado observable

Al crear o editar una marca en `/admin/marcas`, el administrador puede elegir un
isotipo PNG, WebP o JPG (máximo 2 MB) y guardarlo junto con la marca. El servidor
lo valida, lo convierte a WebP de hasta 512×512 conservando transparencia y lo
guarda en Postgres; `/api/brand-logo/<uuid>` lo sirve con caché inmutable y el
home lo muestra en la tarjeta de la marca con `next/image` (`object-contain`).
Si no hay isotipo subido, el home mantiene el fallback estático por slug o el
nombre de la marca.

## Diseño implementado

| Área | Cambio |
| --- | --- |
| Esquema | Migración `0004_sloppy_black_widow.sql`: `brands.logo_data bytea`, `brands.logo_mime_type text`, CHECK de MIME `image/webp` y CHECK de consistencia data/mime. |
| Procesamiento | `src/lib/admin/brand-logo-upload.ts`: acepta `image/png`, `image/webp`, `image/jpeg`; rechaza SVG/GIF/MIME falso/corruptos/vacíos/> 2 MB; valida con `sharp` (`limitInputPixels` 20 MP), aplica orientación, redimensiona dentro de 512×512, conserva alfa, re-encodea WebP q88 y elimina metadatos. |
| Dominio | `createBrand` y `updateBrand` reciben `BrandLogoInput` opcional; el archivo tiene prioridad sobre `logoUrl`; al reemplazar por URL manual se limpian bytes; auditoría con `uploadedLogo` y `logoBytes` sin binario. |
| Servido | `GET /api/brand-logo/[id]` valida UUID, responde 404 si falta o no hay bytes y 200 `image/webp` con `Cache-Control: public, max-age=31536000, immutable` y `X-Content-Type-Options: nosniff`. |
| Admin | `brandFields` agrega `logoFile` con `accept` PNG/WebP/JPG; `EntityForm` soporta `type: "file"` y `encType="multipart/form-data"` cuando hay archivos; las acciones de marca exigen `requireAdminUser()` y aplican rate limit 20/min por actor+IP; la edición muestra preview con `<ProductImage>` y permite reemplazar el archivo. |
| Home y consultas | `listBrandCatalogSummaries` devuelve `logoUrl` sin cargar el binario; `getUploadedBrandLogoById` lee bytes/mime para la ruta pública; el home usa `brand.logoUrl ?? getBrandLogoUrl(brand.slug)`; `getBrandById` y `deleteBrand` seleccionan columnas explícitas para no leer `logo_data` innecesariamente. |

## Pruebas y evidencia

- **Unitarios:** `src/lib/admin/brand-logo-upload.test.ts` (5): PNG con alfa →
  WebP, redimensión 1200×900 → 512×384, compresión de JPG pesado, rechazo de
  SVG/MIME falso/GIF/corrupto y de vacío/> 2 MB.
- **Componente:** `src/components/admin/entity-form.test.tsx`: render de campo
  `file` con `accept` y flujo de investigación.
- **Integración:** `src/lib/admin/admin.integration.test.ts` crea marca con
  isotipo, verifica bytes/mime/URL interna/auditoría y lectura por
  `getUploadedBrandLogoById`; `src/lib/catalog/catalog.integration.test.ts`
  verifica `logoUrl` en el resumen de marcas y lectura de bytes. Total: 54.
- **E2E:** `e2e/admin-crud.spec.ts` crea una marca con PNG 800×800, verifica
  redirección, preview `/api/brand-logo/<uuid>`, respuesta 200 `image/webp`
  inmutable, WebP 512×512 con alfa y limpieza del fixture. Total e2e: 66.
- **Gates:** `pnpm test` (86), `pnpm test:integration` (54),
  `CI=1 pnpm test:e2e` (66), `CI=1 pnpm test:a11y` (9),
  `CI=1 pnpm test:design` (11), `pnpm test:lighthouse` (4 URLs; JS 178.4 /
  176.1 / 174.4 / 170.6 KB, todos ≤ 180 KB; performance 95/98/100/99; LCP
  2819/2357/1463/927 ms; TBT 63/58/21/99 ms; CLS 0), `pnpm audit` y build.

## Pendientes y riesgos

- Confirmar formatos/tamaño (PNG/WebP/JPG, 2 MB, 512×512) si el negocio necesita
  isotipos más grandes o SVG (Q-31).
- Los bytes viven en Postgres; si crece el número de marcas o se requiere CDN,
  evaluar UploadThing/CDN manteniendo `logo_url`.
- Los logos estáticos de Afnan/Armaf/Lattafa siguen en `public/img/brands/` y
  sirven de fallback; no se migraron a la base en esta iteración.
