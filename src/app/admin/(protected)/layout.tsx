import type { Metadata } from "next";

import { Logo } from "@/components/brand/logo";
import { Container } from "@/components/ui/container";
import { requireAdminUser } from "@/lib/admin/guard";

import { AdminNav } from "./admin-nav";
import { AdminLogoutButton } from "./logout-button";

export const instant = false;

export const metadata: Metadata = {
  title: {
    default: "Administración",
    template: "%s · Administración SESGO PERFUM",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdminUser();

  return (
    <>
      <div className="border-b border-line bg-ink">
        <Container className="flex flex-col gap-6 py-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-4">
            <Logo size="sm" href="/admin" />
            <span className="border border-gold/40 px-2.5 py-1.5 text-[0.5rem] font-semibold tracking-[0.28em] text-gold uppercase">
              Panel
            </span>
          </div>

          <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:gap-10">
            <AdminNav />
            <div className="flex flex-wrap items-center gap-4 border-t border-line pt-4 xl:border-t-0 xl:pt-0">
              <span className="text-xs text-muted">
                {user.email} · {user.role} {user.role === "owner" ? `· ${user.name}` : ""}
              </span>
              <AdminLogoutButton />
            </div>
          </div>
        </Container>
      </div>

      {children}
    </>
  );
}
