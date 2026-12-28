# Patrones de diseño y código adoptados

> **Propósito:** que el código y el diseño sean coherentes, legibles y
> predecibles. Si un patrón nuevo se adopta, se documenta acá y se justifica en
> un ADR.

---

## 1. Arquitectura

### Monolito modular

- Una sola app Next.js, con módulos por dominio.
- Sin microservicios ni colas en v1.
- Separación por responsabilidad, no por capa burocrática.

### Estructura de carpetas (implementada)

```
src/
├── app/                  Rutas (público, admin, api, metadata)
│   ├── catalogo/         Catálogo público + loading/error states
│   ├── perfumes/[slug]/  Ficha de producto
│   ├── admin/(protected)/ Panel CRUD
│   └── sitemap.ts, robots.ts
├── components/
│   ├── admin/            EntityForm, ActionForm, DeleteForm
│   ├── catalog/          ProductCard, filtros, paginación, galería, panel
│   ├── layout/           Header y footer
│   ├── seo/              JsonLd
│   ├── brand/            Logo
│   ├── legal/            Layout legal
│   └── ui/               Button, Container
├── db/
│   ├── client.ts         Cliente Drizzle + tipos Database/Transaction
│   ├── schema/           Tablas Drizzle por entidad + index.ts
│   └── seed.ts           Seed demo + owner
├── lib/
│   ├── admin/            Mutaciones, queries, schemas, errors, guard, audit
│   ├── catalog/          filters, queries, cached, jsonld, labels, types
│   ├── auth.ts, session.ts, env.ts, env.server.ts
│   └── money.ts, whatsapp.ts, site.ts, legal.ts
├── proxy.ts              404 HTTP real de productos
└── test/                 Setup Vitest/Testing Library
```

> La propuesta original de `src/features/*` no se adoptó: se prefirió separar
> por dominio en `src/lib/{admin,catalog}` y componentes por área, sin capas
> burocráticas.

**Regla:** un componente no importa la DB; una acción no renderiza UI; las
mutaciones y consultas de dominio reciben `Database` para poder probarse contra
Postgres real.

## 2. Patrones de código

