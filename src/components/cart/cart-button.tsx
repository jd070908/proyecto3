"use client";

import { BagIcon } from "@/components/ui/icons";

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
      className="relative inline-flex size-9 items-center justify-center border border-line text-ivory transition-colors hover:border-gold hover:text-gold sm:size-10"
    >
      <BagIcon className="size-[1.1rem]" />
      <span
        data-testid="cart-count"
        aria-hidden
        className={
          visibleCount > 0
            ? "absolute -top-1.5 -right-1.5 inline-flex min-w-4 items-center justify-center border border-gold bg-gold px-1 py-0.5 text-[0.5rem] leading-none text-ink"
            : "hidden"
        }
      >
        {visibleCount}
      </span>
    </button>
  );
}
