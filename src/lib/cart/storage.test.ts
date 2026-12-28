import { describe, expect, it } from "vitest";

import {
  addCartItem,
  cartItemCount,
  parseStoredCart,
  removeCartItem,
  serializeCart,
  setCartItemQuantity,
} from "./storage";

const ID_A = "11111111-1111-4111-8111-111111111111";
const ID_B = "22222222-2222-4222-8222-222222222222";

describe("carrito local", () => {
  it("agrega ítems, suma cantidades y respeta el máximo", () => {
    const first = addCartItem([], ID_A, 1);
    expect(first).toEqual([{ variantId: ID_A, quantity: 1 }]);

    const second = addCartItem(first, ID_A, 2);
    expect(second).toEqual([{ variantId: ID_A, quantity: 3 }]);

    const capped = addCartItem([{ variantId: ID_A, quantity: 99 }], ID_A, 1);
    expect(capped[0]?.quantity).toBe(99);
    expect(cartItemCount(capped)).toBe(99);
  });

  it("ignora IDs o cantidades inválidas al agregar", () => {
    expect(addCartItem([], "no-es-uuid", 1)).toEqual([]);
    expect(addCartItem([], ID_A, 0)).toEqual([]);
    expect(addCartItem([], ID_A, 1.5)).toEqual([]);
    expect(addCartItem([], ID_A, 100)).toEqual([]);
  });

  it("actualiza cantidades y quita ítems", () => {
    const items = [
      { variantId: ID_A, quantity: 1 },
      { variantId: ID_B, quantity: 2 },
    ];

    expect(setCartItemQuantity(items, ID_A, 4)).toEqual([
      { variantId: ID_A, quantity: 4 },
      { variantId: ID_B, quantity: 2 },
    ]);
    expect(setCartItemQuantity(items, ID_A, 0)).toEqual(items);
    expect(removeCartItem(items, ID_A)).toEqual([{ variantId: ID_B, quantity: 2 }]);
  });

  it("sanea localStorage corrupto, duplicados y cantidades fuera de rango", () => {
    expect(parseStoredCart(null)).toEqual([]);
    expect(parseStoredCart("{json roto")).toEqual([]);
    expect(parseStoredCart(JSON.stringify({ a: 1 }))).toEqual([]);

    const raw = JSON.stringify([
      { variantId: ID_A, quantity: 2 },
      { variantId: ID_A, quantity: 3 },
      { variantId: ID_B, quantity: -1 },
      { variantId: "invalido", quantity: 1 },
      null,
    ]);

    expect(parseStoredCart(raw)).toEqual([{ variantId: ID_A, quantity: 5 }]);
    expect(parseStoredCart(serializeCart([{ variantId: ID_B, quantity: 1 }]))).toEqual([
      { variantId: ID_B, quantity: 1 },
    ]);
  });
});
