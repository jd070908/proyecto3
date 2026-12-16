import Image from "next/image";

import { ProductImage } from "@/components/catalog/product-image";
import type { CatalogProductCard } from "@/lib/catalog/types";

type HeroShowcaseProps = {
  products: CatalogProductCard[];
};

type ShowcaseFrameProps = {
  product?: CatalogProductCard;
  className: string;
  sizes: string;
  preload?: boolean;
};

function ShowcaseFrame({ product, className, sizes, preload }: ShowcaseFrameProps) {
  if (!product) {
    return null;
  }

  return (
    <figure
      className={`${className} border border-gold/40 bg-ink/90 p-1.5 shadow-[0_0_0_1px_rgba(8,8,8,0.9)]`}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-ink-soft">
        <ProductImage
          src={product.primaryImage.url}
          alt={product.primaryImage.alt}
          sizes={sizes}
          preload={preload}
        />
      </div>
      <figcaption className="flex items-center justify-between gap-2 border-t border-gold/20 bg-ink px-2 py-2">
        <span className="truncate text-[0.48rem] font-semibold tracking-[0.22em] text-gold uppercase">
          {product.brandName}
        </span>
        <span className="truncate font-display text-[0.82rem] font-light text-ivory">
          {product.name}
        </span>
      </figcaption>
    </figure>
  );
}

export function HeroShowcase({ products }: HeroShowcaseProps) {
  if (products.length === 0) {
    return (
      <div
        data-testid="hero-showcase"
        className="relative mx-auto aspect-[4/5] w-full max-w-[34rem] border border-gold/40 bg-ink/90 p-3 lg:mx-0"
      >
        <div className="relative h-full w-full overflow-hidden bg-ink-soft">
          <Image
            src="/img/brand/sesgo-logo.jpg"
            alt="Logo de SESGO PERFUM, perfumería árabe y de diseñador"
            fill
            sizes="(min-width: 1024px) 32vw, 80vw"
            className="object-cover"
          />
        </div>
      </div>
    );
  }

  const [mainProduct, secondProduct, thirdProduct] = products;

  return (
    <div
      data-testid="hero-showcase"
      className="relative mx-auto aspect-[4/5] w-full max-w-[34rem] lg:mx-0"
    >
      <div
        aria-hidden
        className="absolute top-[8%] right-[4%] h-[72%] w-[72%] border border-gold/20"
      />
      <ShowcaseFrame
        product={secondProduct ?? mainProduct}
        className="absolute top-0 left-0 z-20 w-[48%] -rotate-[1.5deg]"
        sizes="(min-width: 1024px) 16vw, (min-width: 640px) 24vw, 42vw"
      />
      <ShowcaseFrame
        product={mainProduct}
        className="absolute top-[9%] right-0 z-10 w-[62%] rotate-[1.2deg]"
        sizes="(min-width: 1024px) 24vw, (min-width: 640px) 34vw, 56vw"
        preload
      />
      <ShowcaseFrame
        product={thirdProduct ?? secondProduct ?? mainProduct}
        className="absolute bottom-0 left-[10%] z-30 w-[48%] rotate-[1deg] sm:left-[16%]"
        sizes="(min-width: 1024px) 16vw, (min-width: 640px) 24vw, 44vw"
      />
    </div>
  );
}
