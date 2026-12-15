# Modelo de datos — wiki operativa

- **Propósito:** resumen práctico del esquema implementado y su operación.
- **Fuente de verdad:** [modelo-datos.md](../../00-discovery/modelo-datos.md) y
  migraciones en `drizzle/`.
- **Estado:** F2 + ampliación F4 (búsqueda).

## Tablas

| Tabla | Rol | Notas |
| --- | --- | --- |
| `brands` | Marcas | `name` y `slug` únicos; logo opcional |
| `olfactory_families` | Familias olfativas | `name` y `slug` únicos; descripción opcional |
| `products` | Perfumes | `slug` único, `status` draft/published/archived, `featured`, `version`, `published_at`, notas `text[]` |
| `product_variants` | Tamaños/precio/stock | Uno por `(product_id, size_ml)`, `sku` único, `is_active`, `version`, checks de precio/stock/tamaño |
| `product_images` | Imágenes (metadatos) | `position` único por producto, una `is_primary` por producto, `alt` obligatorio |
| `faqs` | Preguntas frecuentes | `category` texto opcional, `position >= 0`, `is_published` |
| `audit_log` | Auditoría append-only | `actor_id` FK a `user` con `SET NULL`, `action`, `entity`, `diff` JSONB |
| `user` | Administradores | `role` (`owner`/`admin`) con CHECK, `is_active`, email único case-insensitive |
| `session`, `account`, `verification` | Better Auth | Sesiones, credenciales y verificaciones |

No existen `admin_users`, `sessions` ni `faq_categories` separadas: Better Auth
gestiona las tablas de auth y `faqs.category` es texto.

## Invariantes en la base

- Precio/stock ≥ 0; tamaño > 0; versión > 0; orden FAQ ≥ 0; role en owner/admin.
- Unicidad: `products.slug`, `brands.slug/name(lower)`,
  `families.slug/name(lower)`, `variants.sku`, `(product_id, size_ml)`,
  `images.storage_key`, `(product_id, position)`, `email(lower)`.
- Una imagen principal por producto (índice único parcial).
- FK de marca/familia `RESTRICT`; variantes/imágenes `CASCADE`.

## Invariantes en servicios

- Producto publicado ⇒ ≥ 1 imagen y ≥ 1 variante activa con precio > 0.
- Al editar/borrar variantes de un publicado debe quedar ≥ 1 variante activa
  con precio > 0.
- Un publicado no puede quedarse sin imagen; siempre debe haber una principal.
- Un producto conserva ≥ 1 variante.
- Borrado de producto exige el slug exacto; marca/familia/FAQ/variante/imagen
  exigen `ELIMINAR`.
- Toda mutación escribe `audit_log` en la misma transacción; si falla, rollback
  total.

## Búsqueda

`drizzle/0001_search_indexes.sql` crea `immutable_unaccent`,
`immutable_search_text` (minúsculas, sin acentos, solo alfanumérico) e índices
GIN trigram en `products.name` y `brands.name`. La consulta pública usa la
misma normalización, por lo que “jadore” encuentra “J'adore”.

## Paginación

- Público: 12 por página con `?pagina=` (1-based), orden
  `published_at DESC NULLS LAST, id DESC`.
- Admin: listado completo por `updated_at DESC` en F3; paginación/búsqueda
  admin pendiente como mejora.

## Operación

```bash
pnpm db:migrate   # obligatorio antes de build/e2e
pnpm db:seed      # opcional, idempotente
pnpm db:studio    # inspección
```

Ver [base-datos.md](../../operaciones/base-datos.md) para el runbook completo.
