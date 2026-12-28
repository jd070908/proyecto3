# Requisitos — Subida directa de fotos JPG en el admin

- **Fecha:** 2026-12-27
- **Estado:** implementado en `feat/admin-jpg-upload`.
- **Alcance:** formulario de subida JPG en `/admin/productos/[id]`, validación y
  compresión en servidor, almacenamiento persistente de la imagen y servido
  público mediante `next/image`.
- **ADR:** [ADR-0008](../adr/0008-upload-jpg-postgres.md).
- **Relacionados:** [activos e imágenes](activos-imagenes.md),
  [plan funcional](plan-funcional.md), [seguridad](../operaciones/seguridad.md).

## Resultado observable

En la sección **Imágenes** de la edición de un producto, el administrador elige
una foto **JPG/JPEG** de su dispositivo, escribe el texto alternativo y puede
marcarla como principal. Al enviarla, el servidor valida que sea un JPG real,
la redimensiona/comprime si hace falta y la guarda; la tarjeta de imagen se
actualiza con vista previa, la URL `/api/media/<uuid>` responde el JPEG y el
catálogo/ficha lo muestran con `next/image`. La opción anterior de URL manual
sigue disponible como alternativa avanzada.

## Requisitos

| ID | Requisito | Criterio de aceptación |
| --- | --- | --- |
| SU-01 | Formulario de subida | `/admin/productos/[id]` muestra en Imágenes un formulario “Subir foto JPG” con `<input type="file" accept="image/jpeg,.jpg,.jpeg" required>`, texto alternativo obligatorio (3–200 caracteres), checkbox de imagen principal, estado de carga “Subiendo y optimizando…” y mensajes de éxito/error accesibles. La URL manual queda en un `<details>` “Agregar por URL (avanzado)”. |
| SU-02 | Autorización y límites | La Server Action exige `requireAdminUser()` (sesión y rol activos), aplica rate limit por actor+IP (20/min) y acepta peticiones de hasta 6 MB en `next.config.ts`; el archivo máximo es 5 MB. |
| SU-03 | Validación estricta de JPG | Se acepta únicamente `image/jpeg`/`image/jpg` con firma mágica `FF D8 FF`, formato JPEG real decodificable por sharp y píxeles dentro del límite; se rechazan SVG, PNG/WebP, MIME falso, archivos corruptos, vacíos y mayores a 5 MB con errores claros en español. |
| SU-04 | Compresión y re-encode | Con sharp se elimina EXIF, se aplica orientación, se redimensiona a máximo 1600×2000 px y se re-encodea a JPEG progresivo/mozjpeg (calidad 80 si supera 350 KB o dimensiones; 88 si no). El mensaje de éxito indica dimensiones y, si se optimizó, tamaño original → final. |
| SU-05 | Persistencia y servido | Los bytes se guardan en `product_images.data` (`bytea`) con `mime_type = 'image/jpeg'` y `storage_key` lógico `products/<slug>/<uuid>.jpg` (migración `0003`, checks de consistencia). `GET /api/media/[id]` sirve el JPEG con `Content-Type: image/jpeg`, `Cache-Control: immutable` y `X-Content-Type-Options: nosniff`; un UUID inválido/inexistente responde 404. |
| SU-06 | Integración con catálogo y admin | La tarjeta de imagen muestra miniatura, URL y marca “JPG subido”; marcar principal/reordenar/eliminar funcionan igual que antes; al marcar la subida como principal, la ficha pública y las tarjetas del catálogo la renderizan con `next/image`. Cada subida registra auditoría `image.upload` sin binario. |
| SU-07 | Calidad y pruebas | Tests unitarios de validación/compresión, integración de persistencia/auditoría y e2e de subida, compresión, servido y render público; se actualizan documentación y runbooks; pasan format, lint, typecheck, unit, integration, e2e, a11y, design, Lighthouse y audit. |

## No objetivos

- Cambiar el checkout, catálogo, auth o modelo de productos.
- Aceptar SVG o formatos distintos de JPG/JPEG en esta iteración.
- Integrar UploadThing mientras no exista `UPLOADTHING_TOKEN`; se deja como
  evolución documentada en ADR-0008.
- Edición/crop interactivo en el navegador.
