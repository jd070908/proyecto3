import { randomUUID } from "node:crypto";

import { asc, eq } from "drizzle-orm";

import type { Database } from "@/db/client";
import { brands, type NewBrand } from "@/db/schema";

import { recordAudit } from "./audit";
import {
  DomainError,
  getPgErrorCode,
  toMutationError,
  type MutationResult,
} from "./errors";
import type { BrandInput } from "./schemas";

export type BrandLogoInput = {
  data: Buffer;
  mimeType: "image/webp";
};

function brandSnapshot(input: BrandInput, logoUrl: string | null, uploaded: boolean) {
  return {
    name: input.name,
    slug: input.slug,
    logoUrl,
    uploadedLogo: uploaded,
  };
}

export async function createBrand(
  database: Database,
  actorId: string,
  input: BrandInput,
  logo?: BrandLogoInput | null,
): Promise<MutationResult<{ id: string }>> {
  try {
    const data = await database.transaction(async (tx) => {
      const brandId = randomUUID();
      const logoUrl = logo ? `/api/brand-logo/${brandId}` : input.logoUrl || null;
      const [brand] = await tx
        .insert(brands)
        .values({
          id: brandId,
          name: input.name,
          slug: input.slug,
          logoUrl,
          logoData: logo?.data ?? null,
          logoMimeType: logo?.mimeType ?? null,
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
        diff: {
          after: {
            ...brandSnapshot(input, logoUrl, Boolean(logo)),
            ...(logo ? { logoBytes: logo.data.length } : {}),
          },
        },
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
  logo?: BrandLogoInput | null,
): Promise<MutationResult<{ id: string }>> {
  try {
    const data = await database.transaction(async (tx) => {
      const [existing] = await tx
        .select({
          id: brands.id,
          name: brands.name,
          slug: brands.slug,
          logoUrl: brands.logoUrl,
        })
        .from(brands)
        .where(eq(brands.id, brandId))
        .for("update");

      if (!existing) {
        throw new DomainError("not_found", "La marca ya no existe.");
      }

      const logoUrl = logo ? `/api/brand-logo/${brandId}` : input.logoUrl || null;
      const updateValues: Partial<NewBrand> = {
        name: input.name,
        slug: input.slug,
        logoUrl,
        updatedAt: new Date(),
      };

      if (logo) {
        updateValues.logoData = logo.data;
        updateValues.logoMimeType = logo.mimeType;
      } else if (logoUrl !== existing.logoUrl) {
        updateValues.logoData = null;
        updateValues.logoMimeType = null;
      }

      await tx.update(brands).set(updateValues).where(eq(brands.id, brandId));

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
          after: {
            ...brandSnapshot(input, logoUrl, Boolean(logo)),
            ...(logo ? { logoBytes: logo.data.length } : {}),
          },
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
        .select({
          id: brands.id,
          name: brands.name,
          slug: brands.slug,
          logoUrl: brands.logoUrl,
        })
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
