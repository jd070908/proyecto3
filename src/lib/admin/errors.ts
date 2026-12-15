import { z } from "zod";

import type { AdminFormState } from "./form-types";

export type MutationErrorCode =
  "validation" | "not_found" | "conflict" | "duplicate" | "invariant" | "in_use";

export class DomainError extends Error {
  readonly code: MutationErrorCode;
  readonly fieldErrors?: Record<string, string[]>;

  constructor(
    code: MutationErrorCode,
    message: string,
    fieldErrors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "DomainError";
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

export type MutationResult<T = undefined> =
  | { ok: true; data: T }
  | {
      ok: false;
      code: MutationErrorCode;
      message: string;
      fieldErrors?: Record<string, string[]>;
    };

type PgErrorLike = {
  code?: string;
  constraint_name?: string;
};

const uniqueConstraintMessages: Record<string, string> = {
  products_slug_key: "Ya existe un producto con ese slug.",
  variants_sku_key: "Ya existe una variante con ese SKU.",
  variants_product_size_key: "Este producto ya tiene una variante de ese tamaño.",
  brands_name_key: "Ya existe una marca con ese nombre.",
  brands_slug_key: "Ya existe una marca con ese slug.",
  families_name_key: "Ya existe una familia olfativa con ese nombre.",
  families_slug_key: "Ya existe una familia olfativa con ese slug.",
  images_storage_key_key: "Ya existe una imagen con esa clave de almacenamiento.",
  images_product_position_key: "Ya existe una imagen en esa posición.",
  images_one_primary_per_product: "El producto ya tiene una imagen principal.",
};

const foreignKeyMessages: Record<string, string> = {
  products_brand_id_brands_id_fk: "La marca seleccionada no existe.",
  products_family_id_olfactory_families_id_fk:
    "La familia olfativa seleccionada no existe.",
};

/**
 * Drizzle envuelve los errores de Postgres en `DrizzleQueryError`; el código y
 * el nombre del constraint viven en `.cause`. Recorremos la cadena para no
 * perder los mensajes amigables.
 */
function findPgError(error: unknown): PgErrorLike | null {
  let current: unknown = error;

  for (let depth = 0; depth < 5 && current; depth += 1) {
    const candidate = current as PgErrorLike & { cause?: unknown };
    if (typeof candidate.code === "string") {
      return candidate;
    }
    current = candidate.cause;
  }

  return null;
}

export function getPgErrorCode(error: unknown): string | null {
  return findPgError(error)?.code ?? null;
}

export function toMutationError(
  error: unknown,
  fallback = "No se pudo completar la operación. Intentá de nuevo.",
): MutationResult<never> {
  if (error instanceof DomainError) {
    return {
      ok: false,
      code: error.code,
      message: error.message,
      fieldErrors: error.fieldErrors,
    };
  }

  const pgError = findPgError(error);

  if (pgError?.code === "23505") {
    const message =
      (pgError.constraint_name && uniqueConstraintMessages[pgError.constraint_name]) ||
      "Ya existe un registro con esos datos.";
    return { ok: false, code: "duplicate", message };
  }

  if (pgError?.code === "23503") {
    if (pgError.constraint_name === "audit_log_actor_id_user_id_fk") {
      return {
        ok: false,
        code: "validation",
        message: "Tu sesión ya no es válida. Iniciá sesión de nuevo.",
      };
    }

    const friendlyMessage =
      pgError.constraint_name && foreignKeyMessages[pgError.constraint_name];
    return {
      ok: false,
      code: friendlyMessage ? "validation" : "in_use",
      message:
        friendlyMessage ??
        "No se puede completar porque el registro tiene datos asociados.",
    };
  }

  if (pgError?.code === "23514") {
    return {
      ok: false,
      code: "invariant",
      message: "Algún valor no cumple las reglas del catálogo.",
    };
  }

  return { ok: false, code: "validation", message: fallback };
}

export function toFieldFormState(error: z.ZodError): AdminFormState {
  const flat = z.flattenError(error).fieldErrors;
  const fieldErrors: Record<string, string[]> = {};

  for (const [field, messages] of Object.entries(flat)) {
    if (Array.isArray(messages) && messages.length > 0) {
      fieldErrors[field] = messages;
    }
  }

  return {
    ok: false,
    error: "Revisá los campos marcados.",
    fieldErrors,
  };
}

export function toActionError(
  result: Extract<MutationResult<unknown>, { ok: false }>,
): NonNullable<AdminFormState> {
  return {
    ok: false,
    error: result.message,
    fieldErrors: result.fieldErrors,
  };
}
