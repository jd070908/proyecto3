"use client";

import { useCart } from "./cart-provider";

export function CartButton() {
  const { count, hydrated, openCart } = useCart();
  const visibleCount = hydrated ? count : 0;
  const label =
    visibleCount > 0
      ? `Abrir carrito, ${visibleCount} ${visibleCount === 1 ? "producto" : "productos"}`
      : "Abrir carrito";

  return (
    <button
      type="button"
      onClick={openCart}
      aria-label={label}
      className="relative inline-flex items-center gap-2 border border-line px-4 py-2.5 text-[0.6rem] font-semibold tracking-[0.22em] text-ivory uppercase transition-colors hover:border-gold hover:text-gold"
    >
      Carrito
      <span
        data-testid="cart-count"
        aria-hidden
        className={
          visibleCount > 0
            ? "inline-flex min-w-5 items-center justify-center border border-gold bg-gold px-1.5 py-0.5 text-[0.58rem] leading-none text-ink"
            : "hidden"
        }
      >
        {visibleCount}
      </span>
    </button>
  );
}
