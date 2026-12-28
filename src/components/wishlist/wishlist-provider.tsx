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
  parseStoredWishlist,
  removeWishlistItem,
  serializeWishlist,
  toggleWishlistItem,
  WISHLIST_STORAGE_KEY,
  wishlistItemCount,
} from "@/lib/wishlist/storage";
import type { WishlistItem } from "@/lib/wishlist/types";

type WishlistContextValue = {
  items: WishlistItem[];
  hydrated: boolean;
  count: number;
  isOpen: boolean;
  openWishlist: () => void;
  closeWishlist: () => void;
  hasItem: (slug: string) => boolean;
  toggleItem: (item: WishlistItem) => void;
  removeItem: (slug: string) => void;
  clearWishlist: () => void;
};

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function useWishlist(): WishlistContextValue {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist debe usarse dentro de WishlistProvider.");
  }
  return context;
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        setItems(parseStoredWishlist(window.localStorage.getItem(WISHLIST_STORAGE_KEY)));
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
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, serializeWishlist(items));
    } catch {
      // El almacenamiento puede estar bloqueado; la lista sigue en memoria.
    }
  }, [items, hydrated]);

  const openWishlist = useCallback(() => setIsOpen(true), []);
  const closeWishlist = useCallback(() => setIsOpen(false), []);

  const hasItem = useCallback(
    (slug: string) => items.some((item) => item.slug === slug),
    [items],
  );

  const toggleItem = useCallback((item: WishlistItem) => {
    setItems((previous) => toggleWishlistItem(previous, item));
  }, []);

  const removeItem = useCallback((slug: string) => {
    setItems((previous) => removeWishlistItem(previous, slug));
  }, []);

  const clearWishlist = useCallback(() => {
    setItems([]);
  }, []);

  const value = useMemo<WishlistContextValue>(
    () => ({
      items,
      hydrated,
      count: wishlistItemCount(items),
      isOpen,
      openWishlist,
      closeWishlist,
      hasItem,
      toggleItem,
      removeItem,
      clearWishlist,
    }),
    [
      items,
      hydrated,
      isOpen,
      openWishlist,
      closeWishlist,
      hasItem,
      toggleItem,
      removeItem,
      clearWishlist,
    ],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
