import type { Metadata } from "next";

import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/lib/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const whatsappUrl = buildWhatsAppUrl(
  siteConfig.whatsappPhone,
  "Hola SESGO PERFUM, quiero consultar por el catálogo.",
);

export const metadata: Metadata = {
  title: "Catálogo",
  description:
    "Catálogo de perfumes árabes y de diseñador de SESGO PERFUM. Estamos cargando la selección.",
  robots: {
    index: false,
    follow: true,
  },
};

const blocks = [
  {
    title: "Árabes",
    description: "Oud, ámbar y especias. Intensidad y permanencia.",
  },
  {
    title: "Diseñador",
    description: "Clásicos y lanzamientos de casas reconocidas.",
  },
  {
    title: "Familias olfativas",
    description: "Amaderadas, orientales, florales y frescas.",
  },
];

export default function CatalogPage() {
  return (
    <>
      <section className="border-b border-line">
        <Container className="py-20 lg:py-28">
          <p className="eyebrow">Catálogo</p>
          <h1 className="mt-8 max-w-4xl font-display text-[clamp(3rem,8vw,7rem)] leading-[0.9] font-light tracking-[-0.04em] text-ivory">
            La selección está tomando forma.
          </h1>
          <p className="mt-8 max-w-xl text-base leading-relaxed text-muted">
            Estamos cargando marcas, familias olfativas, tamaños y precios. Muy pronto vas
            a poder filtrar y armar tu pedido desde acá.
          </p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/">Volver al inicio</ButtonLink>
            <ButtonLink
              href={whatsappUrl ?? "/contacto"}
              external={Boolean(whatsappUrl)}
              variant="outline"
            >
              Consultar disponibilidad
            </ButtonLink>
          </div>
        </Container>
      </section>

      <section aria-label="Categorías del catálogo" className="border-b border-line">
        <Container className="grid gap-px bg-line md:grid-cols-3">
          {blocks.map((block, index) => (
            <div key={block.title} className="bg-ink p-8 lg:p-10">
              <span className="text-[0.55rem] tracking-[0.3em] text-gold uppercase">
                0{index + 1}
              </span>
              <h2 className="mt-8 font-display text-3xl font-light text-ivory">
                {block.title}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                {block.description}
              </p>
            </div>
          ))}
        </Container>
      </section>
    </>
  );
}
