import type { CartLocalItem } from "./types";

export const CART_STORAGE_KEY = "sesgo-perfum:cart:v1";
export const CART_MAX_QUANTITY = 99;
export const CART_MAX_ITEMS = 50;

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isCartVariantId(value: unknown): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value);
}

export function sanitizeCartQuantity(value: unknown): number | null {
  const number =
    typeof value === "number"
      ? value
      : typeof value === "string" && /^\d+$/.test(value.trim())
        ? Number(value.trim())
        : Number.NaN;

  if (!Number.isInteger(number) || number < 1 || number > CART_MAX_QUANTITY) {
    return null;
  }

  return number;
}

export function parseStoredCart(raw: string | null): CartLocalItem[] {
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

  const merged = new Map<string, number>();

  for (const entry of parsed) {
    if (!entry || typeof entry !== "object") {
      continue;
    }

    const candidate = entry as { variantId?: unknown; quantity?: unknown };
    if (!isCartVariantId(candidate.variantId)) {
      continue;
    }

    const quantity = sanitizeCartQuantity(candidate.quantity);
    if (quantity === null) {
      continue;
    }

    const current = merged.get(candidate.variantId) ?? 0;
    merged.set(candidate.variantId, Math.min(CART_MAX_QUANTITY, current + quantity));
  }

  return Array.from(merged, ([variantId, quantity]) => ({ variantId, quantity })).slice(
    0,
    CART_MAX_ITEMS,
  );
}

export function serializeCart(items: CartLocalItem[]): string {
  return JSON.stringify(items);
}

export function addCartItem(
  items: CartLocalItem[],
  variantId: string,
  quantity = 1,
): CartLocalItem[] {
  if (!isCartVariantId(variantId)) {
    return items;
  }

  const safeQuantity = sanitizeCartQuantity(quantity);
  if (safeQuantity === null) {
    return items;
  }

  const existing = items.find((item) => item.variantId === variantId);
  if (existing) {
    return items.map((item) =>
      item.variantId === variantId
        ? {
            ...item,
            quantity: Math.min(CART_MAX_QUANTITY, item.quantity + safeQuantity),
          }
        : item,
    );
  }

  if (items.length >= CART_MAX_ITEMS) {
    return items;
  }

  return [...items, { variantId, quantity: safeQuantity }];
}

export function setCartItemQuantity(
  items: CartLocalItem[],
  variantId: string,
  quantity: number,
): CartLocalItem[] {
  const safeQuantity = sanitizeCartQuantity(quantity);
  if (safeQuantity === null) {
    return items;
  }

  return items.map((item) =>
    item.variantId === variantId ? { ...item, quantity: safeQuantity } : item,
  );
}

export function removeCartItem(
  items: CartLocalItem[],
  variantId: string,
): CartLocalItem[] {
  return items.filter((item) => item.variantId !== variantId);
}

export function cartItemCount(items: CartLocalItem[]): number {
  return items.reduce((total, item) => total + item.quantity, 0);
}
