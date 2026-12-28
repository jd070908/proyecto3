import Link from "next/link";
import type { ReactNode } from "react";

import { WishlistToggle } from "@/components/wishlist/wishlist-toggle";
import { formatUsd } from "@/lib/money";
import type { CatalogProductCard } from "@/lib/catalog/types";

import { ProductImage } from "./product-image";

type ProductCardProps = {
  product: CatalogProductCard;
  action?: ReactNode;
};

export function ProductCard({ product, action }: ProductCardProps) {
  const priceLabel =
    product.priceFromCents === null
      ? "Consultar precio"
      : `${product.variantCount > 1 ? "Desde " : ""}${formatUsd(product.priceFromCents)}`;

  return (
    <article data-testid="product-card" className="relative h-full">
      <div className="group relative flex h-full flex-col border border-line bg-surface transition-colors duration-300 focus-within:border-gold/50 hover:border-gold/60">
        <span
          aria-hidden
          className="absolute inset-x-0 top-0 z-10 h-px origin-left scale-x-0 bg-gold transition-transform duration-300 group-focus-within:scale-x-100 group-hover:scale-x-100 motion-reduce:transition-none"
        />

        <Link
          href={`/perfumes/${product.slug}`}
          className="flex flex-1 flex-col outline-none"
        >
          <div
            data-testid="product-card-image"
            className="relative aspect-square overflow-hidden bg-ink-soft"
          >
            <ProductImage
              src={product.primaryImage.url}
              alt={product.primaryImage.alt}
              sizes="(min-width: 1280px) 23vw, (min-width: 768px) 33vw, 50vw"
              className="transition-transform duration-500 group-hover:scale-[1.025] group-focus-visible:scale-[1.025] motion-reduce:transition-none"
            />
            <span
              className={
                product.inStock
                  ? "absolute top-3 left-3 border border-gold/50 bg-ink/90 px-2.5 py-1 text-[0.5rem] font-semibold tracking-[0.2em] text-gold uppercase"
                  : "absolute top-3 left-3 border border-line bg-ink/90 px-2.5 py-1 text-[0.5rem] font-semibold tracking-[0.2em] text-muted uppercase"
              }
            >
              {product.inStock ? "Disponible" : "Sin stock"}
            </span>
          </div>

          <div className="flex flex-1 flex-col p-4 sm:p-5">
            <p className="text-[0.5rem] font-semibold tracking-[0.24em] text-gold uppercase sm:text-[0.55rem] sm:tracking-[0.26em]">
              {product.brandName}
            </p>
            <h2 className="mt-2.5 font-display text-xl leading-tight font-light text-ivory transition-colors group-hover:text-gold group-focus-visible:text-gold sm:mt-3 sm:text-2xl">
              {product.name}
            </h2>
            <p className="mt-2 text-[0.68rem] text-muted sm:text-xs">
              {product.familyName} · {product.type === "arabe" ? "Árabe" : "Diseñador"}
            </p>
          </div>
        </Link>

        <div className="flex flex-col gap-3 border-t border-line px-4 pt-3.5 pb-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:pt-4 sm:pb-5">
          <span
            data-testid="product-card-price"
            className="text-xs font-medium text-ivory sm:text-sm"
          >
            {priceLabel}
          </span>
          {action ?? (
            <span
              aria-hidden
              className="text-[0.5rem] font-semibold tracking-[0.2em] text-gold uppercase sm:text-[0.58rem] sm:tracking-[0.22em]"
            >
              Ver ficha
            </span>
          )}
        </div>

        <WishlistToggle
          item={{
            slug: product.slug,
            name: product.name,
            brandName: product.brandName,
            imageUrl: product.primaryImage.url,
            imageAlt: product.primaryImage.alt,
          }}
          className="absolute top-2 right-2 z-10 size-8 sm:top-3 sm:right-3 sm:size-9"
        />
      </div>
    </article>
  );
}
