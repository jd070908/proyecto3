import type { Metadata } from "next";
import { Suspense } from "react";

import { JsonLd } from "@/components/seo/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { db } from "@/db/client";
import { buildFaqPageJsonLd } from "@/lib/catalog/jsonld";
import { listPublishedFaqs } from "@/lib/faq/queries";
import { siteConfig } from "@/lib/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Preguntas frecuentes",
  description:
    "Preguntas frecuentes sobre productos, pedidos, pagos, envíos y devoluciones en SESGO PERFUM.",
  alternates: {
    canonical: "/faq",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Preguntas frecuentes — SESGO PERFUM",
    description:
      "Preguntas frecuentes sobre productos, pedidos, pagos, envíos y devoluciones en SESGO PERFUM.",
    url: "/faq",
    type: "website",
  },
};

const whatsappUrl = buildWhatsAppUrl(
  siteConfig.whatsappPhone,
  "Hola SESGO PERFUM, tengo una consulta.",
);

function FaqLoading() {
  return (
    <div role="status" aria-live="polite" className="mt-12 space-y-4">
      <span className="sr-only">Cargando preguntas frecuentes…</span>
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} aria-hidden className="h-16 border border-line bg-surface" />
      ))}
    </div>
  );
}

async function FaqContent() {
  // Igual que el listado del catálogo: lectura en cada request detrás de
  // <Suspense> para que publicar u ocultar desde el panel se refleje al instante.
  const faqs = await listPublishedFaqs(db);

  if (faqs.length === 0) {
    return (
      <div className="mt-12 border border-line bg-surface p-6 sm:p-8">
        <p className="text-sm leading-relaxed text-muted">
          Todavía no hay preguntas publicadas. Escríbenos por WhatsApp o desde la página
          de contacto y te respondemos personalmente.
        </p>
        <div className="mt-6">
          <ButtonLink
            href={whatsappUrl ?? "/contacto"}
            external={Boolean(whatsappUrl)}
            variant="outline"
          >
            {whatsappUrl ? "Escribir por WhatsApp" : "Ir a contacto"}
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <>
      <JsonLd data={buildFaqPageJsonLd(faqs)} />
      <div className="mt-12 border-t border-line">
        {faqs.map((faq) => (
          <details key={faq.id} className="group border-b border-line">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-6 px-1 py-6">
              <span>
                {faq.category ? (
                  <span className="mb-2 block text-[0.52rem] font-semibold tracking-[0.24em] text-gold uppercase">
                    {faq.category}
                  </span>
                ) : null}
                <span className="font-display text-2xl leading-tight font-light text-ivory transition-colors group-open:text-gold">
                  {faq.question}
                </span>
              </span>
              <span
                aria-hidden
                className="mt-1 text-xl leading-none text-gold transition-transform group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <div className="px-1 pb-6">
              <p className="max-w-3xl text-sm leading-relaxed text-muted sm:text-base">
                {faq.answer}
              </p>
            </div>
          </details>
        ))}
      </div>
    </>
  );
}

export default function FaqPage() {
  return (
    <section className="border-b border-line">
      <Container className="py-20 lg:py-28">
        <p className="eyebrow">FAQ</p>
        <h1 className="mt-8 max-w-4xl font-display text-[clamp(3rem,8vw,7rem)] leading-[0.9] font-light tracking-[-0.04em] text-ivory">
          Preguntas frecuentes.
        </h1>
        <p className="mt-8 max-w-xl text-base leading-relaxed text-muted">
          Respuestas sobre productos, pedidos, envíos y devoluciones. Si no encuentras lo
          que buscas, escríbenos por WhatsApp.
        </p>

        <Suspense fallback={<FaqLoading />}>
          <FaqContent />
        </Suspense>

        <div className="mt-12">
          <ButtonLink
            href={whatsappUrl ?? "/contacto"}
            external={Boolean(whatsappUrl)}
            variant="outline"
          >
            {whatsappUrl ? "Escribir por WhatsApp" : "Ir a contacto"}
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
