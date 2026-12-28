import { randomUUID } from "node:crypto";

import { and, asc, eq, gt, ne, sql } from "drizzle-orm";

import type { Database, Transaction } from "@/db/client";
import { productImages, productVariants, products } from "@/db/schema";

import { recordAudit } from "./audit";
import { DomainError, toMutationError, type MutationResult } from "./errors";
import {
  getPublishReadinessError,
  getVariantPublishError,
  type ImageInput,
  type ProductInput,
  type VariantInput,
} from "./schemas";

const PLACEHOLDER_IMAGE_URL = "/img/products/placeholder.jpg";

function productSnapshot(input: ProductInput) {
  return {
    name: input.name,
    slug: input.slug,
    brandId: input.brandId,
    familyId: input.familyId,
    type: input.type,
    gender: input.gender,
    concentration: input.concentration,
    notesTop: input.notesTop,
    notesHeart: input.notesHeart,
    notesBase: input.notesBase,
    description: input.description || null,
    featured: input.featured,
  };
}

function variantSnapshot(input: VariantInput) {
  return {
    sizeMl: input.sizeMl,
    priceCents: input.priceCents,
    stock: input.stock,
    sku: input.sku,
    isActive: input.isActive,
  };
}

async function loadProductForUpdate(tx: Transaction, productId: string) {
  const [product] = await tx
    .select()
    .from(products)
    .where(eq(products.id, productId))
    .for("update");

  if (!product) {
    throw new DomainError("not_found", "El producto ya no existe.");
  }

  return product;
}

async function loadVariantForUpdate(tx: Transaction, variantId: string) {
  const [preview] = await tx
    .select()
    .from(productVariants)
    .where(eq(productVariants.id, variantId))
    .limit(1);

  if (!preview) {
    throw new DomainError("not_found", "La variante ya no existe.");
  }

  // Se bloquea primero el producto: todas las mutaciones de variantes e
  // imágenes siguen este orden para no romper invariantes multi-fila ni
  // provocar deadlocks.
  const product = await loadProductForUpdate(tx, preview.productId);

  const [variant] = await tx
    .select()
    .from(productVariants)
    .where(eq(productVariants.id, variantId))
    .for("update");

  if (!variant) {
    throw new DomainError("not_found", "La variante ya no existe.");
  }

  return { variant, product };
}

async function loadImageForUpdate(tx: Transaction, imageId: string) {
  const [preview] = await tx
    .select()
    .from(productImages)
    .where(eq(productImages.id, imageId))
    .limit(1);

  if (!preview) {
    throw new DomainError("not_found", "La imagen ya no existe.");
  }

  const product = await loadProductForUpdate(tx, preview.productId);

  const [image] = await tx
    .select({
      id: productImages.id,
      productId: productImages.productId,
      storageKey: productImages.storageKey,
      url: productImages.url,
      alt: productImages.alt,
      position: productImages.position,
      isPrimary: productImages.isPrimary,
    })
    .from(productImages)
    .where(eq(productImages.id, imageId))
    .for("update");

  if (!image) {
    throw new DomainError("not_found", "La imagen ya no existe.");
  }

  return { image, product };
}

function assertVersion(
  currentVersion: number,
  expectedVersion: number,
  entity: "producto" | "variante",
) {
  if (currentVersion !== expectedVersion) {
    throw new DomainError(
      "conflict",
      `Otro administrador modificó este ${entity}. Recarga la página e intenta de nuevo.`,
    );
  }
}

async function countImages(tx: Transaction, productId: string) {
  const [row] = await tx
    .select({ total: sql<number>`count(*)::int` })
    .from(productImages)
    .where(eq(productImages.productId, productId));

  return row?.total ?? 0;
}

async function countActivePricedVariants(
  tx: Transaction,
  productId: string,
  excludeVariantId?: string,
) {
  const conditions = [
    eq(productVariants.productId, productId),
    eq(productVariants.isActive, true),
    gt(productVariants.priceCents, 0),
  ];

  if (excludeVariantId) {
    conditions.push(ne(productVariants.id, excludeVariantId));
  }

  const [row] = await tx
    .select({ total: sql<number>`count(*)::int` })
    .from(productVariants)
    .where(and(...conditions));

  return row?.total ?? 0;
}

