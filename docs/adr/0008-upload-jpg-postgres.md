# ADR-0008 — Subida directa de fotos JPG en el admin con compresión y almacenamiento en Postgres

- **Estado:** aceptado
- **Fecha:** 2026-12-27
- **Decisores:** desarrollador + agente (pedido explícito de subida directa de JPG con compresión)

## Contexto

F4.1 estaba bloqueada por la falta de `UPLOADTHING_TOKEN` y de fotos reales. El
panel solo permitía escribir una URL manual de imagen. El desarrollador pidió
agregar en `/admin/productos/[id]` la opción de subir fotos JPG directamente y
comprimirlas si es necesario.

Restricciones existentes:

- El stack aprobado originalmente usaba UploadThing para imágenes.
- No hay token de UploadThing en el entorno local.
- El filesystem de Vercel no es persistente y `public/` no admite escrituras en
  producción.
- Las imágenes se sirven con `next/image`; el catálogo tiene reglas de `alt`
  obligatorio, sin SVG, MIME whitelist, tamaño máximo y re-encode en servidor.
- `sharp@0.35.6` ya estaba en el árbol de dependencias como dependencia de
  `next@16.5.1`; se agregó como dependencia directa para procesar imágenes en
  servidor.

## Decisión

1. **Subida desde el admin:** formulario cliente `ImageUploadForm` dentro de
   `/admin/productos/[id]` con campo de archivo `accept="image/jpeg,.jpg,.jpeg"`,
   texto alternativo obligatorio, opción de imagen principal y estado de
   subida/error. La URL manual queda como opción avanzada plegada.
2. **Validación y compresión en servidor:** `processJpgUpload` (sharp) valida
   MIME JPG/JPEG, firma mágica JPEG, tamaño ≤ 5 MB, formato real decodificable y
   límite de píxeles; elimina EXIF con re-encode, aplica orientación, redimensiona
   a máximo 1600×2000 px y comprime (calidad 80/88, mozjpeg, progresivo) cuando
   supera dimensiones o 350 KB. La Server Action usa
   `experimental.serverActions.bodySizeLimit: "6mb"` y rate limit por actor+IP
   (20/min) además de `requireAdminUser()`.
3. **Almacenamiento:** los bytes JPEG optimizados se guardan en
   `product_images.data` (`bytea`) con `mime_type = 'image/jpeg'`, con checks de
   consistencia (`data` y `mime_type` juntos). La columna lógica `storage_key`
   conserva `products/<slug>/<uuid>.jpg` para una futura migración a
   UploadThing/CDN.
4. **Servido:** `GET /api/media/[id]` devuelve el JPEG almacenado con
   `Content-Type: image/jpeg`, `Cache-Control: public, max-age=31536000, immutable`
   y `X-Content-Type-Options: nosniff`. Las imágenes se muestran con
   `ProductImage`/`next/image` y se borran junto con la fila (cascada del
   producto o `deleteImage`).
5. **Auditoría:** cada subida registra `image.upload` con URL, alt, posición,
   principal, MIME y bytes; nunca guarda el binario en `audit_log`.

## Consecuencias

- **Positivas:** la subida funciona sin credenciales externas y persiste en
  cualquier entorno con la base Postgres (local/CI/Neon/Vercel); se validan
  archivos reales y se reduce el peso antes de guardar; no se añade un token
  secreto al entorno local.
- **Negativas:** las imágenes ocupan espacio en la base y se sirven desde una
  ruta de aplicación; un CDN de objetos (UploadThing) seguirá siendo mejor para
  catálogos grandes. El límite de 5 MB y la compresión están calibrados para
  fotos de producto; no es un gestor de archivos genérico.
- **Neutrales:** la API pública y el contrato de `product_images` se mantienen;
  las filas existentes con URLs locales/https siguen funcionando con
  `data`/`mime_type` nulos.

## Alternativas consideradas

| Alternativa | Por qué se descartó |
| --- | --- |
| UploadThing | Bloqueado por `UPLOADTHING_TOKEN`; no se pueden inventar credenciales ni exigir configuración externa para esta entrega |
| Guardar en `public/uploads` o filesystem local | No persiste en Vercel serverless; se perderían imágenes entre despliegues/instancias |
| Comprimir solo en el navegador | No valida archivos manipulados ni protege el servidor; se necesita validación/re-encode server-side |
| Guardar base64 en `text` | Aumenta ~33% el peso y complica el servido; `bytea` es más eficiente |

## Seguimiento

- [ ] Si se configura `UPLOADTHING_TOKEN`, evaluar migrar el almacenamiento de
      bytes a UploadThing manteniendo `storage_key` y la misma UI.
- [ ] Añadir purga/backup específico de bytes de imágenes si el catálogo crece
      mucho.
- [ ] Confirmar con el negocio si en el futuro se aceptan PNG/WebP además de
      JPG (hoy se rechazan explícitamente).
