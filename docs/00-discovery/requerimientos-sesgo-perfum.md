# Requerimientos — SESGO PERFUM

- **Versión:** 0.7 (actualizada tras Q-12/Q-17 y F7 parcial)
- **Fecha:** 2026-12-15
- **Estado:** F0–F5 completadas — F6 funcional completada — Q-12/Q-17 implementados — F7 parcial — F4.1 pendiente
- **Basado en:** [plantilla-requerimientos.md](plantilla-requerimientos.md)
- **Trazabilidad actual:** [docs/features/README.md](../features/README.md)
- **Decisiones pendientes:** solo las de fases posteriores ([preguntas-abiertas.md](preguntas-abiertas.md))

> Este documento se aprueba antes de escribir código. Los valores marcados
> `[POR CONFIRMAR]` bloquean la fase indicada en cada pregunta.

---

## 1. Resumen ejecutivo

- **Nombre:** SESGO PERFUM
- **Mercado:** Venezuela · precios en **USD** · envíos nacionales
- **Descripción:** Perfumería online que vende fragancias árabes y de diseñador,
  con catálogo filtrable, carrito y cierre de compra por WhatsApp.
- **Problema:** el negocio vende por redes sociales y WhatsApp sin catálogo
  centralizado, lo que genera consultas repetidas, stock desactualizado y una
  experiencia poco confiable.
- **Propuesta de valor:** catálogo curado con información olfativa clara,
  filtros útiles y compra directa por WhatsApp sin fricción.
- **Identidad visual:** logo aportado por el cliente: negro profundo, tipografía
  serif dorada, estética editorial de perfumería de nicho.

## 2. Objetivos y métricas

| ID | Objetivo | Métrica | Meta inicial |
| --- | --- | --- | --- |
| OBJ-01 | Mostrar el catálogo completo | Productos publicados | 100 % del inventario cargado |
| OBJ-02 | Facilitar el descubrimiento | Uso de filtros por sesión | ≥ 35 % |
| OBJ-03 | Convertir consultas en pedidos | Clics en “Comprar por WhatsApp” | ≥ 8 % de visitas a producto |
| OBJ-04 | Reducir consultas repetidas | Visitas a FAQ / sesión | ≥ 15 % |
| OBJ-05 | Operación autónoma | Tiempo para publicar un perfume | < 5 minutos |

**No objetivos (v1):**

- Pago online con tarjeta o pasarela.
- Cuentas de clientes, wishlist, reseñas o programa de puntos.
- Multi-idioma y multi-moneda.
- Automatización de WhatsApp Cloud API (se usa enlace `wa.me`).
- Facturación electrónica y cálculo de envíos en tiempo real.
- App móvil nativa.

## 3. Alcance

### 3.1 Incluido

- Catálogo público con filtros por marca, tipo (árabe/diseñador) y familia
  olfativa; búsqueda por nombre/marca.
- Ficha de producto con imágenes, notas, concentración, variantes de tamaño,
  precio y stock.
- Carrito local persistente y checkout por WhatsApp con mensaje prellenado.
- Panel de administración en `/admin`, separado del sitio público, preparado
  para múltiples administradores.
- CRUD de perfumes, marcas, familias olfativas, imágenes y FAQ.
- Gestión de stock y visibilidad (borrador/publicado/archivado).
- SEO técnico, datos estructurados, sitemap, robots.
- Páginas legales y FAQ.
- Analítica respetuosa de la privacidad.
- Documentación y tests por feature.

### 3.2 Excluido (v1)

- Pasarela de pago, cupones, envíos calculados, facturación.
- Reseñas, cuentas de cliente, favoritos.
- WhatsApp Business API, bots y respuestas automáticas.
- Integración con ERP o proveedores.
- Venta mayorista.

### 3.3 Supuestos

- El negocio opera en **Venezuela** y vende en **USD**.
- Todos los productos tienen al menos una variante de tamaño; algunos tienen
  varias (30/50/100 ml).
