# Modelo de datos — SESGO PERFUM

- **Motor:** PostgreSQL 16+ (Neon)
- **ORM:** Drizzle ORM + Drizzle Kit
- **Estado:** aprobado; variantes confirmadas (Q-03) y moneda USD (Q-02)
- **Principios:** normalización razonable, integridad en la base, transacciones
  cortas, bloqueo optimista y auditoría.

---

## 1. Diagrama entidad-relación

```mermaid
erDiagram
  BRANDS ||--o{ PRODUCTS : tiene
  OLFACTORY_FAMILIES ||--o{ PRODUCTS : clasifica
  PRODUCTS ||--o{ PRODUCT_VARIANTS : ofrece
  PRODUCTS ||--o{ PRODUCT_IMAGES : muestra
  ADMIN_USERS ||--o{ AUDIT_LOG : genera
  ADMIN_USERS ||--o{ SESSIONS : posee
  FAQS }o--|| FAQ_CATEGORIES : agrupa

  BRANDS {
    uuid id PK
    text name UK
    text slug UK
    text logo_url
    timestamptz created_at
  }
  OLFACTORY_FAMILIES {
    uuid id PK
    text name UK
    text slug UK
    text description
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
  }
  PRODUCT_IMAGES {
    uuid id PK
    uuid product_id FK
    text storage_key
    text url
    text alt
    int position
    boolean is_primary
  }
  ADMIN_USERS {
    uuid id PK
    text email UK
    text password_hash
    text role
    boolean is_active
  }
  SESSIONS {
    uuid id PK
    uuid user_id FK
    text token_hash
    timestamptz expires_at
  }
  AUDIT_LOG {
    uuid id PK
    uuid actor_id FK
    text action
    text entity
    uuid entity_id
    jsonb diff
    timestamptz created_at
  }
  FAQS {
    uuid id PK
    text question
    text answer
    text category
    int position
    boolean is_published
  }
```

## 2. Decisiones de modelado

### 2.1 Variantes (Q-03 — aprobado)

Se usa `products` + `product_variants` porque una misma fragancia suele venderse
en 30/50/100 ml con precio y stock distintos. **Todos** los productos tienen al
menos una variante; la UI crea una variante única cuando hay un solo tamaño y
muestra un selector cuando hay varias.

- Precio y stock viven en la variante, no en el producto.
- La ficha muestra “desde $X” cuando hay más de una variante.
- El stock disponible de un producto es `SUM(variant.stock)` con
  `is_active = true`.

### 2.2 Precio

- `price_cents` entero en **centavos de USD** (nunca `float`).
- Se guarda el precio final con impuestos; la conversión a bolívares y los
  métodos de pago se definen en Q-21.
- Se muestra `USD` explícito para evitar ambigüedad.

### 2.3 Tipos y enums

```sql
CREATE TYPE product_type AS ENUM ('arabe', 'disenador');
CREATE TYPE gender AS ENUM ('femenino', 'masculino', 'unisex');
CREATE TYPE concentration AS ENUM ('edc', 'edt', 'edp', 'parfum', 'extrait');
CREATE TYPE product_status AS ENUM ('draft', 'published', 'archived');
CREATE TYPE admin_role AS ENUM ('owner', 'admin');
```

`gender` y `concentration` son opcionales (`NULL`) si el dato no se conoce.

### 2.4 Notas olfativas

`notes_top`, `notes_heart`, `notes_base` como `text[]`. Son listas cortas y se
muestran juntas; no se justifica una tabla por nota en v1. Si se necesita
navegar por nota, se agrega `product_notes` y un índice GIN en fase posterior.

### 2.5 Imágenes

- Metadatos en `product_images`; el binario vive en UploadThing/R2.
- `storage_key` es la fuente de verdad; `url` es la URL pública/CDN.
- `alt` obligatorio (SEO + accesibilidad).
- `position` ordena; `is_primary` define portada y OG.

### 2.6 Auth

