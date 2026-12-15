"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  addCartItem,
  CART_STORAGE_KEY,
  cartItemCount,
  parseStoredCart,
  removeCartItem,
  serializeCart,
  setCartItemQuantity,
} from "@/lib/cart/storage";
import type { CartLocalItem, CartValidationResult } from "@/lib/cart/types";

export type CartValidationState = {
  status: "idle" | "loading" | "success" | "error";
  data: CartValidationResult | null;
  error: string | null;
};

type CartContextValue = {
  items: CartLocalItem[];
  hydrated: boolean;
  count: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (variantId: string, quantity?: number) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
  validation: CartValidationState;
  retryValidation: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart debe usarse dentro de CartProvider.");
  }
  return context;
}

function extractApiError(body: unknown): string | null {
  if (!body || typeof body !== "object" || !("error" in body)) {
    return null;
  }
  const error = (body as { error?: { message?: unknown } }).error;
  return typeof error?.message === "string" ? error.message : null;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartLocalItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [retryToken, setRetryToken] = useState(0);
  const [validation, setValidation] = useState<CartValidationState>({
    status: "idle",
    data: null,
    error: null,
  });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        setItems(parseStoredCart(window.localStorage.getItem(CART_STORAGE_KEY)));
      } catch {
        setItems([]);
      }
      setHydrated(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, serializeCart(items));
    } catch {
      // El almacenamiento puede estar bloqueado (modo privado); el carrito sigue en memoria.
    }
  }, [items, hydrated]);

  useEffect(() => {
    if (!hydrated || items.length === 0) return;

    const controller = new AbortController();

    async function validate() {
      await Promise.resolve();
      if (controller.signal.aborted) return;

      setValidation({ status: "loading", data: null, error: null });

      try {
        const response = await fetch("/api/cart/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: items.map((item) => ({
              variantId: item.variantId,
              quantity: item.quantity,
            })),
          }),
          signal: controller.signal,
        });

        let body: unknown = null;
        try {
          body = await response.json();
        } catch {
          body = null;
        }

        if (controller.signal.aborted) return;

        if (!response.ok) {
          setValidation({
            status: "error",
            data: null,
            error:
              extractApiError(body) ?? "No pudimos validar tu carrito. Intentá de nuevo.",
          });
          return;
        }

        const maybeOk = body as { ok?: boolean; data?: CartValidationResult } | null;
        if (!maybeOk?.ok || !maybeOk.data) {
          setValidation({
            status: "error",
            data: null,
            error: "No pudimos validar tu carrito. Intentá de nuevo.",
          });
          return;
        }

        setValidation({ status: "success", data: maybeOk.data, error: null });
      } catch {
        if (controller.signal.aborted) return;
        setValidation({
          status: "error",
          data: null,
          error: "No pudimos validar tu carrito. Revisá tu conexión e intentá de nuevo.",
        });
      }
    }

    void validate();
    return () => controller.abort();
  }, [items, hydrated, retryToken]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback((variantId: string, quantity = 1) => {
    setItems((previous) => addCartItem(previous, variantId, quantity));
  }, []);

  const setQuantity = useCallback((variantId: string, quantity: number) => {
    setItems((previous) => setCartItemQuantity(previous, variantId, quantity));
  }, []);

  const removeItem = useCallback((variantId: string) => {
    setItems((previous) => removeCartItem(previous, variantId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const retryValidation = useCallback(() => {
    setRetryToken((token) => token + 1);
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      hydrated,
      count: cartItemCount(items),
      isOpen,
      openCart,
      closeCart,
      addItem,
      setQuantity,
      removeItem,
      clearCart,
      validation,
      retryValidation,
    }),
    [
      items,
      hydrated,
      isOpen,
      openCart,
      closeCart,
      addItem,
      setQuantity,
      removeItem,
      clearCart,
      validation,
      retryValidation,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
