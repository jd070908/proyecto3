import type { Metadata } from "next";
import { Suspense } from "react";

import { HeroTopography } from "@/components/home/hero-topography";
import { JsonLd } from "@/components/seo/json-ld";
import { Container } from "@/components/ui/container";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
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
    <div role="status" aria-live="polite" className="space-y-4">
      <span className="sr-only">Cargando preguntas frecuentes…</span>
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} aria-hidden className="h-20 border border-line bg-surface/40" />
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
      <div className="border border-line bg-surface/50 p-6 sm:p-8">
        <p className="text-sm leading-relaxed text-muted">
          Todavía no hay preguntas publicadas. Escríbenos por WhatsApp o desde la página
          de contacto y te respondemos personalmente.
        </p>
        <div className="mt-6">
          <WhatsAppLink
            href={whatsappUrl ?? "/contacto"}
            label={whatsappUrl ? "Escribir por WhatsApp" : "Ir a contacto"}
            external={Boolean(whatsappUrl)}
            variant="outline"
            className="size-12"
          />
        </div>
      </div>
    );
  }

  return (
    <>
      <JsonLd data={buildFaqPageJsonLd(faqs)} />
      <div className="border-t border-line">
        {faqs.map((faq) => (
          <details
            key={faq.id}
            className="group border-b border-line transition-colors open:border-l-2 open:border-l-gold open:bg-surface/40"
          >
            <summary className="flex cursor-pointer list-none items-start justify-between gap-6 px-4 py-6 sm:px-6">
              <span className="min-w-0">
                {faq.category ? (
                  <span className="mb-3 block text-[0.52rem] font-semibold tracking-[0.24em] text-gold uppercase">
                    {faq.category}
                  </span>
                ) : null}
                <span className="block font-display text-xl leading-tight font-light text-ivory transition-colors group-open:text-gold sm:text-2xl">
                  {faq.question}
                </span>
              </span>
              <span
                aria-hidden
                className="mt-1 shrink-0 text-2xl leading-none font-light text-gold transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
              >
                +
              </span>
            </summary>
            <div className="px-4 pb-6 sm:px-6">
              <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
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
    <section className="relative overflow-hidden border-b border-line">
      <Container className="grid gap-12 py-16 lg:grid-cols-12 lg:gap-10 lg:py-24">
        <div className="relative isolate lg:col-span-4">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-28 -left-40 -z-10 h-[30rem] w-[30rem] opacity-30"
          >
            <HeroTopography className="hero-topography-animate h-full w-full" />
          </div>

          <p className="eyebrow">FAQ</p>
          <h1 className="mt-8 max-w-xl font-display text-[clamp(2.8rem,6vw,5.5rem)] leading-[0.9] font-light tracking-[-0.04em] text-ivory">
            Preguntas frecuentes.
          </h1>
          <p className="mt-8 max-w-md text-base leading-relaxed text-muted">
            Respuestas sobre productos, pedidos, envíos y devoluciones. Si no encuentras
            lo que buscas, escríbenos por WhatsApp.
          </p>

          <div className="editorial-rule mt-10 max-w-md" aria-hidden />

          <div className="mt-8 max-w-md">
            <h2 className="font-display text-2xl font-light text-ivory">¿Otra duda?</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Nuestro equipo de asesoría olfativa atiende de forma directa y
              personalizada.
            </p>
            <WhatsAppLink
              href={whatsappUrl ?? "/contacto"}
              label={whatsappUrl ? "Escribir por WhatsApp" : "Ir a contacto"}
              external={Boolean(whatsappUrl)}
              variant="outline"
              className="mt-6 size-12"
            />
          </div>
        </div>

        <div className="lg:col-span-7 lg:col-start-6">
          <Suspense fallback={<FaqLoading />}>
            <FaqContent />
          </Suspense>
        </div>
      </Container>
    </section>
  );
}
