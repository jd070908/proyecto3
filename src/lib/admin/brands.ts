import { asc, eq } from "drizzle-orm";

import type { Database } from "@/db/client";
import { brands } from "@/db/schema";

import { recordAudit } from "./audit";
import {
  DomainError,
  getPgErrorCode,
  toMutationError,
  type MutationResult,
} from "./errors";
import type { BrandInput } from "./schemas";

function brandSnapshot(input: BrandInput) {
  return {
    name: input.name,
    slug: input.slug,
    logoUrl: input.logoUrl || null,
  };
}

export async function createBrand(
  database: Database,
  actorId: string,
  input: BrandInput,
): Promise<MutationResult<{ id: string }>> {
  try {
    const data = await database.transaction(async (tx) => {
      const [brand] = await tx
        .insert(brands)
        .values({
          name: input.name,
          slug: input.slug,
          logoUrl: input.logoUrl || null,
        })
        .returning({ id: brands.id });

      if (!brand) {
        throw new DomainError("validation", "No se pudo crear la marca.");
      }

      await recordAudit(tx, {
        actorId,
        action: "brand.create",
        entity: "brand",
        entityId: brand.id,
        diff: { after: brandSnapshot(input) },
      });

      return { id: brand.id };
    });

    return { ok: true, data };
  } catch (error) {
    return toMutationError(error);
  }
}

export async function updateBrand(
  database: Database,
  actorId: string,
  brandId: string,
  input: BrandInput,
): Promise<MutationResult<{ id: string }>> {
  try {
    const data = await database.transaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(brands)
        .where(eq(brands.id, brandId))
        .for("update");

      if (!existing) {
        throw new DomainError("not_found", "La marca ya no existe.");
      }

      await tx
        .update(brands)
        .set({
          name: input.name,
          slug: input.slug,
          logoUrl: input.logoUrl || null,
          updatedAt: new Date(),
        })
        .where(eq(brands.id, brandId));

      await recordAudit(tx, {
        actorId,
        action: "brand.update",
        entity: "brand",
        entityId: brandId,
        diff: {
          before: {
            name: existing.name,
            slug: existing.slug,
            logoUrl: existing.logoUrl,
          },
          after: brandSnapshot(input),
        },
      });

      return { id: brandId };
    });

    return { ok: true, data };
  } catch (error) {
    return toMutationError(error);
  }
}

export async function deleteBrand(
  database: Database,
  actorId: string,
  brandId: string,
): Promise<MutationResult<{ id: string }>> {
  try {
    const data = await database.transaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(brands)
        .where(eq(brands.id, brandId))
        .for("update");

      if (!existing) {
        throw new DomainError("not_found", "La marca ya no existe.");
      }

      await recordAudit(tx, {
        actorId,
        action: "brand.delete",
        entity: "brand",
        entityId: brandId,
        diff: {
          before: {
            name: existing.name,
            slug: existing.slug,
            logoUrl: existing.logoUrl,
          },
        },
      });

      await tx.delete(brands).where(eq(brands.id, brandId));

      return { id: brandId };
    });

    return { ok: true, data };
  } catch (error) {
    if (getPgErrorCode(error) === "23503") {
      return {
        ok: false,
        code: "in_use",
        message: "No se puede eliminar la marca porque tiene productos asociados.",
      };
    }
    return toMutationError(error);
  }
}

export async function listBrandOptions(database: Database) {
  return database
    .select({ id: brands.id, name: brands.name, slug: brands.slug })
    .from(brands)
    .orderBy(asc(brands.name));
}
