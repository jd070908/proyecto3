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

  const summary = [
    { label: "Productos", value: stats.products.total },
    { label: "Publicados", value: stats.products.published },
    { label: "Marcas", value: stats.brands },
    { label: "Familias", value: stats.families },
  ];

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
      <Container className="py-12 lg:py-20">
        <div>
          <p className="eyebrow">Panel</p>
          <h1 className="mt-6 font-display text-[clamp(2.8rem,6vw,5rem)] leading-[0.92] font-light tracking-[-0.04em] text-ivory">
            Hola, {user.name}.
          </h1>
          <p className="mt-4 text-sm text-muted">
            {user.email} · rol {user.role}
          </p>
        </div>

        <dl className="mt-12 grid grid-cols-2 border-y border-line sm:grid-cols-4">
          {summary.map((item, index) => (
            <div
              key={item.label}
              className={
                index === 0
                  ? "flex flex-col py-6 sm:pr-6"
                  : "flex flex-col border-l border-line py-6 sm:px-6"
              }
            >
              <dt className="order-2 mt-2 text-[0.52rem] font-semibold tracking-[0.24em] text-muted uppercase">
                {item.label}
              </dt>
              <dd className="order-1 font-display text-4xl leading-none font-light text-ivory sm:text-5xl">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-14">
          <h2 className="font-display text-3xl font-light tracking-[-0.02em] text-ivory">
            Módulos de gestión
          </h2>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {modules.map((module, index) => (
              <Link
                key={module.href}
                href={module.href}
                className="group relative flex flex-col justify-between overflow-hidden border border-line bg-surface/50 p-6 transition-colors duration-300 hover:border-gold/50 hover:bg-surface focus-visible:border-gold/50 sm:p-8"
              >
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-gold transition-transform duration-300 group-hover:scale-x-100 group-focus-visible:scale-x-100"
                />
                <div>
                  <div className="flex items-baseline gap-4">
                    <span className="text-[0.55rem] font-semibold tracking-[0.24em] text-gold uppercase">
                      0{index + 1}
                    </span>
                    <h3 className="font-display text-2xl font-light text-ivory transition-colors group-hover:text-gold group-focus-visible:text-gold">
                      {module.title}
                    </h3>
                  </div>
                  <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">
                    {module.description}
                  </p>
                </div>

                <div className="mt-10 flex flex-wrap items-baseline justify-between gap-3 border-t border-line pt-5">
                  <p className="text-[0.58rem] tracking-[0.18em] text-gold/90 uppercase">
                    {module.metric}
                  </p>
                  <span className="text-[0.58rem] font-semibold tracking-[0.22em] text-ivory uppercase transition-colors group-hover:text-gold">
                    Gestionar →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-12 border-t border-line pt-5">
          <p className="text-xs leading-relaxed text-muted">
            Sesión verificada · Todos los cambios quedan registrados en el historial de
            auditoría. La subida real de imágenes (F4.1) sigue pendiente de UploadThing y
            fotografías del catálogo.
          </p>
        </div>
      </Container>
    </section>
  );
}
