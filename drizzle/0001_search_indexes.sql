-- Wrapper IMMUTABLE para poder indexar búsquedas sin acentos con pg_trgm.
CREATE OR REPLACE FUNCTION public.immutable_unaccent(text)
RETURNS text
LANGUAGE sql
IMMUTABLE
PARALLEL SAFE
STRICT
AS $$
  SELECT public.unaccent('public.unaccent', $1)
$$;
--> statement-breakpoint
-- Texto de búsqueda normalizado: minúsculas, sin acentos y solo alfanumérico
-- (permite que "jadore" encuentre "J'adore" y "oud mood" encuentre "Oud Mood").
CREATE OR REPLACE FUNCTION public.immutable_search_text(text)
RETURNS text
LANGUAGE sql
IMMUTABLE
PARALLEL SAFE
STRICT
AS $$
  SELECT regexp_replace(
    public.immutable_unaccent(lower($1)),
    '[^a-z0-9]+',
    '',
    'g'
  )
$$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "products_name_trgm_idx"
  ON "products" USING gin (public.immutable_search_text("name") gin_trgm_ops);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "brands_name_trgm_idx"
  ON "brands" USING gin (public.immutable_search_text("name") gin_trgm_ops);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "products_published_order_idx"
  ON "products" ("published_at" DESC, "id" DESC)
  WHERE "status" = 'published';