- Hoy administra una sola persona; el modelo soporta varias con roles.
- Las fotos reales llegan más adelante; se usan placeholders mientras tanto.
- El checkout se completa manualmente en WhatsApp; el stock se descuenta a mano
  en v1.
- Los precios se muestran en USD con impuestos incluidos; los métodos de pago
  confirmados son **Pago Móvil, Binance y Divisa** y la tasa aplicable se
  confirma por WhatsApp (Q-21).

## 4. Actores y roles

| Actor | Descripción | Permisos |
| --- | --- | --- |
| Visitante | Cualquier persona | Ver catálogo, filtrar, ver ficha, armar carrito, abrir WhatsApp, leer FAQ/legales |
| Administrador | Dueño o encargado | Todo lo del visitante + acceso a `/admin`, CRUD de catálogo, imágenes, FAQ y stock |
| Owner | Rol superior | Además: gestionar administradores y configuración |
| Sistema | CI/CD, monitoreo | Tests, migraciones, backups, alertas |

## 5. Historias de usuario

| ID | Historia | Prioridad |
| --- | --- | --- |
| HU-01 | Como visitante quiero explorar el catálogo para descubrir fragancias. | Must |
| HU-02 | Como visitante quiero filtrar por marca, tipo y familia olfativa para encontrar lo que busco. | Must |
| HU-03 | Como visitante quiero ver notas, tamaño y precio para decidir mi compra. | Must |
| HU-04 | Como visitante quiero agregar productos al carrito y ver el total. | Must |
| HU-05 | Como visitante quiero enviar mi pedido por WhatsApp sin volver a escribir todo. | Must |
| HU-06 | Como visitante quiero resolver dudas frecuentes sin contactar al negocio. | Should |
| HU-07 | Como administrador quiero iniciar sesión en un área privada. | Must |
| HU-08 | Como administrador quiero crear, editar y eliminar perfumes. | Must |
| HU-09 | Como administrador quiero organizar marcas y familias olfativas. | Must |
| HU-10 | Como administrador quiero subir y ordenar imágenes. | Must |
| HU-11 | Como administrador quiero publicar o archivar productos sin borrarlos. | Should |
| HU-12 | Como administrador quiero editar la FAQ pública. | Should |
| HU-13 | Como administrador quiero saber qué cambios se hicieron y quién los hizo. | Should |
| HU-14 | Como visitante quiero elegir el tamaño (30/50/100 ml) y ver su precio y stock. | Must |
| HU-15 | Como owner quiero poder sumar administradores en el futuro. | Could |

## 6. Requisitos funcionales

> Criterios en formato `Dado / Cuando / Entonces`. El test asociado se detalla en
> [testing.md](../metodologia/testing.md).

### Catálogo público

| ID | Requisito | Prioridad | Criterio de aceptación | Test |
| --- | --- | --- | --- | --- |
| RF-01 | Listar productos publicados con paginación | Must | Dado un catálogo con más de 12 productos, cuando entro a `/catalogo`, entonces veo 12 y puedo avanzar de página sin duplicados. | `e2e/catalog.spec.ts` |
| RF-02 | Filtrar por marca | Must | Dado el filtro `marca=X`, cuando lo aplico, entonces solo veo productos de X y la URL refleja el filtro. | `e2e/filters.spec.ts` |
| RF-03 | Filtrar por tipo (árabe/diseñador) | Must | Dado el filtro `tipo=arabe`, entonces todos los resultados son árabes. | `e2e/filters.spec.ts` |
| RF-04 | Filtrar por familia olfativa | Must | Dado el filtro `familia=ambarada`, entonces todos los resultados pertenecen a esa familia. | `e2e/filters.spec.ts` |
| RF-05 | Combinar filtros y limpiarlos | Must | Dado dos filtros activos, cuando aplico un tercero, entonces se combinan con AND y “Limpiar” restaura el catálogo. | `e2e/filters.spec.ts` |
| RF-06 | Buscar por nombre o marca | Should | Dado “Sauvage”, cuando busco, entonces veo coincidencias de nombre o marca, sin distinguir mayúsculas ni acentos. | `e2e/search.spec.ts` |
| RF-07 | Ver ficha de producto | Must | Dado un producto publicado, cuando abro su URL, entonces veo imágenes, marca, notas, familia, concentración, variantes de tamaño, precio y stock. | `e2e/product.spec.ts` |
| RF-38 | Seleccionar variante de tamaño | Must | Dado un producto con 2 variantes, cuando elijo 50 ml, entonces el precio y el stock se actualizan y el carrito guarda el `variant_id`. | `e2e/product-variants.spec.ts` |
| RF-08 | Mostrar estado sin stock | Must | Dado stock 0, entonces el CTA de compra se deshabilita y se informa “Sin stock”. | `e2e/product.spec.ts` |
| RF-09 | Producto inexistente o no publicado | Must | Dado un slug inválido o en borrador, entonces responde 404 (no filtra información). | `e2e/product.spec.ts` |
| RF-10 | Estados vacío, carga y error | Must | Dado un filtro sin resultados o un fallo de red, entonces veo un mensaje claro y una acción de recuperación. | `component/catalog-states.test.tsx` |

