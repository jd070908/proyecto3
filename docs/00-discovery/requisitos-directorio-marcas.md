# Requisitos — Directorio público de marcas (`/marcas`)

- **Fecha:** 2026-12-28
- **Estado:** implementado en `feat/pagina-marcas`.
- **Alcance:** el botón “Explorar todas las marcas” de la home deja de apuntar al
  catálogo general y abre una página pública con las marcas, sus isotipos y un
  conteo discreto de perfumes por marca.
- **Relacionados:** [requisitos-home-rediseno.md](requisitos-home-rediseno.md)
  (`RH-07`), [ADR-0009](../adr/0009-isotipo-marca-postgres.md),
  [admin-isotipo-marca.md](../features/admin-isotipo-marca.md),
  [seguridad](../operaciones/seguridad.md).

## Resultado observable

En la home, el botón **Explorar todas las marcas** navega a `/marcas`. Esa página
lista las marcas con perfumes publicados en una grilla editorial; cada tarjeta
muestra el isotipo de la marca (subido en el admin o el logo estático por slug,
con el nombre como fallback), un texto pequeño y discreto con la cantidad de
perfumes publicados (por ejemplo “3 perfumes”) y enlaza a
`/catalogo?marca=<slug>`. La página tiene metadata/canonical propios, estado
vacío y entrada en el sitemap.

## Requisitos

| ID | Requisito | Criterio de aceptación |
| --- | --- | --- |
| DM-01 | Navegación desde home | El botón “Explorar todas las marcas” de la sección de marcas tiene `href="/marcas"` (no `/catalogo`), es accesible por teclado y conserva su texto. |
| DM-02 | Página pública `/marcas` | Ruta pública en español, con encabezado `h1` claro, descripción breve y grilla responsive mobile-first (1/2/3/4 columnas) con tarjetas de marcas que tienen al menos un producto publicado. |
| DM-03 | Isotipo y conteo discreto | Cada tarjeta muestra el isotipo (`brand.logoUrl` de la base o `getBrandLogoUrl(slug)` estático; si no hay logo, el nombre en tipografía display). Incluye un texto pequeño y discreto con la cantidad de perfumes publicados (`N perfume(s)`), en `text-muted` y `data-testid="brand-directory-count"`, sin competir con el isotipo. |
| DM-04 | Datos y enlaces | `listBrandCatalogSummaries` añade `productCount` (productos publicados distintos) sin alterar `availableCount`. Cada tarjeta enlaza a `/catalogo?marca=<slug>`, tiene foco visible, borde dorado al hover/focus y nombre accesible que incluye marca y conteo. La consulta sigue cacheada con la etiqueta `catalog` y se invalida desde el admin. |
| DM-05 | SEO y estados | `/marcas` define `title`, `description`, `alternates.canonical="/marcas"`, Open Graph e indexación; se añade a `sitemap.xml`. Si no hay marcas con publicados, muestra un estado vacío con enlace al catálogo. |
| DM-06 | Pruebas y documentación | Test de integración de `productCount`; e2e del enlace de home, tarjetas, isotipos, conteos, enlace a catálogo y axe (`@a11y`); e2e de canonical/sitemap; documentación actualizada (feature, bitácora, testing, AGENTS). |

## No objetivos

- Crear una nueva sección en la home o duplicar la grilla de marcas en `/`.
- Cambiar el filtro de marca del catálogo ni el contador de “disponibles” de la
  home.
- Añadir una entrada al menú principal, un CMS de marcas ni assets nuevos de
  Stitch/Nano Banana (se reutiliza la identidad y tarjetas ya aprobadas; Q-30
  sigue diferida).