export async function createProduct(
  database: Database,
  actorId: string,
  input: { product: ProductInput; variant: VariantInput },
): Promise<MutationResult<{ id: string; version: number }>> {
  try {
    const data = await database.transaction(async (tx) => {
      const [product] = await tx
        .insert(products)
        .values({
          ...productSnapshot(input.product),
          status: "draft",
        })
        .returning({ id: products.id, version: products.version });

      if (!product) {
        throw new DomainError("validation", "No se pudo crear el producto.");
      }

      await tx.insert(productVariants).values({
        productId: product.id,
        ...variantSnapshot(input.variant),
      });

      await tx.insert(productImages).values({
        productId: product.id,
        storageKey: `products/${input.product.slug}/${randomUUID()}`,
        url: PLACEHOLDER_IMAGE_URL,
        alt: `Imagen de referencia de ${input.product.name}`,
        position: 0,
        isPrimary: true,
      });

      await recordAudit(tx, {
        actorId,
        action: "product.create",
        entity: "product",
        entityId: product.id,
        diff: {
          after: {
            ...productSnapshot(input.product),
            status: "draft",
            variant: variantSnapshot(input.variant),
          },
        },
      });

      return { id: product.id, version: product.version };
    });

    return { ok: true, data };
  } catch (error) {
    return toMutationError(error);
  }
}

export async function updateProduct(
  database: Database,
  actorId: string,
  productId: string,
  expectedVersion: number,
  input: ProductInput,
): Promise<MutationResult<{ version: number }>> {
  try {
    const data = await database.transaction(async (tx) => {
      const existing = await loadProductForUpdate(tx, productId);
      assertVersion(existing.version, expectedVersion, "producto");

      const [updated] = await tx
        .update(products)
        .set({
          ...productSnapshot(input),
          version: sql`${products.version} + 1`,
          updatedAt: new Date(),
        })
        .where(and(eq(products.id, productId), eq(products.version, expectedVersion)))
        .returning({ version: products.version });

      if (!updated) {
        throw new DomainError(
          "conflict",
          "Otro administrador modificó este producto. Recarga la página e intenta de nuevo.",
        );
      }

      await recordAudit(tx, {
        actorId,
        action: "product.update",
        entity: "product",
        entityId: productId,
        diff: {
          before: {
            name: existing.name,
            slug: existing.slug,
            brandId: existing.brandId,
            familyId: existing.familyId,
            type: existing.type,
            gender: existing.gender,
            concentration: existing.concentration,
            notesTop: existing.notesTop,
            notesHeart: existing.notesHeart,
            notesBase: existing.notesBase,
            description: existing.description,
            featured: existing.featured,
          },
          after: productSnapshot(input),
        },
      });

      return { version: updated.version };
    });

    return { ok: true, data };
  } catch (error) {
    return toMutationError(error);
  }
}

export async function publishProduct(
  database: Database,
  actorId: string,
  productId: string,
  expectedVersion: number,
): Promise<MutationResult<{ version: number }>> {
  try {
    const data = await database.transaction(async (tx) => {
      const existing = await loadProductForUpdate(tx, productId);
      assertVersion(existing.version, expectedVersion, "producto");

      if (existing.status === "published") {
        throw new DomainError("validation", "El producto ya está publicado.");
      }

      const imageCount = await countImages(tx, productId);
      const activePricedVariantCount = await countActivePricedVariants(tx, productId);
      const readinessError = getPublishReadinessError({
        imageCount,
        activePricedVariantCount,
      });

      if (readinessError) {
        throw new DomainError("invariant", readinessError);
      }

      const [updated] = await tx
        .update(products)
        .set({
          status: "published",
          publishedAt: existing.publishedAt ?? new Date(),
          version: sql`${products.version} + 1`,
          updatedAt: new Date(),
        })
        .where(and(eq(products.id, productId), eq(products.version, expectedVersion)))
        .returning({ version: products.version });

      if (!updated) {
        throw new DomainError(
          "conflict",
          "Otro administrador modificó este producto. Recarga la página e intenta de nuevo.",
        );
      }

      await recordAudit(tx, {
        actorId,
        action: "product.publish",
        entity: "product",
        entityId: productId,
        diff: { status: { from: existing.status, to: "published" } },
      });

      return { version: updated.version };
    });

    return { ok: true, data };
  } catch (error) {
    return toMutationError(error);
  }
}