### Carrito y WhatsApp

| ID | Requisito | Prioridad | Criterio de aceptación | Test |
| --- | --- | --- | --- | --- |
| RF-11 | Agregar al carrito | Must | Dado un producto con stock, cuando agrego 1, entonces el contador sube y el carrito muestra nombre, tamaño, precio y subtotal. | `unit/cart.test.ts` |
| RF-12 | Editar cantidades y quitar | Must | Dado un ítem en el carrito, cuando cambio cantidad o lo elimino, entonces el total se recalcula y no se supera el stock. | `unit/cart.test.ts` |
| RF-13 | Persistir carrito | Must | Dado un carrito con ítems, cuando recargo la página, entonces se conserva. | `e2e/cart.spec.ts` |
| RF-14 | Validar precios en servidor | Must | Dado un carrito manipulado en el cliente, cuando se genera el checkout, entonces el total se recalcula con precios de la base y se rechazan productos no publicados. | `integration/cart-validate.test.ts` |
| RF-15 | Generar mensaje de WhatsApp | Must | Dado un carrito válido, cuando presiono “Comprar por WhatsApp”, entonces se abre `wa.me` con productos, cantidades, total y URL del sitio codificados. | `unit/whatsapp-message.test.ts` |
| RF-16 | Contacto directo | Must | Dado cualquier página, entonces existe un acceso a WhatsApp con el número del negocio. | `e2e/whatsapp.spec.ts` |
| RF-17 | Carrito vacío | Should | Dado un carrito vacío, entonces el checkout está deshabilitado y se sugiere volver al catálogo. | `component/cart-drawer.test.tsx` |

### Administración

