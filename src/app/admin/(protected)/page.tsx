import type { Metadata } from "next";
import Link from "next/link";

import { Container } from "@/components/ui/container";
import { db } from "@/db/client";
import { requireAdminUser } from "@/lib/admin/guard";
import { getDashboardStats } from "@/lib/admin/queries";

/**
 * El panel depende de la sesión y de la base en cada request. Se permite que
 * la navegación bloquee hasta resolverla en lugar de exigir un shell instantáneo.
 */
export const instant = false;

export const metadata: Metadata = {
  title: "Panel",
};

export default async function AdminDashboardPage() {
  const user = await requireAdminUser();
  const stats = await getDashboardStats(db);

  const modules = [
    {
      href: "/admin/productos",
      title: "Catálogo",
      description:
        "Crear, editar, publicar y archivar perfumes con sus variantes e imágenes.",
      metric: `${stats.products.total} productos · ${stats.products.published} publicados · ${stats.products.draft} borradores · ${stats.products.archived} archivados`,
    },
    {
      href: "/admin/marcas",
      title: "Marcas",
      description: "Administrar las marcas disponibles en los filtros del catálogo.",
      metric: `${stats.brands} marcas`,
    },
    {
      href: "/admin/familias",
      title: "Familias olfativas",
      description: "Definir las familias que clasifican cada fragancia.",
      metric: `${stats.families} familias`,
    },
    {
      href: "/admin/faq",
      title: "Preguntas frecuentes",
      description: "Editar el contenido de la FAQ pública, su orden y publicación.",
      metric: `${stats.faqs.total} preguntas · ${stats.faqs.published} publicadas`,
    },
  ];

  return (
    <section>
      <Container className="py-14 lg:py-20">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Panel</p>
            <h1 className="mt-6 font-display text-[clamp(2.6rem,5.5vw,4.8rem)] leading-[0.95] font-light tracking-[-0.04em] text-ivory">
              Hola, {user.name}.
            </h1>
            <p className="mt-4 text-sm text-muted">
              {user.email} · rol {user.role}
            </p>
          </div>
        </div>

        <div className="mt-12 grid gap-px bg-line md:grid-cols-2">
          {modules.map((module, index) => (
            <Link
              key={module.href}
              href={module.href}
              className="group bg-ink p-8 transition-colors hover:bg-surface"
            >
              <span className="text-[0.55rem] tracking-[0.3em] text-gold uppercase">
                0{index + 1}
              </span>
              <h2 className="mt-8 font-display text-2xl font-light text-ivory transition-colors group-hover:text-gold">
                {module.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {module.description}
              </p>
              <p className="mt-6 text-[0.6rem] tracking-[0.2em] text-gold/90 uppercase">
                {module.metric}
              </p>
              <span className="mt-6 inline-block text-[0.6rem] font-semibold tracking-[0.24em] text-ivory uppercase">
                Gestionar →
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-12 max-w-3xl border border-line bg-surface p-6">
          <p className="text-[0.58rem] font-semibold tracking-[0.3em] text-gold uppercase">
            Estado de F3
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            El CRUD administrativo está operativo: cada cambio valida sesión y rol en el
            servidor, queda auditado y respeta las invariantes del catálogo. Las imágenes
            de esta fase son metadatos con placeholder; la subida real y el catálogo
            público llegan en F4.
          </p>
        </div>
      </Container>
    </section>
  );
}