export async function unpublishProduct(
  database: Database,
  actorId: string,
  productId: string,
  expectedVersion: number,
): Promise<MutationResult<{ version: number }>> {
  try {
    const data = await database.transaction(async (tx) => {
      const existing = await loadProductForUpdate(tx, productId);
      assertVersion(existing.version, expectedVersion, "producto");

      if (existing.status !== "published") {
        throw new DomainError(
          "validation",
          "Solo un producto publicado puede volver a borrador.",
        );
      }

      const [updated] = await tx
        .update(products)
        .set({
          status: "draft",
          version: sql`${products.version} + 1`,
          updatedAt: new Date(),
        })
        .where(and(eq(products.id, productId), eq(products.version, expectedVersion)))
        .returning({ version: products.version });

      if (!updated) {
        throw new DomainError(
          "conflict",
          "Otro administrador modificó este producto. Recarga la página e intenta de nuevo.",
        );
      }

      await recordAudit(tx, {
        actorId,
        action: "product.unpublish",
        entity: "product",
        entityId: productId,
        diff: { status: { from: "published", to: "draft" } },
      });

      return { version: updated.version };
    });

    return { ok: true, data };
  } catch (error) {
    return toMutationError(error);
  }
}

export async function archiveProduct(
  database: Database,
  actorId: string,
  productId: string,
  expectedVersion: number,
): Promise<MutationResult<{ version: number }>> {
  try {
    const data = await database.transaction(async (tx) => {
      const existing = await loadProductForUpdate(tx, productId);
      assertVersion(existing.version, expectedVersion, "producto");

      if (existing.status === "archived") {
        throw new DomainError("validation", "El producto ya está archivado.");
      }

      const [updated] = await tx
        .update(products)
        .set({
          status: "archived",
          version: sql`${products.version} + 1`,
          updatedAt: new Date(),
        })
        .where(and(eq(products.id, productId), eq(products.version, expectedVersion)))
        .returning({ version: products.version });

      if (!updated) {
        throw new DomainError(
          "conflict",
          "Otro administrador modificó este producto. Recarga la página e intenta de nuevo.",
        );
      }

      await recordAudit(tx, {
        actorId,
        action: "product.archive",
        entity: "product",
        entityId: productId,
        diff: { status: { from: existing.status, to: "archived" } },
      });

      return { version: updated.version };
    });

    return { ok: true, data };
  } catch (error) {
    return toMutationError(error);
  }
}

export async function deleteProduct(
  database: Database,
  actorId: string,
  productId: string,
  confirmation: string,
): Promise<MutationResult<{ id: string }>> {
  try {
    const data = await database.transaction(async (tx) => {
      const existing = await loadProductForUpdate(tx, productId);

      if (confirmation.trim() !== existing.slug) {
        throw new DomainError(
          "validation",
          "Escribe el slug exacto del producto para confirmar la eliminación.",
          { confirmation: ["El slug no coincide."] },
        );
      }

      await recordAudit(tx, {
        actorId,
        action: "product.delete",
        entity: "product",
        entityId: productId,
        diff: {
          before: {
            name: existing.name,
            slug: existing.slug,
            status: existing.status,
            brandId: existing.brandId,
            familyId: existing.familyId,
          },
        },
      });

      await tx.delete(products).where(eq(products.id, productId));

      return { id: productId };
    });

    return { ok: true, data };
  } catch (error) {
    return toMutationError(error);
  }
}

export async function createVariant(
  database: Database,
  actorId: string,
  productId: string,
  input: VariantInput,
): Promise<MutationResult<{ id: string; version: number }>> {
  try {
    const data = await database.transaction(async (tx) => {
      await loadProductForUpdate(tx, productId);

      const [variant] = await tx
        .insert(productVariants)
        .values({
          productId,
          ...variantSnapshot(input),
        })
        .returning({ id: productVariants.id, version: productVariants.version });

      if (!variant) {
        throw new DomainError("validation", "No se pudo crear la variante.");
      }

      await recordAudit(tx, {
        actorId,
        action: "variant.create",
        entity: "variant",
        entityId: variant.id,
        diff: { productId, after: variantSnapshot(input) },
      });

      return { id: variant.id, version: variant.version };
    });

    return { ok: true, data };
  } catch (error) {
    return toMutationError(error);
  }
}

