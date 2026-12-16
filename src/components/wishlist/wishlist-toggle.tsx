"use client";

import { HeartIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { WishlistItem } from "@/lib/wishlist/types";

import { useWishlist } from "./wishlist-provider";

type WishlistToggleProps = {
  item: WishlistItem;
  showLabel?: boolean;
  className?: string;
};

export function WishlistToggle({
  item,
  showLabel = false,
  className,
}: WishlistToggleProps) {
  const { hydrated, hasItem, toggleItem } = useWishlist();
  const saved = hydrated && hasItem(item.slug);
  const label = saved
    ? `Quitar ${item.name} de la lista de deseos`
    : `Agregar ${item.name} a la lista de deseos`;

  return (
    <button
      type="button"
      onClick={() => toggleItem(item)}
      aria-label={showLabel ? undefined : label}
      aria-pressed={saved}
      data-testid="wishlist-toggle"
      className={cn(
        "inline-flex items-center justify-center gap-2 border border-line bg-ink/80 text-ivory transition-colors hover:border-gold hover:text-gold focus-visible:border-gold",
        saved && "border-gold/70 text-gold",
        showLabel
          ? "px-4 py-2.5 text-[0.58rem] font-semibold tracking-[0.2em] uppercase"
          : "size-9",
        className,
      )}
    >
      <HeartIcon className="size-[1.05rem]" filled={saved} />
      {showLabel ? (
        <span>{saved ? "En tu lista de deseos" : "Guardar en lista de deseos"}</span>
      ) : null}
    </button>
  );
}
