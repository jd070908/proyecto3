# Modelo de datos — SESGO PERFUM

- **Motor:** PostgreSQL 16+ (Neon en producción)
- **ORM:** Drizzle ORM + Drizzle Kit
- **Estado:** implementado en F2 y ampliado en F4 (búsqueda), F4.1 (imágenes JPG)
  y admin 2026-12-27 (isotipo de marca); actualizado 2026-12-27
- **Migraciones:** `drizzle/0000_stiff_tarantula.sql` (esquema base),
  `drizzle/0001_search_indexes.sql` (búsqueda), `0002_cloudy_johnny_storm.sql`
  (`order_intents`), `0003_tiny_dracula.sql` (`product_images.data`/`mime_type`)
  y `0004_sloppy_black_widow.sql` (`brands.logo_data`/`logo_mime_type`).
- **Principios:** normalización razonable, integridad en la base, transacciones
  cortas, bloqueo optimista y auditoría.

---

## 1. Diagrama entidad-relación (implementado)

```mermaid
erDiagram
  BRANDS ||--o{ PRODUCTS : tiene
  OLFACTORY_FAMILIES ||--o{ PRODUCTS : clasifica
  PRODUCTS ||--o{ PRODUCT_VARIANTS : ofrece
  PRODUCTS ||--o{ PRODUCT_IMAGES : muestra
  USER ||--o{ SESSION : posee
  USER ||--o{ ACCOUNT : autentica
  USER ||--o{ AUDIT_LOG : genera

  BRANDS {
    uuid id PK
    text name UK
    text slug UK
    text logo_url
    text logo_mime_type
    bytea logo_data
    timestamptz created_at
    timestamptz updated_at
  }
  OLFACTORY_FAMILIES {
    uuid id PK
    text name UK
    text slug UK
    text description
    timestamptz created_at
    timestamptz updated_at
  }
  PRODUCTS {
    uuid id PK
    text name
    text slug UK
    uuid brand_id FK
    uuid family_id FK
    product_type type
    gender gender
    concentration concentration
    text[] notes_top
    text[] notes_heart
    text[] notes_base
    text description
    product_status status
    boolean featured
    int version
    timestamptz published_at
    timestamptz created_at
    timestamptz updated_at
  }
  PRODUCT_VARIANTS {
    uuid id PK
    uuid product_id FK
    int size_ml
    int price_cents
    int stock
    text sku UK
    boolean is_active
    int version
    timestamptz created_at
    timestamptz updated_at
  }
  PRODUCT_IMAGES {
    uuid id PK
    uuid product_id FK
    text storage_key UK
    text url
    text alt
    int position
    boolean is_primary
    timestamptz created_at
  }
  FAQS {
    uuid id PK
    text question
    text answer
    text category
    int position
    boolean is_published
    timestamptz created_at
    timestamptz updated_at
  }
  AUDIT_LOG {
    uuid id PK
    text actor_id FK
    text action
    text entity
    uuid entity_id
    jsonb diff
    timestamptz created_at
  }
  USER {
    text id PK
    text name
    text email UK
    boolean email_verified
    text image
    text role
    boolean is_active
    timestamptz created_at
    timestamptz updated_at
  }
  SESSION {
    text id PK
    timestamptz expires_at
    text token UK
    text user_id FK
  }
  ACCOUNT {
    text id PK
    text account_id
    text provider_id
    text user_id FK
    text password
  }
  VERIFICATION {
    text id PK
    text identifier
    text value
    timestamptz expires_at
  }
```

> Better Auth administra `user`, `session`, `account` y `verification`. No
> existe una tabla `admin_users` separada: los campos `role` (`owner`/`admin`) e
> `is_active` viven en `user`. `faqs.category` es texto libre; no existe
> `faq_categories` en v1.

## 2. Decisiones de modelado

### 2.1 Variantes (Q-03 — aprobado)

Se usa `products` + `product_variants` porque una misma fragancia suele venderse
en 30/50/100 ml con precio y stock distintos. **Todos** los productos tienen al
menos una variante; la UI de F3 crea una variante inicial y permite agregar más.

- Precio y stock viven en la variante, no en el producto.
- La ficha muestra “Desde US$ X” en el listado cuando hay más de una variante.
- El stock disponible público es binario: “Disponible” o “Sin stock”; no se
  expone la cantidad exacta (Q-11).