| Patrón | Uso | Por qué |
| --- | --- | --- |
| Server Components por defecto | Páginas y listados | Menos JS, mejor SEO |
| Server Actions para mutaciones | Admin | Menos endpoints, validación central |
| Route Handlers para API pública | `/api/auth/[...all]`, futuro `/api/cart/validate` | Contrato explícito |
| Zod en los límites | Formularios, env, filtros de URL | Un solo contrato, errores claros |
| Data access por función | `listCatalogProducts`, `getCatalogProductBySlug` | Queries reutilizables y testeables |
| Transacción por caso de uso | Crear/editar/publicar | Consistencia ACID |
| Bloqueo optimista | Edición admin | Evita pisar cambios |
| Errores tipados (`Result`) | Dominio admin | Sin excepciones para flujo esperado |
| Paginación por página | Catálogo público (12/página) | Cumple RF-01 y URL `?pagina=`; cursor queda como evolución |
| Listado/filtros sin caché + `<Suspense>` | `/catalogo` | Datos vigentes en cada request y shell instantáneo |
| `"use cache"` + `cacheLife` + `cacheTag` | Ficha de producto y sitemap | Prerender/ISR con invalidación `updateTag("catalog")` |
| Proxy para 404 HTTP | `/perfumes/:slug` | Cache Components responde 200 al streamear un `notFound()` |
| JSON-LD con escape de `<` | Home y ficha | SEO sin riesgo de cierre de `<script>` |
| Imágenes con `next/image` | Catálogo y ficha | Optimización local; externas `unoptimized` hasta F4.1 |
| Carrito local mínimo | `localStorage` solo `{ variantId, quantity }` | Evita precios/nombres manipulables; totales siempre del servidor |
| `<dialog>` nativo | Drawer del carrito | Foco atrapado, Escape y backdrop sin dependencia extra |
| API uniforme | `apiOk`/`apiError` + Zod en el borde | Mismo contrato en todos los entornos y errores sin fugas |
| Rate limit por bucket | Hash SHA-256 de IP + Upstash REST/fallback memoria | Sin IP en claro; no tumba el endpoint si falta Redis |
| Entorno lógico de API | `resolveAppEnvironment` (`APP_ENV`/`VERCEL_ENV`/`NODE_ENV`) | Health y operación conscientes del entorno sin acoplar secretos |
| Lista de deseos local | `src/lib/wishlist/storage.ts` + `WishlistProvider` (`localStorage` con snapshot mínimo, sin cuentas) | Guardar fragancias para después sin datos personales ni backend; carrito sigue validándose en servidor |
| Sidebar de categorías global | `CategorySidebarProvider` + `<dialog>` nativo; opciones dinámicas por `GET /api/catalog/filters` (rate limit 60/60 s) | Oculta por defecto, accesible y refleja altas del admin sin congelar opciones en el layout |
| Rango de precios en filtros | `minPriceCents`/`maxPriceCents` normalizados desde `precioMin`/`precioMax` (USD) + `EXISTS` sobre variantes activas; en la UI se filtran por slider de presupuesto (`precioMax`, rango derivado de `GET /api/catalog/filters`) | Dinero en centavos, inclusivo; el rango visible nace de los datos publicados |
| Hero topográfico propio | SVG generado determinísticamente (`HeroTopography`) + degradado negro→marfil + fotos reales | Creatividad sin assets externos ni imágenes inventadas; animación lenta y `prefers-reduced-motion` |
| Home con datos cacheados | `getCachedRecentCatalogProducts` y `getCachedBrandCatalogSummaries` con `cacheTag("catalog")` | Recién llegados y marcas vigentes tras mutaciones admin sin volver dinámica toda la home |
| Pipeline de calidad de diseño | Requisitos `RH-*` + Stitch + rúbrica + `pnpm test:design` + gates completos | Evita diseños genéricos/copias y cuantifica hero, header, footer, metadatos, animaciones, sombras y JS |
| Navegación estática fuera de env | `src/lib/navigation.ts` sin Zod; `siteConfig` lo compone en servidor | Evita arrastrar `env.ts`/Zod al bundle cliente y respeta el presupuesto de JS |
| Hero de productos destacados | `HeroProductStage` cliente con datos de `getCachedFeaturedCatalogProducts` (fallback recientes), controles accesibles y pausa hover/focus; marcos cuadrados | Vitrina con fotos reales sin inventar contenido; rotación automática solo sin `prefers-reduced-motion` |
| Tipografía Bodoni Moda + DM Sans | `next/font` en `layout.tsx`, variables `--font-bodoni`/`--font-dm-sans` | Reemplazo tipográfico global con contraste editorial y fallback de sistema |
| WhatsApp como icono accesible | `WhatsAppLink` + `WhatsAppIcon` con `aria-label`, `title` y `size-*` | CTA compacto y consistente; conserva nombre accesible para tests y lectores de pantalla |
| Logos de marca normalizados | `public/img/brands/<slug>.webp` + mapa `src/lib/catalog/brand-logos.ts`, fallback textual | Identidad de marca sin copiar assets de otros catálogos ni romper tarjetas sin logo |
| Barra activa de navegación | `SiteNav` cliente con `aria-current="page"` y barra `scale-x` animada | Orienta la sección actual; hover/focus visible y `motion-reduce` |
| Fondo parallax de página completa y ventanas topográficas | `HomeParallaxBackground` absoluto sobre toda la home (gradiente fijo, topografía principal en hero, topografía secundaria inferior, mesh y marca de agua) con `--home-parallax` por scroll; `TopographyWindow` enmarca las secciones con patrones SVG sutiles y máscaras | Un solo fondo continuo sin cortes horizontales; ventanas editoriales con topografía propia y sin librerías |
| Topografía reutilizable con IDs únicos | `HeroTopography` acepta `testId`/`gradientId`; ventanas pasan `testId={null}` y gradiente `window-topography-gold-<variant>` | Evita IDs duplicados y mantiene un solo `hero-topography` para tests |
| Slider de presupuesto CSS | `input[type=range]` sin apariencia nativa; pista de 6 px con `linear-gradient` ligado a `--p`, thumb blanco 24 px con halo que crece al arrastrar y burbuja con `Intl.NumberFormat` | Control táctil/teclado accesible, rango real y estilo editorial sin librerías |
| Botón Agregar con stepper | `AddToCartButton` cliente con `ProductCard` acción inyectada desde home; ancho con resorte `450ms cubic-bezier(.3,1.35,.5,1)`, blur de texto y números `±` 300 ms con `aria-live` | Añadir rápido desde home sin abrir drawer; estado de carrito único y feedback accesible |
| Prefetch selectivo de home | `Logo` y migas “Inicio” con `prefetch={false}` | Evita descargar chunks de home en catálogo/ficha/FAQ y mantiene el presupuesto JS |
| Overlay oculto con carga diferida | `CategorySidebarMount` importa `./category-sidebar` solo cuando `isOpen` | Mantiene el presupuesto de JS sin penalizar la apertura del panel |
| Umami con script nativo diferido | `<script defer>` condicional en `layout.tsx` en vez de `next/script` | Evita runtime cliente de `next/script` cuando no hay analítica configurada |
| Binarios pequeños en Postgres | Fotos JPG en `product_images.data` y logos en `brands.logo_data` (`bytea` + `mime_type`), re-encode con `sharp`, checks de consistencia y rutas GET con caché inmutable y `nosniff` | Persistencia sin credenciales externas ni filesystem efímero; el binario no se carga en listados ni auditoría |
| Enriquecimiento externo revisable | `researchPerfumeAction` devuelve un parche de campos de solo lectura; `EntityForm` aplica solo lo devuelto y el admin guarda manualmente | Evita guardar datos de terceros sin revisión; la fuente (Fragrantica.es) queda enlazada y probada con fixtures |
| Transporte robusto a fuente externa | `fetch` con fallback `curl` por `execFile` (sin shell), URLs fijas validadas, clave Algolia leída del HTML en runtime | Evita secretos hardcodeados y permite funcionar ante retos de Cloudflare sin añadir dependencias |
| Imagen LCP con prioridad alta | `ProductImage` pasa `fetchPriority="high"` cuando `preload` está activo | Next lo reenvía al `<img>` y al preload; mejora la auditoría `lcp-discovery-insight` |
| Directorio de marcas reutilizando resumen cacheado | `/marcas` usa `getCachedBrandCatalogSummaries` con `productCount` y resuelve el isotipo como `brand.logoUrl ?? getBrandLogoUrl(slug)` | Evita duplicar consultas/UI de marcas; el conteo discreto (`N perfumes`) queda separado de `availableCount` de la home |
| Tarjeta de marca con isotipo decorativo y nombre visible | El isotipo usa `alt=""` porque el nombre de la marca está visible como `h2`; fallback en Bodoni si no hay logo | Evita texto alternativo redundante, mantiene accesible el enlace y respeta `next/image` |
| Transferencia portable de catálogo | JSON versionado (`CATALOG_TRANSFER_VERSION`) + Zod, `bytea` en base64, export/import transaccionales, bloqueo si el destino tiene datos salvo `--replace`, sin usuarios/auditoría | Permite respaldar y migrar el catálogo local a Neon sin servicios externos ni sobrescrituras accidentales; `backups/` queda ignorado por Git |