Better Auth administra `user`, `session`, `account` y `verification`. Se agrega
una tabla de perfil `admin_users` (o columnas extra en `user`) para `role`
(`owner`/`admin`) e `is_active`. **Soporta múltiples administradores desde el
modelo**, aunque hoy haya una sola persona. El detalle exacto se fija en F2
contra la versión instalada; no se inventa el esquema de la librería.

### 2.7 Auditoría

`audit_log` es append-only. Guarda `actor_id`, `action` (`product.create`,
`product.update`, `product.delete`, `image.upload`, etc.), `entity`,
`entity_id`, `diff` (antes/después) y `created_at`. **Nunca** guarda hashes,
tokens ni contraseñas.

### 2.8 FAQ

`faqs` con `category` textual simple y `position`. Si las categorías crecen, se
normalizan en `faq_categories`.

## 3. Invariantes y restricciones

| Regla | Implementación |
| --- | --- |
| Precio no negativo | `CHECK (price_cents >= 0)` |
| Stock no negativo | `CHECK (stock >= 0)` |
| Tamaño positivo | `CHECK (size_ml > 0)` |
| Slug único | `UNIQUE (slug)` |
| SKU único | `UNIQUE (sku)` |
| Email admin único | `UNIQUE (lower(email))` |
| Una imagen principal por producto | índice único parcial `WHERE is_primary` |
| Marca/familia con productos no se borra | `ON DELETE RESTRICT` |
| Imágenes/variantes se borran con el producto | `ON DELETE CASCADE` |
| Producto publicado requiere imagen y variante activa con precio | servicio + test de integración en la misma transacción |
| Orden de imágenes estable | `UNIQUE (product_id, position)` diferible o reordenamiento transaccional |

> Las reglas que cruzan tablas (producto publicado ⇒ imagen) se validan en el
> servicio dentro de la transacción; no se pueden expresar con un `CHECK`
> simple. Se cubren con tests de integración.

## 4. Transacciones y ACID

### 4.1 Operaciones transaccionales

| Operación | Contenido de la transacción | Aislamiento |
| --- | --- | --- |
| Crear producto | `products` + variantes + imágenes + auditoría | READ COMMITTED |
| Editar producto | bloqueo de fila + update + variantes + auditoría | READ COMMITTED |
| Publicar | verificación de imagen/variante + update + auditoría | READ COMMITTED |
| Eliminar | verificación + delete en cascada + auditoría | READ COMMITTED |
| Reordenar imágenes | update de posiciones + auditoría | READ COMMITTED |
| Registrar intent de compra | insert único | READ COMMITTED |

`SERIALIZABLE` no es necesario para el volumen actual; se reevalúa si aparecen
invariantes multi-fila complejas.

### 4.2 Bloqueo optimista

Cada producto y variante tiene `version INT NOT NULL DEFAULT 1`.

```sql
UPDATE products
SET name = $1, ..., version = version + 1, updated_at = now()
WHERE id = $2 AND version = $3
RETURNING id, version;
```

Si no devuelve filas → `409 Conflict` y la UI ofrece recargar. Esto evita que
dos administradores se pisen cambios.

### 4.3 Concurrencia de stock

Para v1 el stock se ajusta manualmente desde el admin. Si se automatiza:

```sql
UPDATE product_variants
SET stock = stock - $1, version = version + 1
WHERE id = $2 AND stock >= $1
RETURNING stock;
```

Sin filas → stock insuficiente. Nunca `SELECT` y luego `UPDATE` sin condición.

### 4.4 Idempotencia

- Subidas de imagen: `storage_key` único; reintentos no duplican.
- Creación de producto: el `slug`/`sku` único actúa como barrera; la UI maneja
  el error de duplicado.
- Checkout WhatsApp: no crea orden; solo registra un intent (opcional) y abre
  `wa.me`. No requiere idempotencia.

## 5. Índices