- Solo se muestran al público variantes `is_active = true` con `price_cents > 0`.

### 2.2 Precio

- `price_cents` entero en **centavos de USD** (nunca `float`).
- Se guarda el precio final con impuestos; los métodos de pago confirmados son
  **Pago Móvil, Binance y Divisa** y la tasa aplicable se confirma por WhatsApp
  (Q-21).
- Se muestra `USD` explícito para evitar ambigüedad.

### 2.3 Tipos y enums

```sql
CREATE TYPE product_type AS ENUM ('arabe', 'disenador');
CREATE TYPE gender AS ENUM ('femenino', 'masculino', 'unisex');
CREATE TYPE concentration AS ENUM ('edc', 'edt', 'edp', 'parfum', 'extrait');
CREATE TYPE product_status AS ENUM ('draft', 'published', 'archived');
```

`gender` y `concentration` son opcionales (`NULL`) si el dato no se conoce.
`role` se valida con `CHECK (role IN ('owner', 'admin'))` en lugar de un enum
para no acoplar la migración al CLI de Better Auth.

### 2.4 Notas olfativas

`notes_top`, `notes_heart`, `notes_base` como `text[]` con default
`ARRAY[]::text[]`. Son listas cortas y se muestran juntas; no se justifica una
tabla por nota en v1. Si se necesita navegar por nota, se agrega `product_notes`
y un índice GIN en una fase posterior.

### 2.5 Imágenes e isotipos

- `product_images` conserva metadatos (`url`, `storage_key`, `alt`, `position`,
  `is_primary`). En F4.1 las fotos subidas guardan bytes JPEG optimizados en
  `data bytea` con `mime_type = 'image/jpeg'` (migración 0003) y `url =
  /api/media/<uuid>`; el `storage_key` lógico (`products/<slug>/<uuid>.jpg`)
  queda para una futura migración a CDN. Las filas antiguas con URL local o
  `https://` siguen funcionando con `data`/`mime_type` nulos.
- `brands` conserva `logo_url` para URL manual/ruta interna y agrega
  `logo_data bytea` + `logo_mime_type = 'image/webp'` (migración 0004) para el
  isotipo subido, servido por `/api/brand-logo/<uuid>`. Los checks exigen que
  `logo_data` y `logo_mime_type` vayan juntos (ADR-0008/0009).
- `alt` obligatorio en imágenes de producto (SEO + accesibilidad); el isotipo de
  marca usa `alt="Logo de <marca>"` en home y `Isotipo de <marca>` en admin.
- `position` ordena; `is_primary` define portada y OG. Un índice único parcial
  garantiza una sola principal por producto.

### 2.6 Auth (implementado)

Better Auth con email + contraseña y sesiones en base (`session`). Registro
público deshabilitado (`disableSignUp`). Campos adicionales en `user`:

- `role`: `owner` | `admin`, default `admin`, `input: false` (no editable desde
  el cliente), `CHECK` en la base.
- `is_active`: boolean, default `true`, `input: false`.
- `user_email_lower_key`: índice único sobre `lower(email)`.

`pnpm db:seed` crea el owner local si `SEED_ADMIN_EMAIL` y
`SEED_ADMIN_PASSWORD` (≥ 10 caracteres) son válidos. Esas variables se validan
solo en el script de seed, no en el arranque de la app.

Better Auth aplica en producción su rate limit por defecto (3 intentos de
login cada 10 segundos por IP). Los e2e lo desactivan con
`AUTH_E2E_DISABLE_RATE_LIMIT=1` para poder ejecutar varios workers.

### 2.7 Auditoría

`audit_log` es append-only. Guarda `actor_id` (FK a `user.id` con
`ON DELETE SET NULL`), `action` (`product.create`, `product.update`,
`product.publish`, `variant.update`, `image.primary`, `brand.delete`, etc.),
`entity`, `entity_id`, `diff` (antes/después) y `created_at`. **Nunca** guarda
hashes, tokens ni contraseñas. Se escribe en la misma transacción que la
mutación; si el actor ya no existe, la FK falla y se revierte todo (cubierto por
test de integración).

### 2.8 FAQ

