import { Container } from "@/components/ui/container";
import type { LegalDocument } from "@/lib/legal";

type LegalPageProps = {
  document: LegalDocument;
};

export function LegalPage({ document }: LegalPageProps) {
  return (
    <section className="border-b border-line">
      <Container className="py-20 lg:py-28">
        <p className="eyebrow">Legal</p>
        <h1 className="mt-8 max-w-4xl font-display text-[clamp(2.8rem,6vw,5.5rem)] font-light leading-[0.95] tracking-[-0.04em] text-ivory">
          {document.title}
        </h1>
        <p className="mt-8 max-w-2xl text-base leading-relaxed text-muted">
          {document.intro}
        </p>

        <div className="mt-12 max-w-2xl border border-line bg-surface p-6 sm:p-8">
          <p className="text-[0.58rem] font-semibold uppercase tracking-[0.3em] text-gold">
            Documento en preparación
          </p>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Este texto se publicará antes del lanzamiento con los datos fiscales
            y legales del negocio, revisados según la normativa venezolana. Hasta
            entonces, esta página no debe considerarse el documento definitivo.
          </p>
        </div>

        <ul className="mt-10 max-w-2xl space-y-4">
          {document.sections.map((section) => (
            <li
              key={section}
              className="flex items-baseline gap-3 border-t border-line pt-4 text-sm text-muted"
            >
              <span aria-hidden className="text-gold">
                —
              </span>
              {section}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