export async function updateVariant(
  database: Database,
  actorId: string,
  variantId: string,
  expectedVersion: number,
  input: VariantInput,
): Promise<MutationResult<{ version: number }>> {
  try {
    const data = await database.transaction(async (tx) => {
      const { variant: existing, product } = await loadVariantForUpdate(tx, variantId);

      assertVersion(existing.version, expectedVersion, "variante");

      if (product.status === "published") {
        const otherReady = await countActivePricedVariants(
          tx,
          existing.productId,
          variantId,
        );
        const thisReady = input.isActive && input.priceCents > 0;
        const publishError = getVariantPublishError(otherReady + (thisReady ? 1 : 0));

        if (publishError) {
          throw new DomainError("invariant", publishError);
        }
      }

      const [updated] = await tx
        .update(productVariants)
        .set({
          ...variantSnapshot(input),
          version: sql`${productVariants.version} + 1`,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(productVariants.id, variantId),
            eq(productVariants.version, expectedVersion),
          ),
        )
        .returning({ version: productVariants.version });

      if (!updated) {
        throw new DomainError(
          "conflict",
          "Otro administrador modificó esta variante. Recarga la página e intenta de nuevo.",
        );
      }

      await recordAudit(tx, {
        actorId,
        action: "variant.update",
        entity: "variant",
        entityId: variantId,
        diff: {
          before: {
            sizeMl: existing.sizeMl,
            priceCents: existing.priceCents,
            stock: existing.stock,
            sku: existing.sku,
            isActive: existing.isActive,
          },
          after: variantSnapshot(input),
        },
      });

      return { version: updated.version };
    });

    return { ok: true, data };
  } catch (error) {
    return toMutationError(error);
  }
}

export async function deleteVariant(
  database: Database,
  actorId: string,
  variantId: string,
): Promise<MutationResult<{ id: string }>> {
  try {
    const data = await database.transaction(async (tx) => {
      const { variant: existing, product } = await loadVariantForUpdate(tx, variantId);

      const [countRow] = await tx
        .select({ total: sql<number>`count(*)::int` })
        .from(productVariants)
        .where(eq(productVariants.productId, existing.productId));

      if ((countRow?.total ?? 0) <= 1) {
        throw new DomainError(
          "invariant",
          "Un producto debe conservar al menos una variante.",
        );
      }

      if (product.status === "published") {
        const otherReady = await countActivePricedVariants(
          tx,
          existing.productId,
          variantId,
        );
        const publishError = getVariantPublishError(otherReady);

        if (publishError) {
          throw new DomainError("invariant", publishError);
        }
      }

      await recordAudit(tx, {
        actorId,
        action: "variant.delete",
        entity: "variant",
        entityId: variantId,
        diff: {
          productId: existing.productId,
          before: {
            sizeMl: existing.sizeMl,
            priceCents: existing.priceCents,
            stock: existing.stock,
            sku: existing.sku,
            isActive: existing.isActive,
          },
        },
      });

      await tx.delete(productVariants).where(eq(productVariants.id, variantId));

      return { id: variantId };
    });

    return { ok: true, data };
  } catch (error) {
    return toMutationError(error);
  }
}

export async function createImage(
  database: Database,
  actorId: string,
  productId: string,
  input: ImageInput,
): Promise<MutationResult<{ id: string }>> {
  try {
    const data = await database.transaction(async (tx) => {
      const product = await loadProductForUpdate(tx, productId);

      const [agg] = await tx
        .select({
          total: sql<number>`count(*)::int`,
          maxPosition: sql<number | null>`max(${productImages.position})`,
        })
        .from(productImages)
        .where(eq(productImages.productId, productId));

      const total = agg?.total ?? 0;
      const nextPosition = (agg?.maxPosition ?? -1) + 1;
      const shouldBePrimary = input.isPrimary || total === 0;

      if (shouldBePrimary) {
        await tx
          .update(productImages)
          .set({ isPrimary: false })
          .where(
            and(
              eq(productImages.productId, productId),
              eq(productImages.isPrimary, true),
            ),
          );
      }

      const [image] = await tx
        .insert(productImages)
        .values({
          productId,
          storageKey: `products/${product.slug}/${randomUUID()}`,
          url: input.url,
          alt: input.alt,
          position: nextPosition,
          isPrimary: shouldBePrimary,
        })
        .returning({ id: productImages.id });

      if (!image) {
        throw new DomainError("validation", "No se pudo agregar la imagen.");
      }

      await recordAudit(tx, {
        actorId,
        action: "image.create",
        entity: "image",
        entityId: image.id,
        diff: {
          productId,
          after: {
            url: input.url,
            alt: input.alt,
            isPrimary: shouldBePrimary,
            position: nextPosition,
          },
        },
      });

      return { id: image.id };
    });

    return { ok: true, data };
  } catch (error) {
    return toMutationError(error);
  }
}

