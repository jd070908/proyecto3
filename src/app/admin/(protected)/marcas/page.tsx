import type { Metadata } from "next";
import Link from "next/link";

import { EntityForm } from "@/components/admin/entity-form";
import { Container } from "@/components/ui/container";
import { db } from "@/db/client";
import { brandFields } from "@/lib/admin/form-fields";
import { formatAdminDate } from "@/lib/admin/format";
import { listAdminBrands } from "@/lib/admin/queries";

import { createBrandAction } from "./actions";

export const instant = false;

export const metadata: Metadata = {
  title: "Marcas",
};

export default async function AdminBrandsPage() {
  const brands = await listAdminBrands(db);

  return (
    <section>
      <Container className="py-12 lg:py-16">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Catálogo</p>
            <h1 className="mt-5 font-display text-[clamp(2.2rem,4.5vw,3.6rem)] leading-[0.95] font-light tracking-[-0.03em] text-ivory">
              Marcas
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
              Cada marca alimenta los filtros del catálogo. El nombre y el slug son
              únicos.
            </p>
          </div>
          <p className="text-[0.6rem] tracking-[0.24em] text-gold uppercase">
            {brands.length} {brands.length === 1 ? "marca" : "marcas"}
          </p>
        </div>

        <div className="mt-10 grid gap-8 xl:grid-cols-[minmax(0,1fr)_26rem] xl:items-start">
          <div className="overflow-x-auto border border-line">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <caption className="sr-only">Listado de marcas</caption>
              <thead>
                <tr className="border-b border-line text-[0.55rem] tracking-[0.24em] text-gold uppercase">
                  <th scope="col" className="px-5 py-4 font-semibold">
                    Marca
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
                {brands.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-sm text-muted">
                      Todavía no hay marcas. Creá la primera con el formulario.
                    </td>
                  </tr>
                ) : (
                  brands.map((brand) => (
                    <tr key={brand.id} className="border-b border-line/60 last:border-0">
                      <th scope="row" className="px-5 py-4 font-medium text-ivory">
                        {brand.name}
                      </th>
                      <td className="px-5 py-4 font-mono text-xs text-muted">
                        {brand.slug}
                      </td>
                      <td className="px-5 py-4 text-muted">{brand.productCount}</td>
                      <td className="px-5 py-4 text-xs text-muted">
                        {formatAdminDate(brand.updatedAt)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/admin/marcas/${brand.id}`}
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
            <h2 className="font-display text-2xl font-light text-ivory">Nueva marca</h2>
            <p className="mt-2 text-sm text-muted">
              Después de crearla vas a poder editarla o eliminarla si no tiene productos.
            </p>
            <div className="mt-6">
              <EntityForm
                action={createBrandAction}
                fields={brandFields()}
                submitLabel="Crear marca"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
