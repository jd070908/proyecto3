# Catálogo de demostración — fragancias de `IMG/`

- **Fecha:** 2026-12-14
- **Fuente de las imágenes:** carpeta `IMG/` aportada por el negocio.
- **Uso:** catálogo demo (`src/db/seed.ts`) y assets locales en
  `public/img/products/<marca>/<producto>/`.
- **Nota:** precios y stock del seed son valores de demostración, no la lista
  final del negocio. Los métodos de pago y el horario quedan pendientes.

## Fragancias y características investigadas

| Producto | Marca | Imagen | Tipo / género / concentración | Familia asignada | Notas principales |
| --- | --- | --- | --- | --- | --- |
| 9PM Night Out | Afnan | `public/img/products/afnan/afnan-9pm-night-out/01.jpg` | Árabe · unisex · extrait de parfum · 100 ml | Gourmand | Salida: fruta del dragón, bergamota, cognac, lavanda, manzana. Corazón: cardamomo, mahonial, gamuza, toffee, cedro. Fondo: haba tonka, akigalawood, ambrofix, pachulí. |
| Club de Nuit Intense Man | Armaf | `public/img/products/armaf/armaf-club-de-nuit-intense-man/01.jpg` | Árabe · masculino · eau de parfum · 30 ml (según empaque de la imagen) | Amaderada | Salida: manzana, bergamota, grosella negra, piña, limón. Corazón: rosa, abedul, jazmín. Fondo: almizcle, ámbar gris, pachulí, vainilla. |
| Khamrah | Lattafa | `public/img/products/lattafa/lattafa-khamrah/01.jpg` | Árabe · unisex · eau de parfum · 100 ml | Gourmand | Salida: canela, nuez moscada, bergamota. Corazón: dátiles, praliné, tuberosa, mahonial. Fondo: vainilla, haba tonka, amberwood, mirra, benjuí, akigalawood. |
| Odyssey Artisto The Red Edition | Armaf | `public/img/products/armaf/armaf-odyssey-artisto-red-edition/01.jpg` | Árabe · unisex · eau de parfum · 100 ml | Oriental | Salida: bergamota, notas de frutos secos, salvia. Corazón: coco, canela, notas tropicales. Fondo: haba tonka, vainilla, ámbar. |
| Odyssey Mandarin Sky Elixir | Armaf | `public/img/products/armaf/armaf-odyssey-mandarin-sky-elixir/01.webp` | Árabe · masculino · eau de parfum · 100 ml | Fresca | Salida: salvia, mandarina, naranja, azafrán. Corazón: caramelo, haba tonka, tagetes. Fondo: vetiver, cedro, ambroxan. |

## Fuentes consultadas

- **Afnan 9PM Night Out:** [Afnan oficial](https://us.afnan.com/products/9pm-night-out)
  y [ficha de notas](https://denotes.in/perfume/afnan-9pm-night-out-extrait)
  (pirámide: fruta del dragón, bergamota, cognac, lavanda, manzana / cardamomo,
  mahonial, gamuza, toffee, cedro / haba tonka, akigalawood, ambrofix, pachulí;
  extrait de parfum).
- **Armaf Club de Nuit Intense Man:** [Armaf oficial](https://armaf.com/products/club-de-nuit-intense-man-6-8)
  (familia amaderada, masculino, EDP; notas de manzana, bergamota, grosella,
  piña, limón / rosa, abedul, jazmín / almizcle, ámbar gris, pachulí, vainilla).
  El empaque de la imagen dice `30ML 1FL.OZ`.
- **Lattafa Khamrah:** [Lattafa oficial](https://lattafa.com/product/khamrah/)
  (canela, nuez moscada, bergamota / dátiles, praliné, tuberosa, mahonial /
  vainilla, haba tonka, amberwood, mirra, benjuí, akigalawood; EDP unisex 100 ml).
- **Armaf Odyssey Artisto The Red Edition:** [Armaf oficial](https://armaf.ae/products/odyssey-artisto-the-red-edition)
  (bergamota, frutos secos, salvia / coco, canela, tropicales / haba tonka,
  vainilla, ámbar; EDP unisex 100 ml).
- **Armaf Odyssey Mandarin Sky Elixir:** [Armaf oficial](https://armaf.com/products/odyssey-mandarin-sky-elixir)
  (salvia, mandarina, naranja, azafrán / caramelo, haba tonka, tagetes /
  vetiver, cedro, ambroxan; EDP masculino 100 ml).

## Imágenes

Los originales de `IMG/` no se commitean (peso y organización). Las copias
optimizadas viven en `public/img/products/...` y se referencian desde el seed:
- `9pm night out.jpg` → `afnan/afnan-9pm-night-out/01.jpg`
- `club the nuit intense men.jpg` → `armaf/armaf-club-de-nuit-intense-man/01.jpg`
- `khamrah.jpg` → `lattafa/lattafa-khamrah/01.jpg`
- `my-11134207-820l6-mh313vemhm3255.jpg` → `armaf/armaf-odyssey-artisto-red-edition/01.jpg` (redimensionada a 900×900)
- `Perfume Armaf Odyssey Mandarin Sky Elixir 100ML.webp` → `armaf/armaf-odyssey-mandarin-sky-elixir/01.webp`

La subida real desde el panel (UploadThing y validación de archivos) sigue
pendiente en F4.1; por ahora las imágenes son assets locales del repositorio.
