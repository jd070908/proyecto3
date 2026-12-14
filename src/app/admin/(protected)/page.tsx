import type { Metadata } from "next";

import { Container } from "@/components/ui/container";
import { getSession } from "@/lib/session";

import { AdminLogoutButton } from "./logout-button";

/**
 * El panel depende de la sesión y de la base en cada request. Se permite que
 * la navegación bloquee hasta resolverla en lugar de exigir un shell instantáneo.
 */
export const instant = false;

export const metadata: Metadata = {
  title: "Panel de administración",
  robots: {
    index: false,
    follow: false,
  },
};

const modules = [
  {
    title: "Catálogo",
    description:
      "Crear, editar, publicar y archivar perfumes con sus variantes e imágenes.",
    state: "F3",
  },
  {
    title: "Marcas y familias",
    description: "Administrar las marcas y las familias olfativas que usa el catálogo.",
    state: "F3",
  },
  {
    title: "Preguntas frecuentes",
    description: "Editar el contenido de la FAQ pública y su orden.",
    state: "F3",
  },
];

export default async function AdminDashboardPage() {
  const session = await getSession();

  return (
    <section className="border-b border-line">
      <Container className="py-16 lg:py-24">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Panel</p>
            <h1 className="mt-6 font-display text-[clamp(2.6rem,5.5vw,4.8rem)] leading-[0.95] font-light tracking-[-0.04em] text-ivory">
              Hola, {session?.user.name ?? "owner"}.
            </h1>
            <p className="mt-4 text-sm text-muted">
              {session?.user.email} · rol {session?.user.role ?? "admin"}
            </p>
          </div>
          <AdminLogoutButton />
        </div>

        <div className="mt-14 grid gap-px bg-line md:grid-cols-3">
          {modules.map((module, index) => (
            <div key={module.title} className="bg-ink p-8">
              <span className="text-[0.55rem] tracking-[0.3em] text-gold uppercase">
                0{index + 1}
              </span>
              <h2 className="mt-8 font-display text-2xl font-light text-ivory">
                {module.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {module.description}
              </p>
              <p className="mt-6 text-[0.55rem] tracking-[0.24em] text-gold/80 uppercase">
                Se habilita en {module.state}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-14 max-w-2xl border border-line bg-surface p-6">
          <p className="text-[0.58rem] font-semibold tracking-[0.3em] text-gold uppercase">
            Estado de F2
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            La base de datos, el esquema y la autenticación ya están operativos. El CRUD
            del catálogo llega en la próxima fase.
          </p>
        </div>
      </Container>
    </section>
  );
}
