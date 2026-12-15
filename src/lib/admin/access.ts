export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: "owner" | "admin";
};

export type SessionUserLike =
  | {
      id?: string | null;
      name?: string | null;
      email?: string | null;
      role?: string | null;
      isActive?: boolean | null;
    }
  | null
  | undefined;

export type GuardResult =
  | { ok: true; user: AdminUser }
  | { ok: false; reason: "unauthenticated" | "inactive" | "forbidden" };

/**
 * Regla pura de autorización administrativa. Se usa tanto en Server Actions
 * como en tests unitarios, sin depender del runtime de Next.
 */
export function assertActiveAdmin(user: SessionUserLike): GuardResult {
  if (!user?.id) {
    return { ok: false, reason: "unauthenticated" };
  }

  if (!user.isActive) {
    return { ok: false, reason: "inactive" };
  }

  if (user.role !== "owner" && user.role !== "admin") {
    return { ok: false, reason: "forbidden" };
  }

  return {
    ok: true,
    user: {
      id: user.id,
      name: user.name?.trim() || "Administrador",
      email: user.email?.trim() || "",
      role: user.role,
    },
  };
}