`faqs` con `category` textual opcional, `position` (check `>= 0`) e
`is_published`. El administrador puede crear, editar, ordenar, publicar/ocultar
y eliminar. La lectura pública desde la base y su JSON-LD `FAQPage` quedaron
implementados en F6 (`/faq`, `src/lib/faq/`), filtrados por `is_published` y
ordenados por posición/fecha.

### 2.9 Intents de compra (Q-17)

`order_intents` (migración `0002_cloudy_johnny_storm.sql`) guarda eventos
agregados `cart_validated` y `whatsapp_click` con `item_count`, `total_cents`,
`currency = 'USD'`, `created_at`, checks de valores válidos e índices por fecha
y evento. No guarda datos personales, IPs, sesiones ni contenido de mensajes.
La retención máxima es de 90 días: `recordOrderIntent` purga los eventos
vencidos antes de insertar. El registro nunca bloquea el checkout.

## 3. Invariantes y restricciones

| Regla | Implementación | Nombre / detalle |
| --- | --- | --- |
| Precio no negativo | `CHECK` | `variants_price_non_negative` |
| Stock no negativo | `CHECK` | `variants_stock_non_negative` |
| Tamaño positivo | `CHECK` | `variants_size_positive` |
| Versión positiva | `CHECK` | `products_version_positive`, `variants_version_positive` |
| Orden FAQ no negativo | `CHECK` | `faqs_position_non_negative` |
| Rol admin válido | `CHECK` | `user_role_check` |
| Slug único de producto | `UNIQUE` | `products_slug_key` |
| Slug único de marca/familia | `UNIQUE` | `brands_slug_key`, `families_slug_key` |
| Nombre de marca/familia único (case-insensitive) | índice único `lower(name)` | `brands_name_key`, `families_name_key` |
| SKU único | `UNIQUE` | `variants_sku_key` |
| Un tamaño por producto | `UNIQUE (product_id, size_ml)` | `variants_product_size_key` |
| Una imagen principal por producto | índice único parcial `WHERE is_primary` | `images_one_primary_per_product` |
| Posición de imagen única por producto | `UNIQUE (product_id, position)` | `images_product_position_key` |
| `storage_key` único | `UNIQUE` | `images_storage_key_key` |
| Email único (case-insensitive) | índice único `lower(email)` | `user_email_lower_key` |
| Marca/familia con productos no se borra | `ON DELETE RESTRICT` | FKs de `products` |
| Imágenes/variantes se borran con el producto | `ON DELETE CASCADE` | FKs de variantes/imágenes |
| Producto publicado requiere ≥ 1 imagen y ≥ 1 variante activa con precio > 0 | servicio + transacción | `publishProduct` / `getPublishReadinessError` |
| Producto publicado conserva condición publicable al editar variantes | servicio + bloqueo de producto | `updateVariant`, `deleteVariant` |
| Producto publicado no queda sin imagen | servicio | `deleteImage` |
| Producto siempre conserva ≥ 1 variante | servicio | `deleteVariant` |
| Confirmación de borrado | acción + servicio | `ELIMINAR` para marca/familia/FAQ/variante/imagen; slug exacto para producto |

> Las reglas que cruzan tablas (publicado ⇒ imagen/variante publicable) se
> validan en el servicio dentro de la transacción con el producto bloqueado;
> no se pueden expresar con un `CHECK` simple. Se cubren con tests de
> integración.

## 4. Transacciones y ACID

### 4.1 Operaciones transaccionales

| Operación | Contenido de la transacción | Aislamiento |
| --- | --- | --- |
| Crear producto | `products` + variante inicial + imagen placeholder + `audit_log` | READ COMMITTED |
| Editar producto | bloqueo `FOR UPDATE` + update condicional por `version` + auditoría | READ COMMITTED |
| Publicar/despublicar/archivar | bloqueo + verificación + update + auditoría | READ COMMITTED |
| Eliminar producto | bloqueo + verificación de slug + auditoría + delete en cascada | READ COMMITTED |
| Variantes | bloqueo del producto y luego variante + verificación de condición publicable + auditoría | READ COMMITTED |
| Imágenes | bloqueo del producto y luego imagen + reordenamiento transaccional + auditoría | READ COMMITTED |
| CRUD marca/familia/FAQ | insert/update/delete + auditoría | READ COMMITTED |

