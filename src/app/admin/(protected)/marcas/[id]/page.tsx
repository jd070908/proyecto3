import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DeleteForm } from "@/components/admin/delete-form";
import { EntityForm } from "@/components/admin/entity-form";
import { ProductImage } from "@/components/catalog/product-image";
import { Container } from "@/components/ui/container";
import { db } from "@/db/client";
import { brandFields } from "@/lib/admin/form-fields";
import { formatAdminDate } from "@/lib/admin/format";
import { getBrandById } from "@/lib/admin/queries";

import { deleteBrandAction, updateBrandAction } from "../actions";

export const instant = false;

export const metadata: Metadata = {
  title: "Editar marca",
};

export default async function EditBrandPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const brand = await getBrandById(db, id);

  if (!brand) {
    notFound();
  }

  return (
    <section>
      <Container className="py-12 lg:py-16">
        <Link
          href="/admin/marcas"
          className="text-[0.6rem] font-semibold tracking-[0.24em] text-muted uppercase transition-colors hover:text-gold"
        >
          ← Volver a marcas
        </Link>

        <div className="mt-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Marca</p>
            <h1 className="mt-5 font-display text-[clamp(2.2rem,4.5vw,3.6rem)] leading-[0.95] font-light tracking-[-0.03em] text-ivory">
              {brand.name}
            </h1>
            <p className="mt-3 text-sm text-muted">
              Creada el {formatAdminDate(brand.createdAt)} · actualizada el{" "}
              {formatAdminDate(brand.updatedAt)}
            </p>
          </div>
        </div>

        <div className="mt-10 grid gap-8 xl:grid-cols-[minmax(0,1fr)_26rem] xl:items-start">
          <div className="border border-line bg-surface p-6 sm:p-8">
            <h2 className="font-display text-2xl font-light text-ivory">Datos</h2>
            {brand.logoUrl ? (
              <div className="mt-5 flex items-center gap-4 border border-line bg-ink p-4">
                <div className="relative size-16 shrink-0 overflow-hidden border border-line bg-ink-soft">
                  <ProductImage
                    src={brand.logoUrl}
                    alt={`Isotipo de ${brand.name}`}
                    sizes="64px"
                    className="object-contain p-1"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[0.52rem] font-semibold tracking-[0.24em] text-gold uppercase">
                    Isotipo actual
                  </p>
                  <p className="mt-1 text-xs break-all text-muted">{brand.logoUrl}</p>
                </div>
              </div>
            ) : (
              <p className="mt-4 text-xs text-muted">
                Esta marca aún no tiene isotipo. Puedes subir un PNG, WebP o JPG en el
                formulario.
              </p>
            )}
            <div className="mt-6">
              <EntityForm
                action={updateBrandAction}
                fields={[
                  ...brandFields(brand),
                  {
                    name: "id",
                    label: "ID",
                    type: "hidden",
                    defaultValue: brand.id,
                  },
                ]}
                submitLabel="Guardar cambios"
                cancelHref="/admin/marcas"
              />
            </div>
          </div>

          <div className="border border-red-900/40 bg-red-950/20 p-6">
            <h2 className="font-display text-2xl font-light text-red-100">
              Eliminar marca
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-red-200/80">
              La eliminación es definitiva. Si la marca tiene productos asociados, la base
              la rechaza para no romper el catálogo.
            </p>
            <div className="mt-6">
              <DeleteForm
                action={deleteBrandAction}
                hidden={{ id: brand.id }}
                prompt="Escribe ELIMINAR para confirmar la eliminación de esta marca."
                placeholder="ELIMINAR"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