| ID | Requisito | Prioridad | Criterio de aceptación | Test |
| --- | --- | --- | --- | --- |
| RF-18 | Login separado en `/admin` | Must | Dado un visitante sin sesión, cuando entra a `/admin/*`, entonces es redirigido al login; el sitio público nunca muestra el acceso admin. | `e2e/admin-auth.spec.ts` |
| RF-19 | Protección en servidor | Must | Dado un request directo a una acción admin sin sesión válida, entonces responde 401/403 y no ejecuta la mutación. | `integration/admin-auth.test.ts` |
| RF-20 | Crear perfume | Must | Dado un formulario válido, cuando guardo, entonces el producto aparece en el catálogo admin y, si está publicado, en el público. | `e2e/admin-products.spec.ts` |
| RF-21 | Editar perfume | Must | Dado un producto existente, cuando cambio precio/stock/notas y guardo, entonces la ficha pública se revalida. | `e2e/admin-products.spec.ts` |
| RF-22 | Eliminar perfume | Must | Dado un producto, cuando confirmo la eliminación, entonces se borra (o archiva según configuración) y las imágenes asociadas se limpian. | `integration/admin-delete.test.ts` |
| RF-23 | Validación de formularios | Must | Dado un precio negativo, stock negativo o slug duplicado, entonces el formulario muestra el error y no persiste. | `unit/product-schema.test.ts` |
| RF-24 | CRUD de marcas | Must | Dado el alta de una marca con slug único, entonces queda disponible en los filtros. | `e2e/admin-taxonomy.spec.ts` |
| RF-25 | CRUD de familias | Must | Ídem marcas, con nombre único y descripción opcional. | `e2e/admin-taxonomy.spec.ts` |
| RF-26 | Subir imágenes | Must | Dado un JPG/PNG/WebP < 5 MB, cuando subo, entonces se valida, se optimiza y se asigna al producto con texto alternativo. | `integration/uploads.test.ts` |
| RF-27 | Orden y principal | Should | Dado un producto con varias imágenes, cuando reordeno, entonces la principal se refleja en catálogo y OG. | `e2e/admin-images.spec.ts` |
| RF-28 | Publicar / archivar | Should | Dado un borrador, cuando publico, entonces aparece en catálogo y sitemap; al archivar, desaparece. | `e2e/admin-publish.spec.ts` |
| RF-29 | Gestionar FAQ | Should | Dado un cambio en una pregunta, entonces se refleja en `/faq` y en el JSON-LD `FAQPage`. | `e2e/admin-faq.spec.ts` |
| RF-30 | Auditoría | Should | Dado un cambio admin, entonces se registra actor, acción, entidad y fecha. | `integration/audit.test.ts` |
| RF-39 | Gestionar administradores | Could | Dado un owner, cuando invita a un admin, entonces puede iniciar sesión con su rol y no puede gestionar usuarios. | `e2e/admin-users.spec.ts` |

### Contenido, SEO y legal

| ID | Requisito | Prioridad | Criterio de aceptación | Test |
| --- | --- | --- | --- | --- |
| RF-31 | Metadata por página | Must | Cada página tiene `title`, `description`, canonical y OG únicos. | `e2e/seo.spec.ts` |
| RF-32 | Sitemap y robots | Must | `/sitemap.xml` incluye solo productos publicados; `/robots.txt` bloquea `/admin` y `/api`. | `e2e/seo.spec.ts` |
| RF-33 | JSON-LD | Must | La ficha incluye `Product` + `Offer`; la home, `Organization`; FAQ, `FAQPage`. | `unit/jsonld.test.ts` |
| RF-34 | Páginas legales | Must | Existen privacidad, cookies, términos y envíos/devoluciones, enlazadas desde el footer. | `e2e/legal.spec.ts` |
| RF-35 | FAQ pública | Must | `/faq` muestra las preguntas publicadas ordenadas y es navegable por teclado. | `e2e/faq.spec.ts` |
| RF-36 | Analítica sin cookies | Should | Se registra visita sin cookies de terceros ni datos personales. | Revisión + `e2e/privacy.spec.ts` |
| RF-37 | Imágenes optimizadas | Must | Todas las imágenes usan `next/image` con tamaños responsivos y `alt` obligatorio. | `e2e/a11y.spec.ts` |

## 7. Requisitos no funcionales

| ID | Categoría | Requisito | Verificación |
| --- | --- | --- | --- |
| RNF-01 | Rendimiento | LCP < 2.5 s, CLS < 0.1, INP < 200 ms en móvil 4G | Lighthouse CI + Web Vitals |
| RNF-02 | Accesibilidad | WCAG 2.2 AA, navegación completa por teclado | axe + revisión manual |
| RNF-03 | SEO | HTML semántico, URLs limpias, datos estructurados válidos | Rich Results Test |
| RNF-04 | Seguridad | Sin secretos en repo; headers; rate limit; sesiones seguras | gitleaks, tests, ZAP |
| RNF-05 | Privacidad | Minimización de datos, política publicada, sin trackers invasivos | Revisión legal |
| RNF-06 | Mantenibilidad | TypeScript `strict`, lint sin warnings, funciones pequeñas | CI |
| RNF-07 | Escalabilidad | Catálogo de hasta 5.000 productos sin degradar filtros | Test de carga |
| RNF-08 | Disponibilidad | 99.9 % en producción | Monitoreo |
| RNF-09 | Observabilidad | Errores y métricas con Sentry + logs estructurados | Revisión |
| RNF-10 | Compatibilidad | Últimas 2 versiones de Chrome, Firefox, Safari y Edge; iOS 16+ | Playwright + manual |