`SERIALIZABLE` no es necesario para el volumen actual; se reevalúa si aparecen
invariantes multi-fila complejas.

### 4.2 Bloqueo optimista

Producto y variante tienen `version INT NOT NULL DEFAULT 1`.

```sql
UPDATE products
SET name = $1, ..., version = version + 1, updated_at = now()
WHERE id = $2 AND version = $3
RETURNING id, version;
```

Si no devuelve filas → error de dominio `conflict` y la UI pide recargar. La
fila se bloquea con `SELECT ... FOR UPDATE` antes de validar para respetar las
invariantes de publicación.

### 4.3 Concurrencia de stock

Para v1 el stock se ajusta manualmente desde el admin; el checkout por WhatsApp
solo valida y no reserva. Si se automatiza:

```sql
UPDATE product_variants
SET stock = stock - $1, version = version + 1
WHERE id = $2 AND stock >= $1
RETURNING stock;
```

Sin filas → stock insuficiente. Nunca `SELECT` y luego `UPDATE` sin condición.

### 4.4 Idempotencia

- Subidas de imagen (F4.1): `storage_key` único; reintentos no duplican.
- Creación de producto: `slug`/`sku` únicos actúan como barrera; la UI maneja
  duplicados con mensaje amigable.
- Seed: `ON CONFLICT DO NOTHING` por slug/SKU; FAQ solo si la tabla está vacía.
- Operaciones admin repetidas: transiciones de estado son idempotentes o
  devuelven error de dominio explícito (`El producto ya está publicado`).

## 5. Índices

Ya creados en `0000_stiff_tarantula.sql`:

```sql
CREATE INDEX products_status_published_idx ON products (status, published_at);
CREATE INDEX products_brand_idx ON products (brand_id);
CREATE INDEX products_family_idx ON products (family_id);
CREATE INDEX products_type_idx ON products (type);
CREATE INDEX products_featured_idx ON products (featured) WHERE featured;
CREATE INDEX variants_product_idx ON product_variants (product_id);
CREATE INDEX variants_price_idx ON product_variants (price_cents);
CREATE INDEX variants_active_stock_idx ON product_variants (is_active, stock);
CREATE INDEX images_product_position_idx ON product_images (product_id, position);
CREATE INDEX faqs_published_position_idx ON faqs (is_published, position);
CREATE INDEX audit_entity_idx ON audit_log (entity, entity_id, created_at);
CREATE INDEX audit_actor_idx ON audit_log (actor_id, created_at);
CREATE INDEX audit_action_idx ON audit_log (action);
```

Agregados en `0001_search_indexes.sql` (F4):

```sql
CREATE OR REPLACE FUNCTION public.immutable_unaccent(text)
RETURNS text LANGUAGE sql IMMUTABLE PARALLEL SAFE STRICT AS $$
  SELECT public.unaccent('public.unaccent', $1)
$$;

CREATE OR REPLACE FUNCTION public.immutable_search_text(text)
RETURNS text LANGUAGE sql IMMUTABLE PARALLEL SAFE STRICT AS $$
  SELECT regexp_replace(public.immutable_unaccent(lower($1)), '[^a-z0-9]+', '', 'g')
$$;

CREATE INDEX products_name_trgm_idx
  ON products USING gin (public.immutable_search_text(name) gin_trgm_ops);
CREATE INDEX brands_name_trgm_idx
  ON brands USING gin (public.immutable_search_text(name) gin_trgm_ops);
CREATE INDEX products_published_order_idx
  ON products (published_at DESC, id DESC) WHERE status = 'published';
```

La búsqueda pública normaliza el término con la misma regla (minúsculas, sin
acentos, solo alfanumérico) y escapa comodines para `LIKE`, de modo que la
consulta puede usar los índices trigram. Límite razonable: hasta ~5.000
productos; luego se evalúa `tsvector` con configuración española o un motor
dedicado.

## 6. Paginación

- **Catálogo público (F4):** paginación por página (`?pagina=`, 1-based), 12
  productos por página, orden estable `published_at DESC NULLS LAST, id DESC`
  y conteo total. Se eligió por simplicidad y para respetar RF-01 y la URL
  pública; queda documentado como límite conocido que una inserción concurrente
  puede correr resultados entre páginas. Si el catálogo crece o se requiere
  consistencia estricta, se migra a cursor `(published_at, id)` sin cambiar el
  contrato de filtros.
