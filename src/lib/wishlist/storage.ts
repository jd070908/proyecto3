import type { WishlistItem } from "./types";

export const WISHLIST_STORAGE_KEY = "sesgo-perfum:wishlist:v1";
export const WISHLIST_MAX_ITEMS = 50;

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_TEXT_LENGTH = 160;

function normalizeText(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const normalized = value.trim().replace(/\s+/g, " ").slice(0, MAX_TEXT_LENGTH);
  return normalized.length > 0 ? normalized : null;
}

function normalizeImageUrl(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const url = value.trim();
  if (
    url.startsWith("/") &&
    !url.startsWith("//") &&
    !url.includes("\\") &&
    url.length <= 500
  ) {
    return url;
  }

  if (url.startsWith("https://") && url.length <= 500) {
    return url;
  }

  return null;
}

export function sanitizeWishlistItem(value: unknown): WishlistItem | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const candidate = value as Record<string, unknown>;
  const slug =
    typeof candidate.slug === "string" ? candidate.slug.trim().toLowerCase() : "";
  const name = normalizeText(candidate.name);
  const brandName = normalizeText(candidate.brandName);
  const imageUrl = normalizeImageUrl(candidate.imageUrl);
  const imageAlt = normalizeText(candidate.imageAlt);

  if (
    !SLUG_PATTERN.test(slug) ||
    slug.length < 2 ||
    slug.length > 90 ||
    !name ||
    !brandName ||
    !imageUrl ||
    !imageAlt
  ) {
    return null;
  }

  return { slug, name, brandName, imageUrl, imageAlt };
}

export function parseStoredWishlist(raw: string | null): WishlistItem[] {
  if (!raw) {
    return [];
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }

  if (!Array.isArray(parsed)) {
    return [];
  }

  const bySlug = new Map<string, WishlistItem>();

  for (const entry of parsed) {
    const item = sanitizeWishlistItem(entry);
    if (!item || bySlug.has(item.slug)) {
      continue;
    }

    bySlug.set(item.slug, item);
    if (bySlug.size >= WISHLIST_MAX_ITEMS) {
      break;
    }
  }

  return Array.from(bySlug.values());
}

export function serializeWishlist(items: WishlistItem[]): string {
  return JSON.stringify(
    items.map((item) => ({
      slug: item.slug,
      name: item.name,
      brandName: item.brandName,
      imageUrl: item.imageUrl,
      imageAlt: item.imageAlt,
    })),
  );
}

export function toggleWishlistItem(
  items: WishlistItem[],
  item: WishlistItem,
): WishlistItem[] {
  const safeItem = sanitizeWishlistItem(item);
  if (!safeItem) {
    return items;
  }

  if (items.some((entry) => entry.slug === safeItem.slug)) {
    return removeWishlistItem(items, safeItem.slug);
  }

  if (items.length >= WISHLIST_MAX_ITEMS) {
    return items;
  }

  return [...items, safeItem];
}

export function removeWishlistItem(items: WishlistItem[], slug: string): WishlistItem[] {
  return items.filter((item) => item.slug !== slug);
}

export function wishlistItemCount(items: WishlistItem[]): number {
  return items.length;
}
