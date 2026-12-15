import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DeleteForm } from "@/components/admin/delete-form";
import { EntityForm } from "@/components/admin/entity-form";
import { Container } from "@/components/ui/container";
import { db } from "@/db/client";
import { familyFields } from "@/lib/admin/form-fields";
import { formatAdminDate } from "@/lib/admin/format";
import { getFamilyById } from "@/lib/admin/queries";

import { deleteFamilyAction, updateFamilyAction } from "../actions";

export const instant = false;

export const metadata: Metadata = {
  title: "Editar familia olfativa",
};

export default async function EditFamilyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const family = await getFamilyById(db, id);

  if (!family) {
    notFound();
  }

  return (
    <section>
      <Container className="py-12 lg:py-16">
        <Link
          href="/admin/familias"
          className="text-[0.6rem] font-semibold tracking-[0.24em] text-muted uppercase transition-colors hover:text-gold"
        >
          ← Volver a familias
        </Link>

        <div className="mt-6">
          <p className="eyebrow">Familia olfativa</p>
          <h1 className="mt-5 font-display text-[clamp(2.2rem,4.5vw,3.6rem)] leading-[0.95] font-light tracking-[-0.03em] text-ivory">
            {family.name}
          </h1>
          <p className="mt-3 text-sm text-muted">
            Creada el {formatAdminDate(family.createdAt)} · actualizada el{" "}
            {formatAdminDate(family.updatedAt)}
          </p>
        </div>

        <div className="mt-10 grid gap-8 xl:grid-cols-[minmax(0,1fr)_26rem] xl:items-start">
          <div className="border border-line bg-surface p-6 sm:p-8">
            <h2 className="font-display text-2xl font-light text-ivory">Datos</h2>
            <div className="mt-6">
              <EntityForm
                action={updateFamilyAction}
                fields={[
                  ...familyFields(family),
                  {
                    name: "id",
                    label: "ID",
                    type: "hidden",
                    defaultValue: family.id,
                  },
                ]}
                submitLabel="Guardar cambios"
                cancelHref="/admin/familias"
              />
            </div>
          </div>

          <div className="border border-red-900/40 bg-red-950/20 p-6">
            <h2 className="font-display text-2xl font-light text-red-100">
              Eliminar familia olfativa
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-red-200/80">
              La eliminación es definitiva. Si la familia tiene productos asociados, la
              base la rechaza para no romper el catálogo.
            </p>
            <div className="mt-6">
              <DeleteForm
                action={deleteFamilyAction}
                hidden={{ id: family.id }}
                prompt="Escribe ELIMINAR para confirmar la eliminación de esta familia."
                placeholder="ELIMINAR"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
