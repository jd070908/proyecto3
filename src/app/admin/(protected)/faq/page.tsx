import type { Metadata } from "next";
import Link from "next/link";

import { EntityForm } from "@/components/admin/entity-form";
import { Container } from "@/components/ui/container";
import { db } from "@/db/client";
import { faqFields } from "@/lib/admin/form-fields";
import { formatAdminDate } from "@/lib/admin/format";
import { listAdminFaqs } from "@/lib/admin/queries";

import { createFaqAction } from "./actions";

export const instant = false;

export const metadata: Metadata = {
  title: "Preguntas frecuentes",
};

export default async function AdminFaqPage() {
  const faqs = await listAdminFaqs(db);

  return (
    <section>
      <Container className="py-12 lg:py-16">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Contenido</p>
            <h1 className="mt-5 font-display text-[clamp(2.2rem,4.5vw,3.6rem)] leading-[0.95] font-light tracking-[-0.03em] text-ivory">
              Preguntas frecuentes
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
              Edita las respuestas, su orden y si se publican. La FAQ pública toma estas
              preguntas publicadas en F6.
            </p>
          </div>
          <p className="text-[0.6rem] tracking-[0.24em] text-gold uppercase">
            {faqs.length} {faqs.length === 1 ? "pregunta" : "preguntas"}
          </p>
        </div>

        <div className="mt-10 grid gap-8 xl:grid-cols-[minmax(0,1fr)_28rem] xl:items-start">
          <div className="overflow-x-auto border border-line">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <caption className="sr-only">Listado de preguntas frecuentes</caption>
              <thead>
                <tr className="border-b border-line text-[0.55rem] tracking-[0.24em] text-gold uppercase">
                  <th scope="col" className="px-5 py-4 font-semibold">
                    Orden
                  </th>
                  <th scope="col" className="px-5 py-4 font-semibold">
                    Pregunta
                  </th>
                  <th scope="col" className="px-5 py-4 font-semibold">
                    Categoría
                  </th>
                  <th scope="col" className="px-5 py-4 font-semibold">
                    Estado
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
                {faqs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-sm text-muted">
                      Todavía no hay preguntas frecuentes. Crea la primera con el
                      formulario.
                    </td>
                  </tr>
                ) : (
                  faqs.map((faq) => (
                    <tr key={faq.id} className="border-b border-line/60 last:border-0">
                      <td className="px-5 py-4 font-mono text-xs text-muted">
                        {faq.position}
                      </td>
                      <th
                        scope="row"
                        className="max-w-sm px-5 py-4 font-medium text-ivory"
                      >
                        {faq.question}
                      </th>
                      <td className="px-5 py-4 text-muted">{faq.category ?? "—"}</td>
                      <td className="px-5 py-4">
                        <span
                          className={
                            faq.isPublished
                              ? "text-[0.55rem] font-semibold tracking-[0.2em] text-gold uppercase"
                              : "text-[0.55rem] font-semibold tracking-[0.2em] text-muted uppercase"
                          }
                        >
                          {faq.isPublished ? "Publicada" : "Oculta"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-muted">
                        {formatAdminDate(faq.updatedAt)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/admin/faq/${faq.id}`}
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
              Nueva pregunta frecuente
            </h2>
            <p className="mt-2 text-sm text-muted">
              Puedes dejarla oculta hasta tener la respuesta definitiva.
            </p>
            <div className="mt-6">
              <EntityForm
                action={createFaqAction}
                fields={faqFields()}
                submitLabel="Crear pregunta"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