### Formularios

No se usa React Hook Form ni Radix: `EntityForm`, `ActionForm` y `DeleteForm`
usan `useActionState` de React, campos declarativos y validación Zod en la
Server Action. Los textos de UI están en español (es-VE); los identificadores en
inglés.

### Validación en dos capas

1. Cliente: atributos HTML básicos y feedback del estado de la acción.
2. Servidor: **siempre** revalida con el schema Zod antes de tocar la DB y
   vuelve a validar rol/sesión con `requireAdminUser`.

## 3. Patrones de UI

- **Editorial, no dashboard:** tipografía grande, mucho aire, líneas finas
  doradas, fotografía protagonista.
- **Home editorial con vitrina de productos:** logo centrado, hero con
  carrusel de fragancias reales sobre un fondo parallax vertical continuo con
  topografía, marcos cuadrados, sin buscador inline (solo el botón del header);
  las secciones posteriores son ventanas enmarcadas con topografía sutil (sin
  `border-b` ni bandas de color que corten el fondo), Recién llegados con botón
  Agregar/stepper en grilla 2/4 columnas, marcas con logo oficial y conteo,
  footer completo sin disclaimer de placeholders.
- **Tipografía:** Bodoni Moda (display, con itálica) + DM Sans (texto);
  Fraunces/Manrope quedaron reemplazadas.
- **Sidebar de categorías:** `<dialog>` nativo compacto y oculto por defecto,
  disparado por 3 rayas horizontales; filtros con labels reales, slider de
  presupuesto con burbuja, foco devuelto al cerrar. No usar una sidebar fija
  que comprima el catálogo.
