"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import { db } from "@/db/client";
import { readCheckbox, readId, readString, readVersion } from "@/lib/admin/action-utils";
import { toActionError, toFieldFormState } from "@/lib/admin/errors";
import { listFamilyOptions } from "@/lib/admin/families";
import type { AdminFormState, ResearchState } from "@/lib/admin/form-types";
import {
  FragranticaError,
  matchFamilyId,
  researchPerfumeFromFragrantica,
} from "@/lib/admin/fragrantica";
import { requireAdminUser } from "@/lib/admin/guard";
import { formatUploadSuccessMessage, processJpgUpload } from "@/lib/admin/image-upload";
import {
  archiveProduct,
  createImage,
  createProduct,
  createUploadedImage,
  createVariant,
  deleteImage,
  deleteProduct,
  deleteVariant,
  moveImage,
  publishProduct,
  setPrimaryImage,
  unpublishProduct,
  updateImage,
  updateProduct,
  updateVariant,
} from "@/lib/admin/products";
import { getBrandById } from "@/lib/admin/queries";
import {
  imageSchema,
  imageUploadMetaSchema,
  productSchema,
  slugify,
  variantSchema,
} from "@/lib/admin/schemas";
import { consumeRateLimit, extractClientIp } from "@/lib/api/rate-limit";
import {
  ADMIN_IMAGE_UPLOAD_RATE_LIMIT,
  ADMIN_PERFUME_RESEARCH_RATE_LIMIT,
} from "@/lib/api/rate-limit-rules";
import { invalidatePublicCatalog } from "@/lib/catalog/invalidate";

const researchInputSchema = z.object({
  name: z
    .string({ error: "El nombre del perfume es obligatorio" })
    .trim()
    .min(2, "El nombre del perfume es obligatorio")
    .max(120, "El nombre del perfume no puede superar 120 caracteres"),
  brandId: z.uuid({ error: "Elige una marca válida" }),
});

function readProductForm(formData: FormData) {
  const name = readString(formData, "name");
  const slug = readString(formData, "slug") || slugify(name);

  return {
    name,
    slug,
    brandId: readString(formData, "brandId"),
    familyId: readString(formData, "familyId"),
    type: readString(formData, "type"),
    gender: readString(formData, "gender"),
    concentration: readString(formData, "concentration"),
    notesTop: readString(formData, "notesTop"),
    notesHeart: readString(formData, "notesHeart"),
    notesBase: readString(formData, "notesBase"),
    description: readString(formData, "description"),
    featured: readCheckbox(formData, "featured"),
  };
}

function readVariantForm(formData: FormData) {
  return {
    sizeMl: readString(formData, "sizeMl"),
    priceCents: readString(formData, "priceCents"),
    stock: readString(formData, "stock"),
    sku: readString(formData, "sku"),
    isActive: readCheckbox(formData, "isActive"),
  };
}

function readImageForm(formData: FormData) {
  return {
    url: readString(formData, "url"),
    alt: readString(formData, "alt"),
    isPrimary: readCheckbox(formData, "isPrimary"),
  };
}

function combineFieldStates(...states: AdminFormState[]): AdminFormState {
  const fieldErrors: Record<string, string[]> = {};

  for (const state of states) {
    if (state?.fieldErrors) {
      Object.assign(fieldErrors, state.fieldErrors);
    }
  }

  return {
    ok: false,
    error: "Revisa los campos marcados.",
    fieldErrors,
  };
}

function revalidateProductPaths(productId?: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/productos");
  if (productId) {
    revalidatePath(`/admin/productos/${productId}`);
  }
  invalidatePublicCatalog();
}

function invalidProductId(): AdminFormState {
  return { ok: false, error: "El producto indicado no es válido." };
}

function invalidVersion(): AdminFormState {
  return { ok: false, error: "La versión enviada no es válida. Recarga la página." };
}

