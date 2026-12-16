import Link from "next/link";

import { WishlistToggle } from "@/components/wishlist/wishlist-toggle";
import { formatUsd } from "@/lib/money";
import type { CatalogProductCard } from "@/lib/catalog/types";

import { ProductImage } from "./product-image";

export function ProductCard({ product }: { product: CatalogProductCard }) {
  const priceLabel =
    product.priceFromCents === null
      ? "Consultar precio"
      : `${product.variantCount > 1 ? "Desde " : ""}${formatUsd(product.priceFromCents)}`;

  return (
    <article data-testid="product-card" className="relative h-full">
      <Link
        href={`/perfumes/${product.slug}`}
        className="group flex h-full flex-col border border-line bg-surface transition-colors duration-200 hover:border-gold/60 focus-visible:border-gold/60"
      >
        <div className="relative aspect-[4/5] overflow-hidden bg-ink-soft">
          <ProductImage
            src={product.primaryImage.url}
            alt={product.primaryImage.alt}
            sizes="(min-width: 1280px) 24vw, (min-width: 768px) 33vw, 100vw"
            className="transition-transform duration-500 group-hover:scale-[1.03] group-focus-visible:scale-[1.03] motion-reduce:transition-none"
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

          <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-t border-line pt-4 sm:pt-5">
            <span
              data-testid="product-card-price"
              className="text-xs font-medium text-ivory sm:text-sm"
            >
              {priceLabel}
            </span>
            <span
              aria-hidden
              className="text-[0.5rem] font-semibold tracking-[0.2em] text-gold uppercase sm:text-[0.58rem] sm:tracking-[0.22em]"
            >
              Ver ficha
            </span>
          </div>
        </div>
      </Link>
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
    </article>
  );
}
