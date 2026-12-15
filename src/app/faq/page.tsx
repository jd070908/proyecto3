import type { Metadata } from "next";

import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "Preguntas frecuentes",
  description:
    "Preguntas frecuentes sobre productos, pedidos, pagos, envíos y devoluciones en SESGO PERFUM.",
  alternates: {
    canonical: "/faq",
  },
  robots: {
    index: false,
    follow: true,
  },
};

const topics = [
  "Originalidad y procedencia de los perfumes",
  "Diferencia entre árabe y diseñador",
  "Cómo elegir una familia olfativa",
  "Duración y proyección",
  "Cómo hacer un pedido",
  "Métodos de pago y conversión a bolívares",
  "Envíos nacionales y plazos",
  "Cambios y devoluciones",
];

export default function FaqPage() {
  return (
    <section className="border-b border-line">
      <Container className="py-20 lg:py-28">
        <p className="eyebrow">FAQ</p>
        <h1 className="mt-8 max-w-4xl font-display text-[clamp(3rem,8vw,7rem)] leading-[0.9] font-light tracking-[-0.04em] text-ivory">
          Preguntas frecuentes.
        </h1>
        <p className="mt-8 max-w-xl text-base leading-relaxed text-muted">
          Estamos redactando las respuestas definitivas sobre productos, pedidos, pagos,
          envíos y devoluciones. Mientras tanto, escribinos por WhatsApp.
        </p>

        <ul className="mt-12 grid gap-x-10 gap-y-4 border-t border-line pt-8 sm:grid-cols-2">
          {topics.map((topic) => (
            <li key={topic} className="flex items-baseline gap-3 text-sm text-muted">
              <span aria-hidden className="text-gold">
                —
              </span>
              {topic}
            </li>
          ))}
        </ul>

        <div className="mt-12">
          <ButtonLink href="/contacto" variant="outline">
            Ir a contacto
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