- **Admin:** en F3 el listado muestra todos los productos ordenados por
  `updated_at DESC`; la paginación/búsqueda admin con límite 100 queda como
  mejora para F7 o cuando el catálogo lo justifique.

## 7. Migraciones (expand/contract)

1. **Expand:** agregar columnas/tablas compatibles, nullable o con default.
2. **Backfill:** script idempotente y testeado.
3. **Switch:** el código nuevo empieza a usar el nuevo esquema.
4. **Contract:** eliminar lo viejo en un release posterior.

Reglas:

- Migraciones versionadas en `drizzle/` y revisadas a mano.
- Prohibido `DROP`/`ALTER TYPE` destructivo en el mismo release que el cambio de
  código.
- Lo que Drizzle no expresa (extensiones, funciones SQL, índices con
  `lower()`/`unaccent()`, `CHECK`) se agrega a mano en una migración custom
  (`pnpm drizzle-kit generate --custom --name=...`) y se revisa el SQL.
- Cada migración se prueba primero en `sesgo_perfum_test` y después en dev.
- En CI y en despliegue, `pnpm db:migrate` corre **antes** de `pnpm build`,
  porque el build de F4 consulta la base para `generateStaticParams` y el
  sitemap. El build no requiere seed.
- Nunca `db:push` contra producción; nunca borrar una migración aplicada.

## 8. Seed y datos de prueba

- **Seed base:** 3 marcas (Afnan, Armaf, Lattafa), 6 familias olfativas, 5
  fragancias demo con imágenes locales y notas investigadas (ver
  [catalogo-demo.md](catalogo-demo.md)) y 10 FAQs. Precios/stock son de demo.
- **Idempotencia:** `onConflictDoNothing` por slug/SKU/storage key; FAQs solo si
  la tabla está vacía.
- **Owner:** se crea solo si `SEED_ADMIN_EMAIL` y `SEED_ADMIN_PASSWORD` son
  válidos (Zod en `src/db/seed.ts`, contraseña ≥ 10); nunca se commitea.
- **E2E:** `e2e/global-setup.ts` crea `e2e-owner@sesgo.test` con contraseña de
  prueba; los tests de catálogo crean su propia taxonomía/productos únicos con
  `e2e/helpers/catalog-fixtures.ts` y limpian al finalizar. No dependen del
  seed, porque CI no lo ejecuta.
- **Integración:** cada suite trunca las tablas antes de cada test; nunca
  apuntar `TEST_DATABASE_URL` a datos reales.

## 9. Tests de base de datos

| Test | Qué verifica |
| --- | --- |
| `src/db/schema.integration.test.ts` | CHECK/UNIQUE/FK, cascadas, una imagen principal, roles y emails duplicados |
| `src/lib/admin/admin.integration.test.ts` | CRUD, rollback por auditoría, publicación, bloqueo optimista, variantes, imágenes, marcas/familias en uso, consultas del panel |
| `src/lib/catalog/catalog.integration.test.ts` | Solo publicados, filtros AND, búsqueda sin acentos/por marca, paginación, detalle sin stock exacto, opciones de filtro, sitemap |
| `src/lib/faq/faq.integration.test.ts` | FAQ públicas: solo publicadas, orden por posición/fecha |
| `src/db/seed.ts` | Seed demo (5 fragancias de `IMG/` con notas investigadas) + owner local |

## 10. Preguntas que afectan el modelo

- **Q-12:** filtros adicionales (género, concentración, precio, disponibilidad).
  En F4 se implementaron los filtros Must: marca, tipo y familia.
- **Q-17:** registrar intents de compra (`order_intents`) — F5.
- **Q-21 (resuelta 2026-12-15):** métodos Pago Móvil, Binance y Divisa; no se
  guardan cuentas ni tasas fijas en la base (se confirman por WhatsApp).
- **Q-22:** courier, envíos y retiro — pendiente; se confirman por WhatsApp.
- **Q-09/Q-23/Q-27 (resueltas 2026-12-15):** sin datos fiscales ni
  `LocalBusiness`; SEO local limitado a `Organization`. **Q-15:** tienda física
  pendiente.
