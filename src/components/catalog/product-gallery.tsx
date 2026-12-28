import type { CatalogImage } from "@/lib/catalog/types";

import { ProductImage } from "./product-image";

type ProductGalleryProps = {
  productName: string;
  images: CatalogImage[];
};

export function ProductGallery({ productName, images }: ProductGalleryProps) {
  const primary = images.find((image) => image.isPrimary) ?? images[0];
  const secondary = images.filter((image) => image.id !== primary?.id);

  if (!primary) {
    return null;
  }

  return (
    <div data-testid="product-gallery" className="space-y-4">
      <div className="relative aspect-[4/5] overflow-hidden border border-line bg-surface">
        <ProductImage
          src={primary.url}
          alt={primary.alt}
          sizes="(min-width: 1024px) 45vw, 100vw"
          preload
        />
      </div>

      {secondary.length > 0 ? (
        <ul
          className="grid grid-cols-3 gap-4"
          aria-label={`Más imágenes de ${productName}`}
        >
          {secondary.map((image) => (
            <li
              key={image.id}
              className="relative aspect-square overflow-hidden border border-line bg-surface"
            >
              <ProductImage
                src={image.url}
                alt={image.alt}
                sizes="(min-width: 1024px) 15vw, 33vw"
              />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
