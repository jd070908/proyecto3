import { asc, eq } from "drizzle-orm";

import type { Database } from "@/db/client";
import { olfactoryFamilies } from "@/db/schema";

import { recordAudit } from "./audit";
import {
  DomainError,
  getPgErrorCode,
  toMutationError,
  type MutationResult,
} from "./errors";
import type { FamilyInput } from "./schemas";

function familySnapshot(input: FamilyInput) {
  return {
    name: input.name,
    slug: input.slug,
    description: input.description || null,
  };
}

export async function createFamily(
  database: Database,
  actorId: string,
  input: FamilyInput,
): Promise<MutationResult<{ id: string }>> {
  try {
    const data = await database.transaction(async (tx) => {
      const [family] = await tx
        .insert(olfactoryFamilies)
        .values({
          name: input.name,
          slug: input.slug,
          description: input.description || null,
        })
        .returning({ id: olfactoryFamilies.id });

      if (!family) {
        throw new DomainError("validation", "No se pudo crear la familia olfativa.");
      }

      await recordAudit(tx, {
        actorId,
        action: "family.create",
        entity: "family",
        entityId: family.id,
        diff: { after: familySnapshot(input) },
      });

      return { id: family.id };
    });

    return { ok: true, data };
  } catch (error) {
    return toMutationError(error);
  }
}

export async function updateFamily(
  database: Database,
  actorId: string,
  familyId: string,
  input: FamilyInput,
): Promise<MutationResult<{ id: string }>> {
  try {
    const data = await database.transaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(olfactoryFamilies)
        .where(eq(olfactoryFamilies.id, familyId))
        .for("update");

      if (!existing) {
        throw new DomainError("not_found", "La familia olfativa ya no existe.");
      }

      await tx
        .update(olfactoryFamilies)
        .set({
          name: input.name,
          slug: input.slug,
          description: input.description || null,
          updatedAt: new Date(),
        })
        .where(eq(olfactoryFamilies.id, familyId));

      await recordAudit(tx, {
        actorId,
        action: "family.update",
        entity: "family",
        entityId: familyId,
        diff: {
          before: {
            name: existing.name,
            slug: existing.slug,
            description: existing.description,
          },
          after: familySnapshot(input),
        },
      });

      return { id: familyId };
    });

    return { ok: true, data };
  } catch (error) {
    return toMutationError(error);
  }
}

export async function deleteFamily(
  database: Database,
  actorId: string,
  familyId: string,
): Promise<MutationResult<{ id: string }>> {
  try {
    const data = await database.transaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(olfactoryFamilies)
        .where(eq(olfactoryFamilies.id, familyId))
        .for("update");

      if (!existing) {
        throw new DomainError("not_found", "La familia olfativa ya no existe.");
      }

      await recordAudit(tx, {
        actorId,
        action: "family.delete",
        entity: "family",
        entityId: familyId,
        diff: {
          before: {
            name: existing.name,
            slug: existing.slug,
            description: existing.description,
          },
        },
      });

      await tx.delete(olfactoryFamilies).where(eq(olfactoryFamilies.id, familyId));

      return { id: familyId };
    });

    return { ok: true, data };
  } catch (error) {
    if (getPgErrorCode(error) === "23503") {
      return {
        ok: false,
        code: "in_use",
        message:
          "No se puede eliminar la familia olfativa porque tiene productos asociados.",
      };
    }
    return toMutationError(error);
  }
}

export async function listFamilyOptions(database: Database) {
  return database
    .select({
      id: olfactoryFamilies.id,
      name: olfactoryFamilies.name,
      slug: olfactoryFamilies.slug,
    })
    .from(olfactoryFamilies)
    .orderBy(asc(olfactoryFamilies.name));
}
