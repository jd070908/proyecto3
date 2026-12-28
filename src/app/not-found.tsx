import type { Metadata } from "next";

import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "Página no encontrada",
  description: "La página que buscas no existe o fue movida.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <section className="border-b border-line">
      <Container className="flex min-h-[60svh] flex-col justify-center py-20">
        <p className="eyebrow">Error 404</p>
        <h1 className="mt-8 max-w-3xl font-display text-[clamp(3rem,8vw,7rem)] leading-[0.9] font-light tracking-[-0.04em] text-ivory">
          Esta página no está en el catálogo.
        </h1>
        <p className="mt-6 max-w-lg text-base leading-relaxed text-muted">
          Puede que el enlace haya cambiado o que el producto ya no esté disponible.
          Vuelve al inicio para seguir explorando.
        </p>
        <div className="mt-10">
          <ButtonLink href="/">Volver al inicio</ButtonLink>
        </div>
      </Container>
    </section>
  );
}
