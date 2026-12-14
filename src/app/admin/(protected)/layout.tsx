import { redirect } from "next/navigation";

import { getSession } from "@/lib/session";

export const instant = false;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  if (!session) {
    redirect("/admin/login");
  }

  if (!session.user.isActive) {
    redirect("/admin/login?motivo=inactivo");
  }

  return <>{children}</>;
}
