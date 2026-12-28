"use client";

import { HeartIcon } from "@/components/ui/icons";

import { useWishlist } from "./wishlist-provider";

export function WishlistButton() {
  const { count, hydrated, openWishlist } = useWishlist();
  const visibleCount = hydrated ? count : 0;
  const label =
    visibleCount > 0
      ? `Abrir lista de deseos, ${visibleCount} ${
          visibleCount === 1 ? "fragancia guardada" : "fragancias guardadas"
        }`
      : "Abrir lista de deseos";

  return (
    <button
      type="button"
      onClick={openWishlist}
      aria-label={label}
      data-testid="wishlist-trigger"
      className="relative inline-flex size-9 items-center justify-center border border-line text-ivory transition-colors hover:border-gold hover:text-gold sm:size-10"
    >
      <HeartIcon className="size-[1.1rem]" filled={visibleCount > 0} />
      <span
        data-testid="wishlist-count"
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