export async function createUploadedImage(
  database: Database,
  actorId: string,
  productId: string,
  input: {
    alt: string;
    isPrimary: boolean;
    data: Buffer;
    mimeType: "image/jpeg";
  },
): Promise<MutationResult<{ id: string }>> {
  try {
    const data = await database.transaction(async (tx) => {
      const product = await loadProductForUpdate(tx, productId);
      const imageId = randomUUID();
      const storageKey = `products/${product.slug}/${imageId}.jpg`;
      const url = `/api/media/${imageId}`;

      const [agg] = await tx
        .select({
          total: sql<number>`count(*)::int`,
          maxPosition: sql<number | null>`max(${productImages.position})`,
        })
        .from(productImages)
        .where(eq(productImages.productId, productId));

      const total = agg?.total ?? 0;
      const nextPosition = (agg?.maxPosition ?? -1) + 1;
      const shouldBePrimary = input.isPrimary || total === 0;

      if (shouldBePrimary) {
        await tx
          .update(productImages)
          .set({ isPrimary: false })
          .where(
            and(
              eq(productImages.productId, productId),
              eq(productImages.isPrimary, true),
            ),
          );
      }

      const [image] = await tx
        .insert(productImages)
        .values({
          id: imageId,
          productId,
          storageKey,
          url,
          alt: input.alt,
          position: nextPosition,
          isPrimary: shouldBePrimary,
          mimeType: input.mimeType,
          data: input.data,
        })
        .returning({ id: productImages.id });

      if (!image) {
        throw new DomainError("validation", "No se pudo guardar la imagen.");
      }

      await recordAudit(tx, {
        actorId,
        action: "image.upload",
        entity: "image",
        entityId: image.id,
        diff: {
          productId,
          after: {
            url,
            alt: input.alt,
            isPrimary: shouldBePrimary,
            position: nextPosition,
            mimeType: input.mimeType,
            bytes: input.data.length,
            storageKey,
          },
        },
      });

      return { id: image.id };
    });

    return { ok: true, data };
  } catch (error) {
    return toMutationError(error);
  }
}

export async function updateImage(
  database: Database,
  actorId: string,
  imageId: string,
  input: ImageInput,
): Promise<MutationResult<{ id: string }>> {
  try {
    const data = await database.transaction(async (tx) => {
      const { image: existing } = await loadImageForUpdate(tx, imageId);

      if (existing.isPrimary && !input.isPrimary) {
        throw new DomainError(
          "invariant",
          "Debe haber una imagen principal. Marca otra imagen como principal antes de quitarla.",
        );
      }

      if (input.isPrimary) {
        await tx
          .update(productImages)
          .set({ isPrimary: false })
          .where(
            and(
              eq(productImages.productId, existing.productId),
              eq(productImages.isPrimary, true),
            ),
          );
      }

      await tx
        .update(productImages)
        .set({
          url: input.url,
          alt: input.alt,
          isPrimary: input.isPrimary,
        })
        .where(eq(productImages.id, imageId));

      await recordAudit(tx, {
        actorId,
        action: "image.update",
        entity: "image",
        entityId: imageId,
        diff: {
          productId: existing.productId,
          before: {
            url: existing.url,
            alt: existing.alt,
            isPrimary: existing.isPrimary,
          },
          after: {
            url: input.url,
            alt: input.alt,
            isPrimary: input.isPrimary,
          },
        },
      });

      return { id: imageId };
    });

    return { ok: true, data };
  } catch (error) {
    return toMutationError(error);
  }
}

