"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { db } from "@/db/client";
import { readId, readString } from "@/lib/admin/action-utils";
import { createBrand, deleteBrand, updateBrand } from "@/lib/admin/brands";
import { toActionError, toFieldFormState } from "@/lib/admin/errors";
import type { AdminFormState } from "@/lib/admin/form-types";
import { requireAdminUser } from "@/lib/admin/guard";
import { brandSchema, slugify } from "@/lib/admin/schemas";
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

export async function createBrandAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const actor = await requireAdminUser();
  const parsed = brandSchema.safeParse(readBrandForm(formData));

  if (!parsed.success) {
    return toFieldFormState(parsed.error);
  }

  const result = await createBrand(db, actor.id, parsed.data);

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

  const result = await updateBrand(db, actor.id, brandId, parsed.data);

  if (!result.ok) {
    return toActionError(result);
  }

  revalidateBrands(brandId);
  return { ok: true, message: "Marca actualizada." };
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