## 8. Modelo de datos (resumen)

Detalle completo en [modelo-datos.md](modelo-datos.md).

| Entidad | Campos clave | Invariantes |
| --- | --- | --- |
| `brands` | id, name, slug, logo_url | `name` y `slug` únicos |
| `olfactory_families` | id, name, slug, description | `name` y `slug` únicos |
| `products` | id, name, slug, brand_id, family_id, type, gender, concentration, notes, status, version | slug único; publicado ⇒ ≥ 1 imagen y ≥ 1 variante activa con precio > 0 |
| `product_variants` | id, product_id, size_ml, price_cents, stock, sku, is_active, version | precio y stock ≥ 0; sku único; tamaño > 0 |
| `product_images` | id, product_id, storage_key, alt, position, is_primary | una principal por producto |
| `admin_users` | id, email, password_hash, role, is_active | email único; hash Argon2id |
| `sessions` | id, user_id, token_hash, expires_at | expiración y revocación |
| `audit_log` | id, actor_id, action, entity, entity_id, diff, created_at | inmutable |
| `faqs` | id, question, answer, category, position, is_published | orden estable |

**Reglas ACID:** operaciones admin en transacción; `UNIQUE`/`CHECK`/`FK`;
bloqueo optimista con `version`; auditoría en la misma transacción; borrado de
marca/familia restringido si tiene productos. Precios en **centavos de USD**.

## 9. Flujos principales

1. **Descubrimiento:** home → catálogo → filtros/búsqueda → ficha → carrito.
2. **Compra por WhatsApp:** carrito → `POST /api/cart/validate` → mensaje
   prellenado → `wa.me` → confirmación manual del negocio.
3. **Administración:** `/admin/login` → dashboard → producto → formulario →
   validación → transacción → revalidación de caché → auditoría.
4. **Publicación:** borrador → imágenes + datos → publicar → sitemap/SEO.
5. **Baja:** archivar (conserva historial) o eliminar (con confirmación).

## 10. Stack aprobado

Detalle y alternativas en [stack-propuesto.md](stack-propuesto.md).

| Capa | Elección |
| --- | --- |
| Framework | Next.js (App Router) + React + TypeScript strict |
| Estilos | Tailwind CSS v4 + tokens CSS propios; Radix para accesibilidad |
| Base de datos | PostgreSQL en Neon (us-east) + Drizzle ORM |
| Auth | Better Auth (email + contraseña, sesiones en DB, roles) |
| Imágenes | UploadThing + `next/image` |
| Rate limiting | Upstash Redis |
| Email | Resend (solo contacto/alertas) |
| Analítica | Umami Cloud (sin cookies) |
| Errores | Sentry |
| Hosting | Vercel (región US East) |
| Tests | Vitest + Testing Library + Playwright + axe + Lighthouse CI |
| CI/CD | GitHub Actions |

## 11. Seguridad y secretos

- `.env.example` documenta todas las variables; `.env*` está en `.gitignore`.
- Validación de entorno con Zod al arranque; la app falla rápido si falta algo.
- Contraseñas con Argon2id (parámetros OWASP) y nunca en logs.
- Cookies de sesión `HttpOnly`, `Secure`, `SameSite=Lax`, prefijo `__Host-`.
- Rate limit en login, contacto y validación de carrito.
- CSP con nonce, HSTS, `X-Content-Type-Options`, `Referrer-Policy`,
  `Permissions-Policy`, `frame-ancestors 'none'`.
- Uploads: tipo y tamaño permitidos, re-encode, sin SVG, `alt` obligatorio.
- Toda acción admin revalida sesión y rol en el servidor.
- Auditoría inmutable de mutaciones.
- Backups con PITR de Neon; procedimiento de rotación de claves documentado.

## 12. SEO y contenido