export async function createProductAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const actor = await requireAdminUser();
  const productParsed = productSchema.safeParse(readProductForm(formData));
  const variantParsed = variantSchema.safeParse(readVariantForm(formData));

  if (!productParsed.success || !variantParsed.success) {
    return combineFieldStates(
      productParsed.success ? null : toFieldFormState(productParsed.error),
      variantParsed.success ? null : toFieldFormState(variantParsed.error),
    );
  }

  const result = await createProduct(db, actor.id, {
    product: productParsed.data,
    variant: variantParsed.data,
  });

  if (!result.ok) {
    return toActionError(result);
  }

  revalidateProductPaths(result.data.id);
  redirect(`/admin/productos/${result.data.id}`);
}

export async function updateProductAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const actor = await requireAdminUser();
  const productId = readId(formData, "id");
  const version = readVersion(formData);

  if (!productId) {
    return invalidProductId();
  }
  if (!version) {
    return invalidVersion();
  }

  const parsed = productSchema.safeParse(readProductForm(formData));

  if (!parsed.success) {
    return toFieldFormState(parsed.error);
  }

  const result = await updateProduct(db, actor.id, productId, version, parsed.data);

  if (!result.ok) {
    return toActionError(result);
  }

  revalidateProductPaths(productId);
  return { ok: true, message: "Datos del producto actualizados." };
}

async function runProductStatusAction(
  formData: FormData,
  action: (
    database: typeof db,
    actorId: string,
    productId: string,
    version: number,
  ) => ReturnType<typeof publishProduct>,
  successMessage: string,
): Promise<AdminFormState> {
  const actor = await requireAdminUser();
  const productId = readId(formData, "id");
  const version = readVersion(formData);

  if (!productId) {
    return invalidProductId();
  }
  if (!version) {
    return invalidVersion();
  }

  const result = await action(db, actor.id, productId, version);

  if (!result.ok) {
    return toActionError(result);
  }

  revalidateProductPaths(productId);
  return { ok: true, message: successMessage };
}

export async function publishProductAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  return runProductStatusAction(formData, publishProduct, "Producto publicado.");
}

export async function unpublishProductAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  return runProductStatusAction(
    formData,
    unpublishProduct,
    "El producto volvió a borrador.",
  );
}

export async function archiveProductAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  return runProductStatusAction(formData, archiveProduct, "Producto archivado.");
}

export async function deleteProductAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const actor = await requireAdminUser();
  const productId = readId(formData, "id");

  if (!productId) {
    return invalidProductId();
  }

  const result = await deleteProduct(
    db,
    actor.id,
    productId,
    readString(formData, "confirmation"),
  );

  if (!result.ok) {
    return toActionError(result);
  }

  revalidateProductPaths();
  redirect("/admin/productos");
}

export async function createVariantAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const actor = await requireAdminUser();
  const productId = readId(formData, "productId");

  if (!productId) {
    return invalidProductId();
  }

  const parsed = variantSchema.safeParse(readVariantForm(formData));

  if (!parsed.success) {
    return toFieldFormState(parsed.error);
  }

  const result = await createVariant(db, actor.id, productId, parsed.data);

  if (!result.ok) {
    return toActionError(result);
  }

  revalidateProductPaths(productId);
  return { ok: true, message: "Variante agregada." };
}

export async function updateVariantAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const actor = await requireAdminUser();
  const productId = readId(formData, "productId");
  const variantId = readId(formData, "id");
  const version = readVersion(formData);

  if (!productId) {
    return invalidProductId();
  }
  if (!variantId) {
    return { ok: false, error: "La variante indicada no es válida." };
  }
  if (!version) {
    return invalidVersion();
  }

  const parsed = variantSchema.safeParse(readVariantForm(formData));

  if (!parsed.success) {
    return toFieldFormState(parsed.error);
  }

  const result = await updateVariant(db, actor.id, variantId, version, parsed.data);

  if (!result.ok) {
    return toActionError(result);
  }

  revalidateProductPaths(productId);
  return { ok: true, message: "Variante actualizada." };
}

