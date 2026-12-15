"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { db } from "@/db/client";
import { readCheckbox, readId, readString } from "@/lib/admin/action-utils";
import { toActionError, toFieldFormState } from "@/lib/admin/errors";
import { createFaq, deleteFaq, updateFaq } from "@/lib/admin/faqs";
import type { AdminFormState } from "@/lib/admin/form-types";
import { requireAdminUser } from "@/lib/admin/guard";
import { faqSchema } from "@/lib/admin/schemas";
import { invalidatePublicCatalog } from "@/lib/catalog/invalidate";

function readFaqForm(formData: FormData) {
  return {
    question: readString(formData, "question"),
    answer: readString(formData, "answer"),
    category: readString(formData, "category"),
    position: readString(formData, "position"),
    isPublished: readCheckbox(formData, "isPublished"),
  };
}

function revalidateFaqs(faqId?: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/faq");
  if (faqId) {
    revalidatePath(`/admin/faq/${faqId}`);
  }
  invalidatePublicCatalog();
}

export async function createFaqAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const actor = await requireAdminUser();
  const parsed = faqSchema.safeParse(readFaqForm(formData));

  if (!parsed.success) {
    return toFieldFormState(parsed.error);
  }

  const result = await createFaq(db, actor.id, parsed.data);

  if (!result.ok) {
    return toActionError(result);
  }

  revalidateFaqs(result.data.id);
  redirect(`/admin/faq/${result.data.id}`);
}

export async function updateFaqAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const actor = await requireAdminUser();
  const faqId = readId(formData, "id");

  if (!faqId) {
    return { ok: false, error: "La pregunta frecuente indicada no es válida." };
  }

  const parsed = faqSchema.safeParse(readFaqForm(formData));

  if (!parsed.success) {
    return toFieldFormState(parsed.error);
  }

  const result = await updateFaq(db, actor.id, faqId, parsed.data);

  if (!result.ok) {
    return toActionError(result);
  }

  revalidateFaqs(faqId);
  return { ok: true, message: "Pregunta frecuente actualizada." };
}

export async function deleteFaqAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const actor = await requireAdminUser();
  const faqId = readId(formData, "id");

  if (!faqId) {
    return { ok: false, error: "La pregunta frecuente indicada no es válida." };
  }

  if (readString(formData, "confirmation") !== "ELIMINAR") {
    return {
      ok: false,
      error: "Escribí ELIMINAR para confirmar la eliminación.",
      fieldErrors: { confirmation: ["La confirmación no coincide."] },
    };
  }

  const result = await deleteFaq(db, actor.id, faqId);

  if (!result.ok) {
    return toActionError(result);
  }

  revalidateFaqs();
  redirect("/admin/faq");
}
