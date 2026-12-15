import type { Metadata } from "next";

import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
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

export default function ContactPage() {
  return (
    <section className="border-b border-line">
      <Container className="grid gap-12 py-20 lg:grid-cols-12 lg:py-28">
        <div className="lg:col-span-7">
          <p className="eyebrow">Contacto</p>
          <h1 className="mt-8 max-w-3xl font-display text-[clamp(3rem,8vw,7rem)] leading-[0.9] font-light tracking-[-0.04em] text-ivory">
            Hablemos de aroma.
          </h1>
          <p className="mt-8 max-w-xl text-base leading-relaxed text-muted">
            Cuéntanos qué buscas, para qué ocasión y cuánto quieres invertir. La atención
            es personal y directa por WhatsApp.
          </p>

          <div className="mt-10">
            <ButtonLink href={whatsappUrl ?? "/faq"} external={Boolean(whatsappUrl)}>
              {whatsappUrl ? "Escribir por WhatsApp" : "Ver preguntas frecuentes"}
            </ButtonLink>
          </div>
        </div>

        <div className="lg:col-span-4 lg:col-start-9">
          <div className="border-t border-line pt-6">
            <p className="text-[0.58rem] font-semibold tracking-[0.3em] text-gold uppercase">
              Cobertura
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Venezuela · Envíos nacionales. El costo y el plazo se confirman según el
              destino.
            </p>
          </div>

          <div className="mt-8 border-t border-line pt-6">
            <p className="text-[0.58rem] font-semibold tracking-[0.3em] text-gold uppercase">
              Horario
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              El horario de atención se confirmará próximamente. Mientras tanto,
              escríbenos por WhatsApp y te respondemos lo antes posible.
            </p>
          </div>

          <div className="mt-8 border-t border-line pt-6">
            <p className="text-[0.58rem] font-semibold tracking-[0.3em] text-gold uppercase">
              Pagos
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              {PAYMENT_METHODS_TEXT}. Los datos para pagar y la tasa aplicable, si
              corresponde, se confirman por WhatsApp al momento del pedido.
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