export async function setPrimaryImage(
  database: Database,
  actorId: string,
  imageId: string,
): Promise<MutationResult<{ id: string }>> {
  try {
    const data = await database.transaction(async (tx) => {
      const { image: existing } = await loadImageForUpdate(tx, imageId);

      if (existing.isPrimary) {
        return { id: imageId };
      }

      await tx
        .update(productImages)
        .set({ isPrimary: false })
        .where(
          and(
            eq(productImages.productId, existing.productId),
            eq(productImages.isPrimary, true),
          ),
        );

      await tx
        .update(productImages)
        .set({ isPrimary: true })
        .where(eq(productImages.id, imageId));

      await recordAudit(tx, {
        actorId,
        action: "image.primary",
        entity: "image",
        entityId: imageId,
        diff: { productId: existing.productId },
      });

      return { id: imageId };
    });

    return { ok: true, data };
  } catch (error) {
    return toMutationError(error);
  }
}

export async function moveImage(
  database: Database,
  actorId: string,
  imageId: string,
  direction: "up" | "down",
): Promise<MutationResult<{ id: string }>> {
  try {
    const data = await database.transaction(async (tx) => {
      const { image: existing } = await loadImageForUpdate(tx, imageId);

      const images = await tx
        .select({ id: productImages.id, position: productImages.position })
        .from(productImages)
        .where(eq(productImages.productId, existing.productId))
        .orderBy(asc(productImages.position));

      const index = images.findIndex((image) => image.id === imageId);
      const targetIndex = direction === "up" ? index - 1 : index + 1;

      if (index === -1 || targetIndex < 0 || targetIndex >= images.length) {
        return { id: imageId };
      }

      const reordered = [...images];
      const [moved] = reordered.splice(index, 1);
      if (!moved) {
        return { id: imageId };
      }
      reordered.splice(targetIndex, 0, moved);

      // Desplaza temporalmente las posiciones para no chocar con el índice único.
      await tx
        .update(productImages)
        .set({ position: sql`${productImages.position} + 10000` })
        .where(eq(productImages.productId, existing.productId));

      for (const [position, image] of reordered.entries()) {
        await tx
          .update(productImages)
          .set({ position })
          .where(eq(productImages.id, image.id));
      }

      await recordAudit(tx, {
        actorId,
        action: "image.reorder",
        entity: "image",
        entityId: imageId,
        diff: {
          productId: existing.productId,
          direction,
          order: reordered.map((image) => image.id),
        },
      });

      return { id: imageId };
    });

    return { ok: true, data };
  } catch (error) {
    return toMutationError(error);
  }
}

export async function deleteImage(
  database: Database,
  actorId: string,
  imageId: string,
): Promise<MutationResult<{ id: string }>> {
  try {
    const data = await database.transaction(async (tx) => {
      const { image: existing, product } = await loadImageForUpdate(tx, imageId);

      const total = await countImages(tx, existing.productId);

      if (product.status === "published" && total <= 1) {
        throw new DomainError(
          "invariant",
          "Un producto publicado debe conservar al menos una imagen.",
        );
      }

      await recordAudit(tx, {
        actorId,
        action: "image.delete",
        entity: "image",
        entityId: imageId,
        diff: {
          productId: existing.productId,
          before: {
            url: existing.url,
            alt: existing.alt,
            position: existing.position,
            isPrimary: existing.isPrimary,
          },
        },
      });

      await tx.delete(productImages).where(eq(productImages.id, imageId));

      const remaining = await tx
        .select({ id: productImages.id, position: productImages.position })
        .from(productImages)
        .where(eq(productImages.productId, existing.productId))
        .orderBy(asc(productImages.position));

      if (existing.isPrimary && remaining[0]) {
        await tx
          .update(productImages)
          .set({ isPrimary: true })
          .where(eq(productImages.id, remaining[0].id));
      }

      await tx
        .update(productImages)
        .set({ position: sql`${productImages.position} + 10000` })
        .where(eq(productImages.productId, existing.productId));

      for (const [position, image] of remaining.entries()) {
        await tx
          .update(productImages)
          .set({ position })
          .where(eq(productImages.id, image.id));
      }

      return { id: imageId };
    });

    return { ok: true, data };
  } catch (error) {
    return toMutationError(error);
  }
}
