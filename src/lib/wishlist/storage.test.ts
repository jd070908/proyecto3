import { describe, expect, it } from "vitest";

import {
  parseStoredWishlist,
  removeWishlistItem,
  serializeWishlist,
  toggleWishlistItem,
  wishlistItemCount,
} from "./storage";
import type { WishlistItem } from "./types";

const ITEM_A: WishlistItem = {
  slug: "khamrah",
  name: "Khamrah",
  brandName: "Lattafa",
  imageUrl: "/img/products/lattafa/lattafa-khamrah/01.jpg",
  imageAlt: "Frasco de Khamrah de Lattafa",
};

const ITEM_B: WishlistItem = {
  slug: "9pm-night-out",
  name: "9PM Night Out",
  brandName: "Afnan",
  imageUrl: "/img/products/afnan/afnan-9pm-night-out/01.jpg",
  imageAlt: "Frasco de 9PM Night Out de Afnan",
};

describe("lista de deseos local", () => {
  it("agrega, quita y alterna fragancias por slug", () => {
    const added = toggleWishlistItem([], ITEM_A);
    expect(added).toEqual([ITEM_A]);
    expect(wishlistItemCount(added)).toBe(1);

    const withSecond = toggleWishlistItem(added, ITEM_B);
    expect(withSecond).toEqual([ITEM_A, ITEM_B]);

    expect(toggleWishlistItem(withSecond, ITEM_A)).toEqual([ITEM_B]);
    expect(removeWishlistItem(withSecond, ITEM_B.slug)).toEqual([ITEM_A]);
  });

  it("ignora ítems inválidos y URLs peligrosas", () => {
    expect(
      toggleWishlistItem([], {
        ...ITEM_A,
        slug: "Slug inválido",
      }),
    ).toEqual([]);
    expect(
      toggleWishlistItem([], {
        ...ITEM_A,
        imageUrl: "javascript:alert(1)",
      }),
    ).toEqual([]);
    expect(
      toggleWishlistItem([], {
        ...ITEM_A,
        imageUrl: "//host-malicioso.test/imagen.jpg",
      }),
    ).toEqual([]);
    expect(
      toggleWishlistItem([], {
        ...ITEM_A,
        name: "   ",
      }),
    ).toEqual([]);
  });

  it("sanea localStorage corrupto, duplicados y campos extra", () => {
    expect(parseStoredWishlist(null)).toEqual([]);
    expect(parseStoredWishlist("{json roto")).toEqual([]);
    expect(parseStoredWishlist(JSON.stringify({ a: 1 }))).toEqual([]);

    const raw = JSON.stringify([
      { ...ITEM_A, email: "no-se-guarda@example.test" },
      ITEM_A,
      ITEM_B,
      null,
      { ...ITEM_B, slug: "x" },
    ]);

    expect(parseStoredWishlist(raw)).toEqual([ITEM_A, ITEM_B]);
    expect(parseStoredWishlist(serializeWishlist([ITEM_A, ITEM_B]))).toEqual([
      ITEM_A,
      ITEM_B,
    ]);
    expect(serializeWishlist([{ ...ITEM_A, email: "x" } as WishlistItem])).not.toContain(
      "email",
    );
  });
});
