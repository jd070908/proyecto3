export const CATALOG_PAGE_SIZE = 12;
export const CATALOG_MAX_PAGE = 9999;
export const CATALOG_MAX_PRICE_CENTS = 99999 * 100;
export const PRODUCT_TYPES = ["arabe", "disenador"] as const;
export const PRODUCT_GENDERS = ["femenino", "masculino", "unisex"] as const;

export type ProductTypeFilter = (typeof PRODUCT_TYPES)[number];
export type ProductGenderFilter = (typeof PRODUCT_GENDERS)[number];

export type CatalogSearchParams = Record<string, string | string[] | undefined>;

export type CatalogFilters = {
  brand?: string;
  type?: ProductTypeFilter;
  family?: string;
  gender?: ProductGenderFilter;
  available?: boolean;
  minPriceCents?: number;
  maxPriceCents?: number;
  q?: string;
  page: number;
};

export type CatalogFilterInput = {
  brand?: string | null;
  type?: string | null;
  family?: string | null;
  gender?: string | null;
  available?: string | boolean | null;
  minPrice?: string | number | null;
  maxPrice?: string | number | null;
  minPriceCents?: number | null;
  maxPriceCents?: number | null;
  q?: string | null;
  page?: number | string | null;
};

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_QUERY_LENGTH = 80;
const PRICE_PATTERN = /^(\d{1,5})(?:[.,](\d{1,2}))?$/;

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

export function normalizeProductGender(
  value: string | null | undefined,
): ProductGenderFilter | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  const normalized = value.trim().toLowerCase();
  return (PRODUCT_GENDERS as readonly string[]).includes(normalized)
    ? (normalized as ProductGenderFilter)
    : undefined;
}

export function normalizeAvailability(
  value: string | boolean | null | undefined,
): boolean | undefined {
  if (typeof value === "boolean") {
    return value ? true : undefined;
  }
  if (typeof value !== "string") {
    return undefined;
  }

  const normalized = value.trim().toLowerCase();
  return normalized === "1" || normalized === "true" ? true : undefined;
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

function normalizePriceCents(value: number | null | undefined): number | undefined {
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value <= 0 ||
    value > CATALOG_MAX_PRICE_CENTS
  ) {
    return undefined;
  }

  return value;
}

function parsePriceInputToCents(
  value: string | number | null | undefined,
): number | undefined {
  const raw = firstInputValue(value)?.trim();
  if (!raw) {
    return undefined;
  }

  const match = PRICE_PATTERN.exec(raw);
  if (!match) {
    return undefined;
  }

  const dollars = Number(match[1]);
  const cents = Number((match[2] ?? "").padEnd(2, "0"));
  const total = dollars * 100 + cents;
  return total > 0 && total <= CATALOG_MAX_PRICE_CENTS ? total : undefined;
}

function formatCentsForUrl(cents: number): string {
  const dollars = Math.floor(cents / 100);
  const remainder = cents % 100;
  if (remainder === 0) {
    return String(dollars);
  }

  const fraction = String(remainder).padStart(2, "0").replace(/0+$/, "");
  return `${dollars}.${fraction}`;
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
  const gender = normalizeProductGender(input.gender);
  const available = normalizeAvailability(input.available);
  const q = normalizeSearchQuery(input.q);
  let minPriceCents =
    normalizePriceCents(input.minPriceCents) ?? parsePriceInputToCents(input.minPrice);
  let maxPriceCents =
    normalizePriceCents(input.maxPriceCents) ?? parsePriceInputToCents(input.maxPrice);

  if (minPriceCents && maxPriceCents && minPriceCents > maxPriceCents) {
    [minPriceCents, maxPriceCents] = [maxPriceCents, minPriceCents];
  }

  if (brand) filters.brand = brand;
  if (type) filters.type = type;
  if (family) filters.family = family;
  if (gender) filters.gender = gender;
  if (available) filters.available = true;
  if (minPriceCents) filters.minPriceCents = minPriceCents;
  if (maxPriceCents) filters.maxPriceCents = maxPriceCents;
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
    gender: firstValue(searchParams.genero),
    available: firstValue(searchParams.disponible),
    minPrice: firstValue(searchParams.precioMin),
    maxPrice: firstValue(searchParams.precioMax),
    q: firstValue(searchParams.q),
    page: firstValue(searchParams.pagina),
  });
}

export function hasActiveFilters(filters: Partial<CatalogFilters>): boolean {
  return Boolean(
    filters.brand ||
    filters.type ||
    filters.family ||
    filters.gender ||
    filters.available ||
    filters.minPriceCents ||
    filters.maxPriceCents ||
    filters.q,
  );
}

export function buildCatalogHref(input: CatalogFilterInput = {}): string {
  const filters = normalizeCatalogFilters(input);
  const params = new URLSearchParams();

  if (filters.brand) params.set("marca", filters.brand);
  if (filters.type) params.set("tipo", filters.type);
  if (filters.family) params.set("familia", filters.family);
  if (filters.gender) params.set("genero", filters.gender);
  if (filters.available) params.set("disponible", "1");
  if (filters.minPriceCents) {
    params.set("precioMin", formatCentsForUrl(filters.minPriceCents));
  }
  if (filters.maxPriceCents) {
    params.set("precioMax", formatCentsForUrl(filters.maxPriceCents));
  }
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