- Idioma `es-VE`; mercado **Venezuela**; moneda **USD**.
- URLs: `/`, `/catalogo`, `/perfumes/[slug]`, `/marcas/[slug]`,
  `/familias/[slug]`, `/faq`, `/contacto`, `/legal/[documento]`.
- Filtros con `?marca=&tipo=&familia=&pagina=`; canonical a `/catalogo` y
  `noindex` en combinaciones que generen contenido duplicado.
- `sitemap.xml` dinámico, `robots.txt` con bloqueo de `/admin` y `/api`.
- JSON-LD: `Organization`, `WebSite`, `Product` + `Offer` (`priceCurrency: USD`,
  `availability`), `BreadcrumbList`, `FAQPage`.
- Open Graph e imagen OG generada por producto.
- Contenido único: descripción, notas, marca y familia (no copiar de tiendas).
- Envíos nacionales: política visible en ficha, carrito y FAQ.

## 13. Legal y privacidad

- [x] Política de privacidad (datos de contacto, WhatsApp, almacenamiento local y analítica)
- [x] Política de cookies (Umami sin cookies y localStorage del carrito)
- [x] Términos y condiciones (incluye métodos de pago y disponibilidad sujeta a confirmación)
- [x] Envíos, cambios y devoluciones (courier y plazos se confirman por WhatsApp)
- [x] Datos fiscales y de contacto del negocio: **no requeridos** por decisión del
      desarrollador (Q-09, 2026-12-15); los legales no incluyen RIF ni razón social
- [x] Facturación e IVA: **no requeridos** para esta etapa (Q-23, 2026-12-15)
- [x] Métodos de pago: **Pago Móvil, Binance y Divisa**; datos y tasa aplicable
      se confirman por WhatsApp (Q-21, 2026-12-15)
- [x] Consentimiento de analítica: Umami no usa cookies y se informa en las políticas
- [ ] Revisión legal profesional y adecuación a LOPCU (recomendada antes de
      escalar; no bloqueante para el desarrollador)

## 14. Diseño

- **Dirección:** editorial de lujo, alto contraste, negro profundo + dorado,
  tipografía serif de inspiración clásica, mucho aire, líneas finas.
- **Paleta base:** `#0A0A0A` (fondo), `#C6A15B` (dorado), `#F4EFE6` (marfil),
  `#1A1A1A` (superficie), `#8A8A8A` (texto secundario).
- **Tipografías:** display serif **Fraunces** + sans **Manrope** (ambas OFL,
  self-hosted). Se validan en F1 y se ajustan si el desarrollador aporta
  referencias.
- **Referencias:** logo aportado en `IMG/`.
- **Anti-patrones prohibidos:** gradientes violetas genéricos, glassmorphism,
  hero con tres cards iguales, look por defecto de shadcn/ui, iconografía
  recargada, animaciones estridentes.
- **Componentes:** header editorial, hero con imagen a sangre, grilla de
  producto asimétrica, filtros en sidebar (desktop) y hoja (móvil), drawer de
  carrito, CTA de WhatsApp fijo en móvil, tabla admin densa y funcional.
- **Motion:** transiciones sutiles (150–250 ms), respetando
  `prefers-reduced-motion`.

## 15. FAQ

La FAQ la redacta la IA como borrador y el desarrollador la edita desde
`/admin/faq`. En F6 quedó pública desde la base con `FAQPage`; los métodos de
pago confirmados (Pago Móvil, Binance y Divisa) se actualizaron en el seed y la
respuesta sobre envíos/devoluciones se mantiene sujeta a confirmación por
WhatsApp.

