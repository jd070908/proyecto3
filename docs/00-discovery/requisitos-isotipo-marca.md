# Requisitos — Isotipo de marca con subida directa

- **Fecha:** 2026-12-27
- **Estado:** implementado en `feat/admin-fragrantica-autocomplete-brand-logo`.
- **Alcance:** subida del isotipo/logo al crear o editar una marca, validación y
  normalización en servidor, almacenamiento persistente, preview en admin y
  renderizado en el home con fallback a los logos estáticos.
- **ADR:** [ADR-0009](../adr/0009-isotipo-marca-postgres.md).
- **Relacionados:** [ADR-0008](../adr/0008-upload-jpg-postgres.md),
  [f4-1-subida-imagenes-jpg.md](../features/f4-1-subida-imagenes-jpg.md),
  [activos-imagenes.md](activos-imagenes.md).

## Resultado observable

En `/admin/marcas` (alta) y `/admin/marcas/[id]` (edición), el administrador
selecciona un archivo PNG, WebP o JPG como isotipo, lo envía junto con los datos
de la marca y ve una preview del logo servido por `/api/brand-logo/<uuid>`. En
el home, una marca con productos publicados muestra el logo guardado en la base;
si no tiene uno, conserva el logo estático de Afnan/Armaf/Lattafa o su nombre
como texto.

## Requisitos

| ID | Requisito | Criterio de aceptación |
| --- | --- | --- |
| IM-01 | Campo de subida en admin | Los formularios de alta y edición de marca incluyen `<input type="file" name="logoFile" accept="image/png,image/webp,image/jpeg,.png,.webp,.jpg,.jpeg">` con label e indicación de formatos, tamaño máximo 2 MB y conversión a WebP ≤ 512×512. |
| IM-02 | Validación estricta | La Server Action exige `requireAdminUser()` y rate limit de 20/min por actor+IP. Se aceptan solo imágenes reales PNG, WebP o JPG (MIME + decodificación con `sharp`), no SVG, GIF, archivos falsos, corruptos, vacíos o mayores a 2 MB. |
| IM-03 | Normalización | Con `sharp` se aplica orientación, se redimensiona dentro de 512×512 sin agrandar, se conserva canal alfa, se re-encodea a WebP calidad 88 y se eliminan metadatos. |
| IM-04 | Persistencia y servido | Los bytes se guardan en `brands.logo_data` (`bytea`) con `logo_mime_type = 'image/webp'` (migración 0004) y `logo_url = /api/brand-logo/<uuid>`. `GET /api/brand-logo/[id]` responde `image/webp` con caché inmutable y `nosniff`; UUID inválido o sin logo devuelve 404. |
| IM-05 | Prioridad y edición | Si se sube archivo, tiene prioridad sobre la URL manual. Sin archivo, se respeta `logoUrl` (interna o `https://`); si se cambia la URL se limpian los bytes anteriores. Editar solo nombre/slug con la URL interna conserva el isotipo. La auditoría registra `uploadedLogo` y `logoBytes` sin binario. |
| IM-06 | Home y admin | La edición muestra preview y metadatos; el home usa `brand.logoUrl` de la base con `next/image` y `object-contain`, y cae al mapa estático por slug cuando es nulo. Los logos estáticos existentes siguen funcionando sin migración de datos. |
| IM-07 | Pruebas y documentación | Tests unitarios de procesamiento/formatos, integración de persistencia/lectura/auditoría, e2e de alta, preview, API y tamaño 512; pasan los gates de calidad y la documentación queda actualizada. |

## No objetivos

- Edición interactiva/crop en el navegador.
- Aceptar SVG o GIF animado.
- Reemplazar los logos estáticos de las marcas demo en esta iteración.
- Migrar a UploadThing/CDN mientras no exista token.
