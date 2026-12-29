import type { Metadata } from "next";

import { HeroTopography } from "@/components/home/hero-topography";
import { Container } from "@/components/ui/container";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
import { PAYMENT_METHODS_TEXT } from "@/lib/payments";
import { siteConfig } from "@/lib/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const whatsappUrl = buildWhatsAppUrl(
  siteConfig.whatsappPhone,
  "Hola SESGO PERFUM, quiero hacer una consulta.",
);

export const metadata: Metadata = {
  title: "Contacto",
  description:
    "Contacta a SESGO PERFUM por WhatsApp para asesoría, disponibilidad y pedidos.",
  alternates: {
    canonical: "/contacto",
  },
  robots: {
    index: false,
    follow: true,
  },
};

const contactBlocks = [
  {
    title: "Cobertura",
    text: "Venezuela · Envíos nacionales. El costo y el plazo se confirman según el destino.",
  },
  {
    title: "Horario",
    text: "El horario de atención se confirmará próximamente. Mientras tanto, escríbenos por WhatsApp y te respondemos lo antes posible.",
  },
  {
    title: "Pagos",
    text: `${PAYMENT_METHODS_TEXT}. Los datos para pagar y la tasa aplicable, si corresponde, se confirman por WhatsApp al momento del pedido.`,
  },
];

export default function ContactPage() {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-[-10rem] hidden h-[40rem] w-[38rem] -translate-y-1/2 opacity-25 lg:block"
      >
        <HeroTopography className="hero-topography-animate h-full w-full" />
      </div>

      <Container className="relative grid gap-12 py-16 lg:grid-cols-12 lg:gap-10 lg:py-24">
        <div className="lg:col-span-7">
          <p className="eyebrow">Contacto</p>
          <h1 className="mt-8 max-w-3xl font-display text-[clamp(3rem,8vw,7rem)] leading-[0.9] font-light tracking-[-0.04em] text-ivory">
            Hablemos de aroma.
          </h1>
          <p className="mt-8 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Cuéntanos qué buscas, para qué ocasión y cuánto quieres invertir. La atención
            es personal y directa por WhatsApp.
          </p>

          <div className="mt-10">
            <WhatsAppLink
              href={whatsappUrl ?? "/faq"}
              label={whatsappUrl ? "Escribir por WhatsApp" : "Ver preguntas frecuentes"}
              external={Boolean(whatsappUrl)}
              variant="primary"
              className="size-12"
            />
          </div>

          {siteConfig.contactEmail ? (
            <p className="mt-6 text-sm leading-relaxed text-muted">
              También puedes escribirnos a{" "}
              <a
                href={`mailto:${siteConfig.contactEmail}`}
                className="break-all text-gold underline underline-offset-4 transition-colors hover:text-gold-soft"
              >
                {siteConfig.contactEmail}
              </a>
            </p>
          ) : null}

          <div className="editorial-rule mt-10 max-w-sm" aria-hidden />
          <p className="mt-5 text-[0.58rem] font-semibold tracking-[0.2em] text-muted uppercase">
            Respuesta personal por WhatsApp o correo · Venezuela · Precios en USD
          </p>
        </div>

        <div className="lg:col-span-4 lg:col-start-9 lg:border-l lg:border-line lg:pl-8">
          {contactBlocks.map((block, index) => (
            <div
              key={block.title}
              className={
                index === 0
                  ? "border-t border-line pt-6"
                  : "mt-8 border-t border-line pt-6"
              }
            >
              <h2 className="text-[0.58rem] font-semibold tracking-[0.3em] text-gold uppercase">
                {block.title}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted">{block.text}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