export async function deleteVariantAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const actor = await requireAdminUser();
  const productId = readId(formData, "productId");
  const variantId = readId(formData, "id");

  if (!productId) {
    return invalidProductId();
  }
  if (!variantId) {
    return { ok: false, error: "La variante indicada no es válida." };
  }

  if (readString(formData, "confirmation") !== "ELIMINAR") {
    return {
      ok: false,
      error: "Escribe ELIMINAR para confirmar la eliminación.",
      fieldErrors: { confirmation: ["La confirmación no coincide."] },
    };
  }

  const result = await deleteVariant(db, actor.id, variantId);

  if (!result.ok) {
    return toActionError(result);
  }

  revalidateProductPaths(productId);
  return { ok: true, message: "Variante eliminada." };
}

export async function createImageAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const actor = await requireAdminUser();
  const productId = readId(formData, "productId");

  if (!productId) {
    return invalidProductId();
  }

  const parsed = imageSchema.safeParse(readImageForm(formData));

  if (!parsed.success) {
    return toFieldFormState(parsed.error);
  }

  const result = await createImage(db, actor.id, productId, parsed.data);

  if (!result.ok) {
    return toActionError(result);
  }

  revalidateProductPaths(productId);
  return { ok: true, message: "Imagen agregada." };
}

export async function researchPerfumeAction(input: {
  name: string;
  brandId: string;
}): Promise<ResearchState> {
  const actor = await requireAdminUser();
  const parsed = researchInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Revisa el nombre y la marca.",
    };
  }

  const requestHeaders = await headers();
  const rateLimit = await consumeRateLimit({
    bucket: "admin-perfume-research",
    clientIp: `${actor.id}:${extractClientIp(requestHeaders)}`,
    rule: ADMIN_PERFUME_RESEARCH_RATE_LIMIT,
  });
  if (!rateLimit.allowed) {
    return {
      ok: false,
      error: `Demasiadas investigaciones seguidas. Espera ${rateLimit.retryAfterSeconds} s e intenta de nuevo.`,
    };
  }

  const brand = await getBrandById(db, parsed.data.brandId);
  if (!brand) {
    return { ok: false, error: "La marca seleccionada ya no existe." };
  }

  try {
    const [research, families] = await Promise.all([
      researchPerfumeFromFragrantica({ name: parsed.data.name, brandName: brand.name }),
      listFamilyOptions(db),
    ]);
    const familyId = matchFamilyId(research.familyName, families);
    const fields: Record<string, string> = {};

    if (research.name) fields.name = research.name;
    if (research.notesTop.length > 0) fields.notesTop = research.notesTop.join(", ");
    if (research.notesHeart.length > 0)
      fields.notesHeart = research.notesHeart.join(", ");
    if (research.notesBase.length > 0) fields.notesBase = research.notesBase.join(", ");
    if (research.gender) fields.gender = research.gender;
    if (research.concentration) fields.concentration = research.concentration;
    if (research.description) fields.description = research.description;
    if (familyId) fields.familyId = familyId;

    const messages = [
      "Datos obtenidos de Fragrantica.es. Revisa y confirma antes de guardar.",
    ];
    if (research.familyName && !familyId) {
      messages.push(
        `Familia sugerida: ${research.familyName} (no coincide con tus familias cargadas).`,
      );
    }

    return {
      ok: true,
      fields,
      message: messages.join(" "),
      sourceUrl: research.sourceUrl,
    };
  } catch (error) {
    if (error instanceof FragranticaError) {
      return { ok: false, error: error.message };
    }
    return {
      ok: false,
      error: "No se pudieron investigar los datos en Fragrantica.es. Intenta de nuevo.",
    };
  }
}