| ID | Pregunta | Categoría |
| --- | --- | --- |
| FAQ-01 | ¿Los perfumes son originales? | Producto |
| FAQ-02 | ¿Qué diferencia hay entre un perfume árabe y uno de diseñador? | Producto |
| FAQ-03 | ¿Cómo elijo mi familia olfativa? | Producto |
| FAQ-04 | ¿Cuánto dura un perfume? | Producto |
| FAQ-05 | ¿Cómo hago un pedido? | Compras |
| FAQ-06 | ¿Puedo pagar en cuotas? | Pagos |
| FAQ-07 | ¿Cómo se envían los pedidos? | Envíos |
| FAQ-08 | ¿Puedo cambiar o devolver un producto? | Devoluciones |
| FAQ-09 | ¿Hacen envíos a todo el país? | Envíos |
| FAQ-10 | ¿Cómo sé que un perfume es apto para mí? | Producto |

## 16. Testing por feature

Ver [testing.md](../metodologia/testing.md) y la matriz de trazabilidad
[docs/features/README.md](../features/README.md) con los archivos reales por
requisito. Resumen:

| Feature | Unit | Integración | E2E | A11y |
| --- | --- | --- | --- | --- |
| Catálogo y filtros | `filters.test.ts` | `catalog.integration.test.ts` | `catalog/filters.spec.ts` | Sí |
| Búsqueda | normalización de filtros | `catalog.integration.test.ts` (`pg_trgm`) | `search.spec.ts` | Sí |
| Ficha de producto | `jsonld.test.ts` | `catalog.integration.test.ts` | `product.spec.ts` | Sí |
| Variantes | `filters`/`jsonld` + integración | variante activa/precio/stock | `product.spec.ts` | Sí |
| Estados del catálogo | `catalog-states.test.tsx` | — | `catalog.spec.ts` | Sí |
| Carrito | `storage.test.ts` | `validate.integration.test.ts` | `cart.spec.ts` | axe drawer |
| WhatsApp | `whatsapp.test.ts` | URL/mensaje canónico en validación | `cart.spec.ts` | — |
| API/entornos | `rate-limit.test.ts` (memoria/entorno) | `validate.integration.test.ts` | `api.spec.ts` (health, contrato, headers) | — |
| Admin auth | `access.test.ts` | sesión/rol | `admin.spec.ts` | Sí |
| CRUD perfumes | `schemas.test.ts` | `admin.integration.test.ts` | `admin-crud.spec.ts` | Sí |
| Admin usuarios | Roles | Invitación/desactivación | `admin-users.spec.ts` | Sí (futuro) |
| Imágenes | `schemas.test.ts` | metadatos/orden/principal | `admin-crud.spec.ts` | — |
| FAQ | `schemas.test.ts` | CRUD + publicación + `faq.integration.test.ts` | `admin-crud.spec.ts`, `faq.spec.ts` | Sí |
| SEO | `jsonld.test.ts` | sitemap entries | `seo.spec.ts` | — |
| Legal | `src/lib/legal.ts`, `LegalPage` | — | `e2e/legal.spec.ts` (contenido, pagos, enlaces y axe) | Sí |

## 17. Entornos

Ver [entornos.md](../metodologia/entornos.md).

| Entorno | Base de datos | Datos | Uso |
| --- | --- | --- | --- |
| Local | Postgres local o rama Neon dev | Seed | Desarrollo |
| Test | Rama Neon efímera | Factories | CI |
| Preview | Rama Neon por PR | Seed | Revisión |
| Staging | Neon staging | Copia anonimizada | QA/UAT |
| Producción | Neon prod | Real | Público |

## 18. Ramas y release

Ver [branching.md](../metodologia/branching.md). Resumen: `main` protegida,
`develop` como integración, `feat/*` por feature, PR con CI verde y evidencia,
squash merge, release etiquetado. **Nunca se commitea en `main`.**

## 19. Riesgos

| ID | Riesgo | Prob. | Impacto | Mitigación |
| --- | --- | --- | --- | --- |
| R-01 | Fotos de baja calidad arruinan la estética | Media | Alto | Guía de fotografía + placeholders elegantes |
| R-02 | Stock desactualizado por venta manual | Alta | Medio | Aviso de confirmación + edición rápida + auditoría |
| R-03 | Mensaje de WhatsApp manipulable | Media | Bajo | Validación server-side de precios y stock |
| R-04 | Fuga de credenciales | Baja | Alto | Env vars, gitleaks, rotación, 2FA admin |
| R-05 | SEO débil por contenido copiado | Media | Medio | Descripciones originales por producto |
| R-06 | Crecimiento del catálogo degrada filtros | Baja | Medio | Índices + paginación por cursor |
| R-07 | Dependencia de un solo proveedor | Media | Medio | Servicios estándar (Postgres, S3) y exportaciones |

