export const CATALOG_PAGE_SIZE = 12;
export const CATALOG_MAX_PAGE = 9999;
export const PRODUCT_TYPES = ["arabe", "disenador"] as const;

export type ProductTypeFilter = (typeof PRODUCT_TYPES)[number];

export type CatalogSearchParams = Record<string, string | string[] | undefined>;

export type CatalogFilters = {
  brand?: string;
  type?: ProductTypeFilter;
  family?: string;
  q?: string;
  page: number;
};

export type CatalogFilterInput = {
  brand?: string | null;
  type?: string | null;
  family?: string | null;
  q?: string | null;
  page?: number | string | null;
};

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_QUERY_LENGTH = 80;

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function firstInputValue(value: string | number | null | undefined): string | undefined {
  if (typeof value === "number") {
    return Number.isFinite(value) ? String(value) : undefined;
  }
  return typeof value === "string" ? value : undefined;
}

export function normalizeCatalogSlug(
  value: string | null | undefined,
): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  const normalized = value.trim().toLowerCase();
  if (normalized.length < 2 || normalized.length > 90) {
    return undefined;
  }

  return SLUG_PATTERN.test(normalized) ? normalized : undefined;
}

export function normalizeProductType(
  value: string | null | undefined,
): ProductTypeFilter | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  const normalized = value.trim().toLowerCase();
  return (PRODUCT_TYPES as readonly string[]).includes(normalized)
    ? (normalized as ProductTypeFilter)
    : undefined;
}

export function normalizeSearchQuery(
  value: string | null | undefined,
): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  const normalized = value.trim().replace(/\s+/g, " ").slice(0, MAX_QUERY_LENGTH);
  return normalized.length > 0 ? normalized : undefined;
}

function normalizePage(value: string | number | null | undefined): number {
  const raw = firstInputValue(value)?.trim();

  if (!raw || !/^\d+$/.test(raw)) {
    return 1;
  }

  const parsed = Number(raw);
  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    return 1;
  }

  return Math.min(parsed, CATALOG_MAX_PAGE);
}

export function normalizeCatalogFilters(input: CatalogFilterInput): CatalogFilters {
  const filters: CatalogFilters = {
    page: normalizePage(input.page),
  };

  const brand = normalizeCatalogSlug(input.brand);
  const type = normalizeProductType(input.type);
  const family = normalizeCatalogSlug(input.family);
  const q = normalizeSearchQuery(input.q);

  if (brand) filters.brand = brand;
  if (type) filters.type = type;
  if (family) filters.family = family;
  if (q) filters.q = q;

  return filters;
}

export function parseCatalogFilters(
  searchParams: CatalogSearchParams = {},
): CatalogFilters {
  return normalizeCatalogFilters({
    brand: firstValue(searchParams.marca),
    type: firstValue(searchParams.tipo),
    family: firstValue(searchParams.familia),
    q: firstValue(searchParams.q),
    page: firstValue(searchParams.pagina),
  });
}

export function hasActiveFilters(filters: Partial<CatalogFilters>): boolean {
  return Boolean(filters.brand || filters.type || filters.family || filters.q);
}

export function buildCatalogHref(input: CatalogFilterInput = {}): string {
  const filters = normalizeCatalogFilters(input);
  const params = new URLSearchParams();

  if (filters.brand) params.set("marca", filters.brand);
  if (filters.type) params.set("tipo", filters.type);
  if (filters.family) params.set("familia", filters.family);
  if (filters.q) params.set("q", filters.q);
  if (filters.page > 1) params.set("pagina", String(filters.page));

  const query = params.toString();
  return query ? `/catalogo?${query}` : "/catalogo";
}

export function getCatalogPageCount(total: number, pageSize = CATALOG_PAGE_SIZE): number {
  if (!Number.isFinite(total) || total <= 0 || pageSize <= 0) {
    return 0;
  }

  return Math.ceil(total / pageSize);
}
