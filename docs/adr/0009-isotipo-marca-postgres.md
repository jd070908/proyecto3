# ADR-0009 — Isotipo de marca subido en el admin con almacenamiento en Postgres

- **Estado:** aceptado
- **Fecha:** 2026-12-27
- **Decisores:** desarrollador + agente (pedido explícito de subir el isotipo de
  marcas nuevas de la misma forma que las fotos JPG de producto)

## Contexto

- La tabla `brands` solo tenía `logo_url` manual y el home usaba un mapa
  estático (`src/lib/catalog/brand-logos.ts`) para Afnan, Armaf y Lattafa.
- Al crear una marca nueva no había forma de subir su isotipo desde el admin.
- La subida de fotos de producto (ADR-0008) ya resolvió el patrón sin
  `UPLOADTHING_TOKEN`: archivo desde el admin, validación/re-encode con `sharp`,
  bytes en Postgres y servido por ruta interna.
- Un isotipo requiere transparencia y proporciones libres; no aplica el recorte
  cuadrado de las fotos de producto.

## Decisión

1. **Esquema:** migración `0004_sloppy_black_widow.sql` agrega a `brands`
   `logo_data bytea`, `logo_mime_type text` con CHECK `image/webp` y CHECK de
   consistencia (`logo_data` y `logo_mime_type` van juntos).
2. **Procesamiento:** `src/lib/admin/brand-logo-upload.ts` acepta PNG, WebP o
   JPG de hasta **2 MB**, rechaza SVG, GIF y MIME falso, valida el contenido real
   con `sharp` (límite de píxeles), aplica orientación, redimensiona dentro de
   **512×512** sin agrandar, conserva alfa y re-encodea a WebP calidad 88
   eliminando metadatos.
3. **Persistencia:** `createBrand` y `updateBrand` reciben el logo opcional. Si
   hay archivo, tiene prioridad sobre la URL manual, se guarda en las columnas
   nuevas y `logo_url` pasa a `/api/brand-logo/<uuid>`. Si no hay archivo, rige
   la URL manual; al cambiarla se limpian los bytes para evitar un logo huérfano.
   La auditoría registra `uploadedLogo` y `logoBytes`, nunca el binario.
4. **Servido:** `GET /api/brand-logo/[id]` valida UUID, devuelve 404 si no
   existe o no hay bytes y, si existe, responde `image/webp` con
   `Cache-Control: public, max-age=31536000, immutable` y
   `X-Content-Type-Options: nosniff`.
5. **Admin:** `brandFields` incluye el campo de archivo (`logoFile`) en alta y
   edición; la edición muestra preview y permite reemplazar el isotipo. La
   Server Action exige `requireAdminUser()` y aplica rate limit de 20/min por
   actor+IP.
6. **Home:** las tarjetas de marca usan `brand.logoUrl` de la base y caen al
   mapa estático `getBrandLogoUrl(slug)` solo cuando no hay logo cargado. La
   consulta de resumenes devuelve `logoUrl` sin cargar `logo_data`.

## Consecuencias

- **Positivas:** las marcas nuevas ya pueden tener isotipo propio sin
  credenciales externas; el procesamiento es igual de estricto que en fotos de
  producto; el logo se sirve con caché inmutable y sin XSS por SVG; las marcas
  demo siguen usando sus logos estáticos.
- **Negativas:** los bytes ocupan espacio en Postgres y se sirven desde la app;
  un CDN de objetos seguirá siendo preferible si crecen los assets. El límite de
  2 MB y 512 px está pensado para logotipos, no para banners.
- **Neutrales:** `logo_url` conserva su semántica de URL/ruta y sigue aceptando
  rutas internas o `https://`; las marcas existentes no cambian hasta que se
  suba o edite su logo.

## Alternativas consideradas

| Alternativa | Por qué se descartó |
| --- | --- |
| Solo URL manual | No cumple la subida directa pedida y depende de hospedar el archivo fuera |
| Guardar en `public/img/brands/` | El filesystem de Vercel no es persistente y el nombre del archivo podría chocar |
| Aceptar SVG | Riesgo de XSS y saneamiento complejo; se mantiene la regla de no SVG |
| Reutilizar `product_images` | Mezcla entidades y complica borrado/consultas; una columna propia es más simple |
| Forzar recorte cuadrado | Los isotipos suelen ser horizontales o con transparencia; se usa `fit: inside` y `object-contain` |

## Seguimiento

- [ ] Confirmar si 2 MB y 512×512 son suficientes o si se requiere un tamaño
      mayor (Q-31).
- [ ] Evaluar mover los bytes a UploadThing/CDN si se aporta token y el catálogo
      de marcas crece.
- [ ] Valorar migrar los logos estáticos de Afnan/Armaf/Lattafa a la base en una
      carga inicial, manteniendo el fallback actual.