## 20. Fases

| Fase | Entregable | Criterio de salida | Estado |
| --- | --- | --- | --- |
| **F0** | Este documento + preguntas + stack + modelo | Aprobado el 2026-12-13 | ✅ |
| **F1** | Repo, Next.js, tokens, layout, CI, env, tests base | `pnpm build`, lint y test verdes | ✅ |
| **F2** | Esquema, migraciones, seed, auth admin, auditoría | Tests de integración de DB | ✅ |
| **F3** | CRUD admin de perfumes/marcas/familias/imágenes/FAQ | E2E admin completo | ✅ |
| **F4** | Catálogo público, filtros, búsqueda, ficha, SEO, 404 y JSON-LD | E2E catálogo + ficha + SEO + axe | ✅ |
| **F4.1** | Subida real de imágenes (UploadThing), hosts permitidos y optimización | Validación de MIME/tamaño, alt, reorden y principal en producción | ⚪ Bloqueada por `UPLOADTHING_TOKEN` y fotos reales |
| **F5** | Carrito, validación, WhatsApp, API de salud y entornos | E2E compra + unit mensaje + integración de validación | ✅ (datos reales de número/pago por confirmar) |
| **F6** | Legal, FAQ pública, contacto, analítica, headers completos | Revisión legal + a11y | ✅ Funcional: legales informativos sin datos fiscales, FAQ pública/JSON-LD, contacto con número demo, métodos de pago, headers/HSTS y Umami condicional; pendientes no bloqueantes Q-15/Q-16/Q-20/Q-22 y CSP con nonce/Sentry |
| **F7** | QA, staging, carga, seguridad, release | UAT aprobado, merge a `main` | 🟡 Parcial: Lighthouse CI, `pnpm audit` en CI, presupuesto JS y runbooks de deploy/backups/incidentes/monitoreo; faltan staging, ZAP, UAT, dominio (Q-10), credenciales y release |

> **Cambio de plan 2026-12-14:** la subida real de imágenes se separa en F4.1
> porque no hay credenciales de UploadThing ni fotos reales todavía; F4 entrega
> el catálogo público con placeholders y metadatos. La paginación pública usa
> `?pagina=` (12 por página) en lugar de cursor para cumplir RF-01. F5 entrega
> carrito/validación/WhatsApp con mensaje genérico y API multi-entorno; métodos
> de pago e intents quedan para cuando se confirmen Q-17/Q-20/Q-21. Ver
> [ADR-0004](../adr/0004-catalogo-publico-cache-busqueda.md),
> [ADR-0005](../adr/0005-ajustes-arquitectura-f3-f4.md) y
> [ADR-0006](../adr/0006-api-entornos-y-validacion-carrito.md).
>
> **Actualización 2026-12-15:** Q-21 confirmada (Pago Móvil, Binance y Divisa;
> datos y tasa por WhatsApp); Q-09/Q-23/Q-27 cerradas sin datos fiscales ni
> `LocalBusiness`; F6 queda funcionalmente completada. El mensaje de WhatsApp
> sigue sin métodos de pago: se muestran en contacto, carrito y legales.

## 21. Aprobación

| Rol | Nombre | Fecha | Estado |
| --- | --- | --- | --- |
| Desarrollador | `[POR CONFIRMAR]` | 2026-12-13 | F0 aprobada; F1 habilitada |
| Desarrollador | — | 2026-12-14 | F3 y F4 implementadas y verificadas; pendiente confirmación de Q-12/Q-13/Q-14/Q-18/Q-19/Q-28 |
| Desarrollador | — | 2026-12-15 | F6 funcional aprobada; pagos Pago Móvil/Binance/Divisa; datos legales/fiscales no requeridos |
