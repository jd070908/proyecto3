import { asc, desc, eq, inArray } from "drizzle-orm";

import type { Database } from "@/db/client";
import { brands, productImages, productVariants, products } from "@/db/schema";
import { buildCartMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

import type {
  CartRequestItem,
  CartValidationResult,
  RejectedCartItem,
  ValidatedCartItem,
} from "./types";

const PLACEHOLDER_IMAGE = "/img/products/placeholder.jpg";

export async function validateCart(
  database: Database,
  items: CartRequestItem[],
  options: { siteUrl: string; whatsappPhone: string },
): Promise<CartValidationResult> {
  if (items.length === 0) {
    return {
      items: [],
      rejected: [],
      totalCents: 0,
      itemCount: 0,
      currency: "USD",
      canCheckout: false,
      whatsappUrl: null,
    };
  }

  const variantIds = items.map((item) => item.variantId);

  const rows = await database
    .select({
      variantId: productVariants.id,
      productId: products.id,
      productName: products.name,
      productSlug: products.slug,
      brandName: brands.name,
      sizeMl: productVariants.sizeMl,
      priceCents: productVariants.priceCents,
      stock: productVariants.stock,
      isActive: productVariants.isActive,
      productStatus: products.status,
    })
    .from(productVariants)
    .innerJoin(products, eq(productVariants.productId, products.id))
    .innerJoin(brands, eq(products.brandId, brands.id))
    .where(inArray(productVariants.id, variantIds));

  const rowById = new Map(rows.map((row) => [row.variantId, row]));

  const productIds = Array.from(new Set(rows.map((row) => row.productId)));
  const imageRows =
    productIds.length > 0
      ? await database
          .select({
            productId: productImages.productId,
            url: productImages.url,
            alt: productImages.alt,
            isPrimary: productImages.isPrimary,
            position: productImages.position,
          })
          .from(productImages)
          .where(inArray(productImages.productId, productIds))
          .orderBy(desc(productImages.isPrimary), asc(productImages.position))
      : [];

  const imageByProduct = new Map<string, { url: string; alt: string }>();
  for (const image of imageRows) {
    if (!imageByProduct.has(image.productId)) {
      imageByProduct.set(image.productId, { url: image.url, alt: image.alt });
    }
  }

  const validItems: ValidatedCartItem[] = [];
  const rejected: RejectedCartItem[] = [];

  for (const requested of items) {
    const row = rowById.get(requested.variantId);

    if (!row) {
      rejected.push({
        variantId: requested.variantId,
        code: "unavailable",
        message: "Producto no disponible.",
      });
      continue;
    }

    const baseRejected = {
      variantId: requested.variantId,
      productName: row.productName,
      brandName: row.brandName,
      sizeMl: row.sizeMl,
    };

    if (row.productStatus !== "published" || !row.isActive || row.priceCents <= 0) {
      rejected.push({
        ...baseRejected,
        code: "unavailable",
        message: "Producto no disponible.",
      });
      continue;
    }

    if (row.stock <= 0) {
      rejected.push({
        ...baseRejected,
        code: "out_of_stock",
        message: "Sin stock.",
      });
      continue;
    }

    if (requested.quantity > row.stock) {
      rejected.push({
        ...baseRejected,
        code: "insufficient_stock",
        message: "No hay stock suficiente para la cantidad solicitada.",
      });
      continue;
    }

    validItems.push({
      variantId: row.variantId,
      productId: row.productId,
      productName: row.productName,
      productSlug: row.productSlug,
      brandName: row.brandName,
      sizeMl: row.sizeMl,
      quantity: requested.quantity,
      unitPriceCents: row.priceCents,
      subtotalCents: row.priceCents * requested.quantity,
      image: imageByProduct.get(row.productId) ?? {
        url: PLACEHOLDER_IMAGE,
        alt: `Imagen de referencia de ${row.productName}`,
      },
    });
  }

  const totalCents = validItems.reduce((total, item) => total + item.subtotalCents, 0);
  const itemCount = validItems.reduce((total, item) => total + item.quantity, 0);

  const message =
    validItems.length > 0 && rejected.length === 0
      ? buildCartMessage(
          validItems.map((item) => ({
            name: item.productName,
            brand: item.brandName,
            sizeMl: item.sizeMl,
            quantity: item.quantity,
            unitPriceCents: item.unitPriceCents,
          })),
          totalCents,
          options.siteUrl,
        )
      : null;
  const whatsappUrl =
    message !== null ? buildWhatsAppUrl(options.whatsappPhone, message) : null;
  const canCheckout =
    validItems.length > 0 && rejected.length === 0 && whatsappUrl !== null;

  return {
    items: validItems,
    rejected,
    totalCents,
    itemCount,
    currency: "USD",
    canCheckout,
    whatsappUrl,
  };
}
