import type { Metadata } from "next";
import Link from "next/link";

import { EntityForm } from "@/components/admin/entity-form";
import { Container } from "@/components/ui/container";
import { db } from "@/db/client";
import { familyFields } from "@/lib/admin/form-fields";
import { formatAdminDate } from "@/lib/admin/format";
import { listAdminFamilies } from "@/lib/admin/queries";

import { createFamilyAction } from "./actions";

export const instant = false;

export const metadata: Metadata = {
  title: "Familias olfativas",
};

export default async function AdminFamiliesPage() {
  const families = await listAdminFamilies(db);

  return (
    <section>
      <Container className="py-12 lg:py-16">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Catálogo</p>
            <h1 className="mt-5 font-display text-[clamp(2.2rem,4.5vw,3.6rem)] leading-[0.95] font-light tracking-[-0.03em] text-ivory">
              Familias olfativas
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
              Agrupan las fragancias por perfil olfativo. El nombre y el slug son únicos.
            </p>
          </div>
          <p className="text-[0.6rem] tracking-[0.24em] text-gold uppercase">
            {families.length} {families.length === 1 ? "familia" : "familias"}
          </p>
        </div>

        <div className="mt-10 grid gap-8 xl:grid-cols-[minmax(0,1fr)_26rem] xl:items-start">
          <div className="overflow-x-auto border border-line">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <caption className="sr-only">Listado de familias olfativas</caption>
              <thead>
                <tr className="border-b border-line text-[0.55rem] tracking-[0.24em] text-gold uppercase">
                  <th scope="col" className="px-5 py-4 font-semibold">
                    Familia
                  </th>
                  <th scope="col" className="px-5 py-4 font-semibold">
                    Slug
                  </th>
                  <th scope="col" className="px-5 py-4 font-semibold">
                    Productos
                  </th>
                  <th scope="col" className="px-5 py-4 font-semibold">
                    Actualizada
                  </th>
                  <th scope="col" className="px-5 py-4 font-semibold">
                    <span className="sr-only">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {families.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-sm text-muted">
                      Todavía no hay familias olfativas. Crea la primera con el
                      formulario.
                    </td>
                  </tr>
                ) : (
                  families.map((family) => (
                    <tr key={family.id} className="border-b border-line/60 last:border-0">
                      <th scope="row" className="px-5 py-4 font-medium text-ivory">
                        {family.name}
                      </th>
                      <td className="px-5 py-4 font-mono text-xs text-muted">
                        {family.slug}
                      </td>
                      <td className="px-5 py-4 text-muted">{family.productCount}</td>
                      <td className="px-5 py-4 text-xs text-muted">
                        {formatAdminDate(family.updatedAt)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/admin/familias/${family.id}`}
                          className="text-[0.6rem] font-semibold tracking-[0.2em] text-gold uppercase hover:text-gold-soft"
                        >
                          Editar
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="border border-line bg-surface p-6">
            <h2 className="font-display text-2xl font-light text-ivory">
              Nueva familia olfativa
            </h2>
            <p className="mt-2 text-sm text-muted">
              La descripción ayuda a elegir en el catálogo público.
            </p>
            <div className="mt-6">
              <EntityForm
                action={createFamilyAction}
                fields={familyFields()}
                submitLabel="Crear familia"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
