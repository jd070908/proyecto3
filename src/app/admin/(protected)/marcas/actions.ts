"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { db } from "@/db/client";
import { readId, readString } from "@/lib/admin/action-utils";
import {
  formatBrandLogoSuccessMessage,
  processBrandLogoUpload,
} from "@/lib/admin/brand-logo-upload";
import {
  createBrand,
  deleteBrand,
  updateBrand,
  type BrandLogoInput,
} from "@/lib/admin/brands";
import { toActionError, toFieldFormState } from "@/lib/admin/errors";
import type { AdminFormState } from "@/lib/admin/form-types";
import { requireAdminUser } from "@/lib/admin/guard";
import { brandSchema, slugify } from "@/lib/admin/schemas";
import { consumeRateLimit, extractClientIp } from "@/lib/api/rate-limit";
import { ADMIN_IMAGE_UPLOAD_RATE_LIMIT } from "@/lib/api/rate-limit-rules";
import { invalidatePublicCatalog } from "@/lib/catalog/invalidate";

function readBrandForm(formData: FormData) {
  const name = readString(formData, "name");
  const slug = readString(formData, "slug") || slugify(name);

  return {
    name,
    slug,
    logoUrl: readString(formData, "logoUrl"),
  };
}

function revalidateBrands(brandId?: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/marcas");
  if (brandId) {
    revalidatePath(`/admin/marcas/${brandId}`);
  }
  invalidatePublicCatalog();
}

async function readBrandLogoUpload(
  formData: FormData,
  actorId: string,
): Promise<
  | { ok: true; logo: BrandLogoInput | null; message: string }
  | { ok: false; state: NonNullable<AdminFormState> }
> {
  const file = formData.get("logoFile");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: true, logo: null, message: "" };
  }

  const requestHeaders = await headers();
  const rateLimit = await consumeRateLimit({
    bucket: "admin-brand-logo-upload",
    clientIp: `${actorId}:${extractClientIp(requestHeaders)}`,
    rule: ADMIN_IMAGE_UPLOAD_RATE_LIMIT,
  });
  if (!rateLimit.allowed) {
    return {
      ok: false,
      state: {
        ok: false,
        error: `Demasiadas subidas seguidas. Espera ${rateLimit.retryAfterSeconds} s e intenta de nuevo.`,
      },
    };
  }

  const processed = await processBrandLogoUpload(file);
  if (!processed.ok) {
    return {
      ok: false,
      state: {
        ok: false,
        error: processed.error,
        fieldErrors: { [processed.field]: [processed.error] },
      },
    };
  }

  return {
    ok: true,
    logo: {
      data: processed.data.data,
      mimeType: processed.data.mimeType,
    },
    message: formatBrandLogoSuccessMessage(processed.data),
  };
}

export async function createBrandAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const actor = await requireAdminUser();
  const parsed = brandSchema.safeParse(readBrandForm(formData));

  if (!parsed.success) {
    return toFieldFormState(parsed.error);
  }

  const upload = await readBrandLogoUpload(formData, actor.id);
  if (!upload.ok) {
    return upload.state;
  }

  const result = await createBrand(db, actor.id, parsed.data, upload.logo);

  if (!result.ok) {
    return toActionError(result);
  }

  revalidateBrands(result.data.id);
  redirect(`/admin/marcas/${result.data.id}`);
}

export async function updateBrandAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const actor = await requireAdminUser();
  const brandId = readId(formData, "id");

  if (!brandId) {
    return { ok: false, error: "La marca indicada no es válida." };
  }

  const parsed = brandSchema.safeParse(readBrandForm(formData));

  if (!parsed.success) {
    return toFieldFormState(parsed.error);
  }

  const upload = await readBrandLogoUpload(formData, actor.id);
  if (!upload.ok) {
    return upload.state;
  }

  const result = await updateBrand(db, actor.id, brandId, parsed.data, upload.logo);

  if (!result.ok) {
    return toActionError(result);
  }

  revalidateBrands(brandId);
  return {
    ok: true,
    message: upload.message
      ? `Marca actualizada. ${upload.message}`
      : "Marca actualizada.",
  };
}

export async function deleteBrandAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const actor = await requireAdminUser();
  const brandId = readId(formData, "id");

  if (!brandId) {
    return { ok: false, error: "La marca indicada no es válida." };
  }

  if (readString(formData, "confirmation") !== "ELIMINAR") {
    return {
      ok: false,
      error: "Escribe ELIMINAR para confirmar la eliminación.",
      fieldErrors: { confirmation: ["La confirmación no coincide."] },
    };
  }

  const result = await deleteBrand(db, actor.id, brandId);

  if (!result.ok) {
    return toActionError(result);
  }

  revalidateBrands();
  redirect("/admin/marcas");
}
