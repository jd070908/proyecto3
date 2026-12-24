# Activos e imágenes — estructura por ruta

- **Estado:** propuesto
- **Origen actual:** `IMG/WhatsApp Image 2026-12-13 at 5.41.25 PM.jpeg` (logo)
- **Regla:** los originales pesados no se commitean; el repo solo guarda los
  assets de marca y los placeholders de demo.

---

## 1. Carpetas

```
public/img/
├── brand/                     Logo, favicon, isotipo, textura de marca
│   ├── sesgo-logo.webp
│   ├── sesgo-logo-transparent.png
│   ├── favicon.ico
│   └── og-default.jpg
├── products/                  Portadas y galerías de demo/seed
│   └── <brand-slug>/
│       └── <product-slug>/
│           ├── 01.webp
│           ├── 02.webp
│           └── 03.webp
├── families/                  Imagen de cabecera por familia olfativa
│   └── <family-slug>.webp
├── brands/                    Logo oficial por marca (WebP transparente dorado)
│   ├── afnan.webp
│   ├── armaf.webp
│   └── lattafa.webp
├── ui/                        Hero, texturas, placeholders, patrones
│   ├── hero-home.webp
│   ├── placeholder-arabe.webp
│   ├── placeholder-disenador.webp
│   └── grain.webp
└── og/                        Open Graph generadas o estáticas
    └── <tipo>-<slug>.jpg
```

En producción, las fotos que sube el admin **no** van al repo: se guardan en
UploadThing (o R2) y la base solo conserva `storage_key` + `url` + `alt`.

**Logos de marca (2026-12-24):** `public/img/brands/{afnan,armaf,lattafa}.webp`
provienen de las tiendas oficiales de cada marca, se normalizaron a WebP
transparente y se tiñeron en dorado (`#d9b980`) para las tarjetas oscuras; el
mapa vive en `src/lib/catalog/brand-logos.ts` y las marcas sin logo muestran su
nombre como fallback. Las URLs de origen están en
[ui-hero-3d-brand.md](../features/ui-hero-3d-brand.md).

## 2. Mapa por endpoint

| Ruta | Imágenes que usa | Carpeta |
| --- | --- | --- |
| `/` (home) | Logo, hero, destacados | `brand/`, `ui/`, `products/` |
| `/catalogo` | Portada de cada producto | `products/<marca>/<producto>/01.webp` |
| `/perfumes/[slug]` | Galería completa + OG | `products/<marca>/<producto>/` + `og/` |
| `/marcas/[slug]` | Logo/portada de marca | `brands/` |
| `/familias/[slug]` | Cabecera de familia | `families/` |
| `/faq` | Sin imágenes o textura sutil | `ui/` |
| `/contacto` | Sin imágenes | — |
| `/legal/[doc]` | Sin imágenes | — |
| `/admin/*` | Placeholder de upload | `ui/` |
| OG / redes | Imagen 1200×630 | `og/` (generada con `next/og`) |

## 3. Nombres y formatos

- Minúsculas, sin acentos, con guiones: `dior-sauvage-edp-01.webp`.
- Dos dígitos para el orden: `01`, `02`, `03`.
- Producto: 1600×2000 px (4:5), fondo consistente, sin texto incrustado.
- Card: la misma imagen; `next/image` genera los tamaños.
- OG: 1200×630 px.
- Logo: SVG preferido; si no, PNG con transparencia + WebP.
- Formatos servidos: AVIF/WebP; original JPEG/PNG aceptado en upload.
- Peso objetivo: < 250 KB por imagen de ficha, < 120 KB por card.
- Sin EXIF ni datos personales.

## 4. Texto alternativo

- Producto: `Frasco de <nombre> de <marca>, <tamaño> ml`.
- Marca: `Logo de <marca>`.
- Decorativa: `alt=""` y `aria-hidden`.
- El admin no puede guardar una imagen de producto sin `alt`.

## 5. Placeholders

Mientras no haya fotos reales:

- Fondo negro con textura dorada sutil.
- Silueta de frasco genérica, distinta para árabe y diseñador.
- Nombre y marca en serif, sin prometer un producto que no existe.
- Se reemplazan por fotos reales antes del lanzamiento.

## 6. Fases

| Fase | Activos |
| --- | --- |
| F1 | Logo procesado (`public/img/brand/sesgo-logo.jpg`), favicon, OG default, hero placeholder |
| F3 | Placeholder de producto (`public/img/products/placeholder.jpg`), validación de `alt` y metadatos de imagen |
| F4 | Render de imágenes en catálogo y ficha con `next/image`; URLs externas `unoptimized` hasta F4.1 |
| F4.1 | Subida real a UploadThing, hosts permitidos en `next.config.ts` y fotos reales aportadas por el cliente |
| F5 | Íconos de carrito/WhatsApp (SVG propios) |
| F6 | Texturas/ilustraciones legales y FAQ (opcionales) |
| F7 | OG por producto, auditoría de peso y LCP |

## 7. Lo que se le pedirá al desarrollador

1. Logo en SVG o PNG grande (el JPEG actual es de 945×945; sirve para empezar).
2. Fotos de cada perfume: 2–4 por producto, 1600×2000, buena luz.
3. Logo de cada marca (opcional, para filtros y páginas de marca).
4. Autorización para usar placeholders hasta tener las fotos.
5. Confirmación de si habrá foto de tienda física (para `LocalBusiness`).

## 8. Reglas técnicas

- `next/image` obligatorio en producto salvo URLs externas sin configurar, que
  se sirven con `unoptimized` hasta F4.1.
- `sizes` correcto según grilla para evitar descargas gigantes en móvil.
- `preload` solo en la imagen LCP de la ficha (el antiguo `priority` está
  deprecado en Next 16).
- No se aceptan SVG subidos por admin (riesgo XSS).
- Re-encode en el servidor antes de publicar.
- Nada de nombres con espacios ni mayúsculas.
