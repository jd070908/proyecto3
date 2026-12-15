import { redirect } from "next/navigation";

import { getSession } from "@/lib/session";

import { assertActiveAdmin, type AdminUser } from "./access";

/**
 * Revalida sesión y rol en el servidor. Toda Server Action administrativa
 * debe llamarla antes de parsear o escribir datos.
 */
export async function requireAdminUser(): Promise<AdminUser> {
  const session = await getSession();
  const result = assertActiveAdmin(session?.user);

  if (!result.ok) {
    if (result.reason === "inactive") {
      redirect("/admin/login?motivo=inactivo");
    }
    if (result.reason === "forbidden") {
      redirect("/admin/login");
    }
    redirect("/admin/login");
  }

  return result.user;
}
