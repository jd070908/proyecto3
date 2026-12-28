import Image from "next/image";

import { cn } from "@/lib/cn";

type ProductImageProps = {
  src: string;
  alt: string;
  sizes: string;
  preload?: boolean;
  className?: string;
};

/**
 * Las rutas internas pasan por el optimizador de next/image. Las URLs externas
 * (metadatos cargados en F3/F4) se sirven sin optimizar hasta configurar los
 * hosts permitidos de UploadThing en F4.1.
 */
export function ProductImage({
  src,
  alt,
  sizes,
  preload = false,
  className,
}: ProductImageProps) {
  const isExternal = /^https?:\/\//i.test(src);

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      preload={preload}
      fetchPriority={preload ? "high" : undefined}
      unoptimized={isExternal}
      className={cn("object-cover", className)}
    />
  );
}