- **Wishlist:** corazón discreto en tarjetas y botón con estado en ficha;
  drawer con estado vacío y sin datos personales.
- **Páginas interiores editoriales:** FAQ/contacto/legales con grid asimétrico
  12 columnas, lateral sticky con filete/topografía sutil y contenido a ancho
  legible; acordeón `<details>` con borde dorado al abrir; panel admin con tira
  de métricas serif y módulos de borde fino, sin sombras difusas.
- **Grilla asimétrica:** el catálogo no es una grilla perfecta de 3 columnas
  iguales; alterna tamaños y deja respirar.
- **Product card:** imagen cuadrada, marca en versalitas, nombre en serif, tipo
  y familia como metadatos, precio discreto y CTA al hover/focus; en home el pie
  muestra el botón Agregar/stepper, en catálogo conserva “Ver ficha”.
- **Filtros:** sidebar en desktop, hoja inferior en móvil; estado en URL.
- **Carrito:** drawer lateral, no página intermedia; resumen siempre visible.
- **CTA WhatsApp:** solo icono con nombre accesible en header, footer,
  interiores, hero y carrito; discreto en desktop y fijo y accesible en móvil.
- **Ficha de producto:** resumen editorial con galería, metadatos, notas y
  compra; sin modelos 3D desde 2026-12-27 (los modelos 3D se retiraron para
  ahorrar recursos).
- **Estados:** vacío con acción, error con reintento, carga con skeleton estable.
- **Motion:** 150–450 ms, curvas suaves/resorte puntual en stepper, respeta
  `prefers-reduced-motion`.

## 4. Accesibilidad

- Componentes propios con HTML semántico y foco visible; Radix se evaluará solo
  si un patrón interactivo lo necesita.
- Foco visible siempre (`outline` dorado global).
- Contraste mínimo AA verificado con axe en páginas y panel.
- Formularios con `label` real, no placeholder como label; errores con
  `aria-describedby`/`role="alert"`.
- Enlaces dentro de texto con subrayado visible, no solo color.
- Imágenes con `alt` significativo; decorativas con `alt=""` y `aria-hidden`.

## 5. Anti-patrones prohibidos

| Anti-patrón | Por qué |
| --- | --- |
| Look por defecto de shadcn/ui | Diseño clonado |
| Gradientes violetas / glassmorphism | Estética SaaS genérica |
| Hero con tres cards idénticas | Plantilla |
| `any` en TypeScript | Rompe la seguridad de tipos |
| Lógica de negocio en componentes | Difícil de testear |
| Fetch en cascada cliente | Lento y frágil |
| Estado global para el carrito del servidor | Complejidad innecesaria |
| SQL concatenado | Inyección |
| `localStorage` con datos sensibles | Privacidad |
| Dependencias nuevas sin justificar | Peso y mantenimiento |
| Tests que mockean la DB en integración | Falsos positivos |
| `console.log` en producción | Ruido y fuga de datos |

## 6. Convenciones

- TypeScript `strict`, prohibido `any` salvo justificación.
- Nombres en inglés en código; textos de UI en español (es-VE).
- Componentes en PascalCase; funciones en camelCase.
- Un archivo, una responsabilidad.
- Precios siempre en centavos (`priceCents`).
- Fechas en UTC (`timestamptz`); se formatean en la UI.
- Slugs en minúsculas, sin acentos, con guiones.
- Commits convencionales (`feat`, `fix`, `docs`...).
- Errores de dominio y resultados de mutación probados sin depender de Next;
  las Server Actions solo traducen entrada/salida y revalidan caché.

## 8. Tono de voz

- Español neutro con tratamiento de tú, sin voseo ni modismos regionales
  (evitar formas como “tenés”, “podés”, “elegí”, “escribinos”, “acá” o “sin
  vueltas”).
- Cercano y claro, sin grandilocuencia ni promesas imposibles; la asesoría es
  personal pero el texto de la interfaz debe entenderse en toda Latinoamérica.
- Los mensajes de error orientan a la siguiente acción (“Revisa…”, “Prueba de
  nuevo”, “Escribe ELIMINAR…”).

## 9. Cuándo se actualiza este documento

- Se adopta un patrón nuevo (ej. `product_variants` o búsqueda full-text).
- Se descubre un anti-patrón en revisión.
- Cambia la estructura de carpetas.
- Se reemplaza una librería.

Cada cambio se refleja también en el ADR correspondiente.
