import { eq } from "drizzle-orm";

import type { Database } from "@/db/client";
import { faqs } from "@/db/schema";

import { recordAudit } from "./audit";
import { DomainError, toMutationError, type MutationResult } from "./errors";
import type { FaqInput } from "./schemas";

function faqSnapshot(input: FaqInput) {
  return {
    question: input.question,
    answer: input.answer,
    category: input.category || null,
    position: input.position,
    isPublished: input.isPublished,
  };
}

export async function createFaq(
  database: Database,
  actorId: string,
  input: FaqInput,
): Promise<MutationResult<{ id: string }>> {
  try {
    const data = await database.transaction(async (tx) => {
      const [faq] = await tx
        .insert(faqs)
        .values({
          question: input.question,
          answer: input.answer,
          category: input.category || null,
          position: input.position,
          isPublished: input.isPublished,
        })
        .returning({ id: faqs.id });

      if (!faq) {
        throw new DomainError("validation", "No se pudo crear la pregunta frecuente.");
      }

      await recordAudit(tx, {
        actorId,
        action: "faq.create",
        entity: "faq",
        entityId: faq.id,
        diff: { after: faqSnapshot(input) },
      });

      return { id: faq.id };
    });

    return { ok: true, data };
  } catch (error) {
    return toMutationError(error);
  }
}

export async function updateFaq(
  database: Database,
  actorId: string,
  faqId: string,
  input: FaqInput,
): Promise<MutationResult<{ id: string }>> {
  try {
    const data = await database.transaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(faqs)
        .where(eq(faqs.id, faqId))
        .for("update");

      if (!existing) {
        throw new DomainError("not_found", "La pregunta frecuente ya no existe.");
      }

      await tx
        .update(faqs)
        .set({
          question: input.question,
          answer: input.answer,
          category: input.category || null,
          position: input.position,
          isPublished: input.isPublished,
          updatedAt: new Date(),
        })
        .where(eq(faqs.id, faqId));

      await recordAudit(tx, {
        actorId,
        action: "faq.update",
        entity: "faq",
        entityId: faqId,
        diff: {
          before: {
            question: existing.question,
            answer: existing.answer,
            category: existing.category,
            position: existing.position,
            isPublished: existing.isPublished,
          },
          after: faqSnapshot(input),
        },
      });

      return { id: faqId };
    });

    return { ok: true, data };
  } catch (error) {
    return toMutationError(error);
  }
}

export async function deleteFaq(
  database: Database,
  actorId: string,
  faqId: string,
): Promise<MutationResult<{ id: string }>> {
  try {
    const data = await database.transaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(faqs)
        .where(eq(faqs.id, faqId))
        .for("update");

      if (!existing) {
        throw new DomainError("not_found", "La pregunta frecuente ya no existe.");
      }

      await recordAudit(tx, {
        actorId,
        action: "faq.delete",
        entity: "faq",
        entityId: faqId,
        diff: {
          before: {
            question: existing.question,
            category: existing.category,
            position: existing.position,
            isPublished: existing.isPublished,
          },
        },
      });

      await tx.delete(faqs).where(eq(faqs.id, faqId));

      return { id: faqId };
    });

    return { ok: true, data };
  } catch (error) {
    return toMutationError(error);
  }
}
