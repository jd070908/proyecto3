import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DeleteForm } from "@/components/admin/delete-form";
import { EntityForm } from "@/components/admin/entity-form";
import { Container } from "@/components/ui/container";
import { db } from "@/db/client";
import { faqFields } from "@/lib/admin/form-fields";
import { formatAdminDate } from "@/lib/admin/format";
import { getFaqById } from "@/lib/admin/queries";

import { deleteFaqAction, updateFaqAction } from "../actions";

export const instant = false;

export const metadata: Metadata = {
  title: "Editar pregunta frecuente",
};

export default async function EditFaqPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const faq = await getFaqById(db, id);

  if (!faq) {
    notFound();
  }

  return (
    <section>
      <Container className="py-12 lg:py-16">
        <Link
          href="/admin/faq"
          className="text-[0.6rem] font-semibold tracking-[0.24em] text-muted uppercase transition-colors hover:text-gold"
        >
          ← Volver a preguntas frecuentes
        </Link>

        <div className="mt-6">
          <p className="eyebrow">Pregunta frecuente</p>
          <h1 className="mt-5 max-w-4xl font-display text-[clamp(1.9rem,4vw,3rem)] leading-[1.05] font-light tracking-[-0.03em] text-ivory">
            {faq.question}
          </h1>
          <p className="mt-3 text-sm text-muted">
            Creada el {formatAdminDate(faq.createdAt)} · actualizada el{" "}
            {formatAdminDate(faq.updatedAt)}
          </p>
        </div>

        <div className="mt-10 grid gap-8 xl:grid-cols-[minmax(0,1fr)_26rem] xl:items-start">
          <div className="border border-line bg-surface p-6 sm:p-8">
            <h2 className="font-display text-2xl font-light text-ivory">Contenido</h2>
            <div className="mt-6">
              <EntityForm
                action={updateFaqAction}
                fields={[
                  ...faqFields(faq),
                  {
                    name: "id",
                    label: "ID",
                    type: "hidden",
                    defaultValue: faq.id,
                  },
                ]}
                submitLabel="Guardar cambios"
                cancelHref="/admin/faq"
              />
            </div>
          </div>

          <div className="border border-red-900/40 bg-red-950/20 p-6">
            <h2 className="font-display text-2xl font-light text-red-100">
              Eliminar pregunta
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-red-200/80">
              La eliminación es definitiva. Si solo quieres ocultarla del público,
              desmarca «Publicada en la FAQ».
            </p>
            <div className="mt-6">
              <DeleteForm
                action={deleteFaqAction}
                hidden={{ id: faq.id }}
                prompt="Escribe ELIMINAR para confirmar la eliminación de esta pregunta."
                placeholder="ELIMINAR"
                buttonLabel="Eliminar pregunta"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