```sql
-- Catálogo
CREATE INDEX products_status_published_idx ON products (status, published_at DESC);
CREATE INDEX products_brand_idx ON products (brand_id);
CREATE INDEX products_family_idx ON products (family_id);
CREATE INDEX products_type_idx ON products (type);
CREATE INDEX products_featured_idx ON products (featured) WHERE featured;

-- Variantes
CREATE INDEX variants_product_idx ON product_variants (product_id);
CREATE INDEX variants_price_idx ON product_variants (price_cents);
CREATE INDEX variants_active_stock_idx ON product_variants (is_active, stock);

-- Imágenes
CREATE INDEX images_product_position_idx ON product_images (product_id, position);

-- Búsqueda sin acentos
CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX products_name_trgm_idx ON products USING gin (unaccent(name) gin_trgm_ops);
CREATE INDEX brands_name_trgm_idx ON brands USING gin (unaccent(name) gin_trgm_ops);

-- Auditoría
CREATE INDEX audit_entity_idx ON audit_log (entity, entity_id, created_at DESC);
```

La búsqueda se implementa con una función `immutable_unaccent` (wrapper) porque
`unaccent` no es immutable por defecto.

## 6. Paginación

- Catálogo: cursor por `(published_at, id)` para evitar duplicados al cambiar el
  inventario. La UI muestra “Anterior / Siguiente” y conserva filtros.
- Admin: paginación por `updated_at DESC` con búsqueda por nombre/marca.
- Límite máximo por página: 48 (público) y 100 (admin).

## 7. Migraciones (expand/contract)

1. **Expand:** agregar columnas/tablas compatibles, nullable o con default.
2. **Backfill:** script idempotente y testeado.
3. **Switch:** el código nuevo empieza a usar el nuevo esquema.
4. **Contract:** eliminar lo viejo en un release posterior.

Reglas:

- Migraciones versionadas en `drizzle/` y revisadas a mano.
- Prohibido `DROP`/`ALTER TYPE` destructivo en el mismo release que el cambio de
  código.
- Cada migración se prueba en una rama Neon efímera con datos seed y con una
  copia anonimizada de staging antes de producción.
- Backup/PITR antes de migrar producción.

## 8. Seed y datos de prueba

- **Seed base:** 4 marcas, 6 familias olfativas, 12 perfumes (árabes y de
  diseñador) con imágenes placeholder, 10 FAQs.
- **Factories:** `makeBrand`, `makeProduct`, `makeVariant`, `makeImage` con
  valores únicos por defecto.
- **Datos reales:** nunca se copian a test; staging usa copia anonimizada
  (emails y datos de contacto reemplazados).
- **Admin de prueba:** creado por script con `SEED_ADMIN_EMAIL` y
  `SEED_ADMIN_PASSWORD`; solo en local/test.

## 9. Tests de base de datos

| Test | Qué verifica |
| --- | --- |
| `constraints.test.ts` | CHECK/UNIQUE/FK rechazan datos inválidos |
| `product-tx.test.ts` | Si falla la auditoría, no queda producto creado |
| `publish.test.ts` | No se publica sin imagen ni variante con precio |
| `variants.test.ts` | Precio/stock por tamaño y una variante activa mínima |
| `optimistic-lock.test.ts` | Dos updates concurrentes → uno recibe 409 |
| `stock-decrement.test.ts` | No se vende stock negativo en concurrencia |
| `delete-restrict.test.ts` | No se borra marca/familia con productos |
| `search.test.ts` | Búsqueda sin acentos y por marca |
| `pagination.test.ts` | Sin duplicados ni saltos al insertar productos |
| `index-usage.test.ts` | `EXPLAIN` usa índices con 5k productos (test de rendimiento) |

## 10. Preguntas que afectan el modelo

- **Q-02:** moneda, impuestos y país (afecta `currency`, legales y envíos).
- **Q-03:** variantes por tamaño (afecta `product_variants`).
- **Q-11:** precio/stock visibles (afecta UI, no el esquema).
- **Q-17:** registrar intents de compra (afecta `order_intents`).
- **Q-18:** archivar vs eliminar (afecta política de borrado).
