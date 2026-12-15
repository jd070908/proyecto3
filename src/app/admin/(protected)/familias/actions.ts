"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { db } from "@/db/client";
import { readId, readString } from "@/lib/admin/action-utils";
import { toActionError, toFieldFormState } from "@/lib/admin/errors";
import { createFamily, deleteFamily, updateFamily } from "@/lib/admin/families";
import type { AdminFormState } from "@/lib/admin/form-types";
import { requireAdminUser } from "@/lib/admin/guard";
import { familySchema, slugify } from "@/lib/admin/schemas";
import { invalidatePublicCatalog } from "@/lib/catalog/invalidate";

function readFamilyForm(formData: FormData) {
  const name = readString(formData, "name");
  const slug = readString(formData, "slug") || slugify(name);

  return {
    name,
    slug,
    description: readString(formData, "description"),
  };
}

function revalidateFamilies(familyId?: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/familias");
  if (familyId) {
    revalidatePath(`/admin/familias/${familyId}`);
  }
  invalidatePublicCatalog();
}

export async function createFamilyAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const actor = await requireAdminUser();
  const parsed = familySchema.safeParse(readFamilyForm(formData));

  if (!parsed.success) {
    return toFieldFormState(parsed.error);
  }

  const result = await createFamily(db, actor.id, parsed.data);

  if (!result.ok) {
    return toActionError(result);
  }

  revalidateFamilies(result.data.id);
  redirect(`/admin/familias/${result.data.id}`);
}

export async function updateFamilyAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const actor = await requireAdminUser();
  const familyId = readId(formData, "id");

  if (!familyId) {
    return { ok: false, error: "La familia olfativa indicada no es válida." };
  }

  const parsed = familySchema.safeParse(readFamilyForm(formData));

  if (!parsed.success) {
    return toFieldFormState(parsed.error);
  }

  const result = await updateFamily(db, actor.id, familyId, parsed.data);

  if (!result.ok) {
    return toActionError(result);
  }

  revalidateFamilies(familyId);
  return { ok: true, message: "Familia olfativa actualizada." };
}

export async function deleteFamilyAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const actor = await requireAdminUser();
  const familyId = readId(formData, "id");

  if (!familyId) {
    return { ok: false, error: "La familia olfativa indicada no es válida." };
  }

  if (readString(formData, "confirmation") !== "ELIMINAR") {
    return {
      ok: false,
      error: "Escribe ELIMINAR para confirmar la eliminación.",
      fieldErrors: { confirmation: ["La confirmación no coincide."] },
    };
  }

  const result = await deleteFamily(db, actor.id, familyId);

  if (!result.ok) {
    return toActionError(result);
  }

  revalidateFamilies();
  redirect("/admin/familias");
}