export async function uploadImageAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const actor = await requireAdminUser();
  const productId = readId(formData, "productId");

  if (!productId) {
    return invalidProductId();
  }

  const requestHeaders = await headers();
  const rateLimit = await consumeRateLimit({
    bucket: "admin-image-upload",
    clientIp: `${actor.id}:${extractClientIp(requestHeaders)}`,
    rule: ADMIN_IMAGE_UPLOAD_RATE_LIMIT,
  });

  if (!rateLimit.allowed) {
    return {
      ok: false,
      error: `Demasiadas subidas seguidas. Espera ${rateLimit.retryAfterSeconds} s e intenta de nuevo.`,
    };
  }

  const meta = imageUploadMetaSchema.safeParse({
    alt: readString(formData, "alt"),
    isPrimary: readCheckbox(formData, "isPrimary"),
  });

  if (!meta.success) {
    return toFieldFormState(meta.error);
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return {
      ok: false,
      error: "Selecciona una foto JPG.",
      fieldErrors: { file: ["Selecciona una foto JPG."] },
    };
  }

  const processed = await processJpgUpload(file);
  if (!processed.ok) {
    return {
      ok: false,
      error: processed.error,
      fieldErrors: { [processed.field]: [processed.error] },
    };
  }

  const result = await createUploadedImage(db, actor.id, productId, {
    alt: meta.data.alt,
    isPrimary: meta.data.isPrimary,
    data: processed.data.data,
    mimeType: processed.data.mimeType,
  });

  if (!result.ok) {
    return toActionError(result);
  }

  revalidateProductPaths(productId);
  return { ok: true, message: formatUploadSuccessMessage(processed.data) };
}

export async function updateImageAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const actor = await requireAdminUser();
  const productId = readId(formData, "productId");
  const imageId = readId(formData, "id");

  if (!productId) {
    return invalidProductId();
  }
  if (!imageId) {
    return { ok: false, error: "La imagen indicada no es válida." };
  }

  const parsed = imageSchema.safeParse(readImageForm(formData));

  if (!parsed.success) {
    return toFieldFormState(parsed.error);
  }

  const result = await updateImage(db, actor.id, imageId, parsed.data);

  if (!result.ok) {
    return toActionError(result);
  }

  revalidateProductPaths(productId);
  return { ok: true, message: "Imagen actualizada." };
}

export async function setPrimaryImageAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const actor = await requireAdminUser();
  const productId = readId(formData, "productId");
  const imageId = readId(formData, "id");

  if (!productId) {
    return invalidProductId();
  }
  if (!imageId) {
    return { ok: false, error: "La imagen indicada no es válida." };
  }

  const result = await setPrimaryImage(db, actor.id, imageId);

  if (!result.ok) {
    return toActionError(result);
  }

  revalidateProductPaths(productId);
  return { ok: true, message: "Imagen principal actualizada." };
}

export async function moveImageAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const actor = await requireAdminUser();
  const productId = readId(formData, "productId");
  const imageId = readId(formData, "id");
  const direction = readString(formData, "direction");

  if (!productId) {
    return invalidProductId();
  }
  if (!imageId) {
    return { ok: false, error: "La imagen indicada no es válida." };
  }
  if (direction !== "up" && direction !== "down") {
    return { ok: false, error: "La dirección indicada no es válida." };
  }

  const result = await moveImage(db, actor.id, imageId, direction);

  if (!result.ok) {
    return toActionError(result);
  }

  revalidateProductPaths(productId);
  return { ok: true, message: "Orden actualizado." };
}

export async function deleteImageAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const actor = await requireAdminUser();
  const productId = readId(formData, "productId");
  const imageId = readId(formData, "id");

  if (!productId) {
    return invalidProductId();
  }
  if (!imageId) {
    return { ok: false, error: "La imagen indicada no es válida." };
  }

  if (readString(formData, "confirmation") !== "ELIMINAR") {
    return {
      ok: false,
      error: "Escribe ELIMINAR para confirmar la eliminación.",
      fieldErrors: { confirmation: ["La confirmación no coincide."] },
    };
  }

  const result = await deleteImage(db, actor.id, imageId);

  if (!result.ok) {
    return toActionError(result);
  }

  revalidateProductPaths(productId);
  return { ok: true, message: "Imagen eliminada." };
}
