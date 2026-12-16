import { HeroTopography } from "@/components/home/hero-topography";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import type { LegalDocument } from "@/lib/legal";
import { siteConfig } from "@/lib/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

type LegalPageProps = {
  document: LegalDocument;
};

const whatsappUrl = buildWhatsAppUrl(
  siteConfig.whatsappPhone,
  "Hola SESGO PERFUM, tengo una consulta.",
);

export function LegalPage({ document }: LegalPageProps) {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <Container className="grid gap-12 py-16 lg:grid-cols-12 lg:gap-10 lg:py-24">
        <div className="relative isolate lg:col-span-4">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 -left-32 -z-10 h-[24rem] w-[24rem] opacity-25"
          >
            <HeroTopography className="hero-topography-animate h-full w-full" />
          </div>

          <p className="eyebrow">Legal</p>
          <h1 className="mt-8 max-w-md font-display text-[clamp(2.5rem,5vw,4.5rem)] leading-[0.95] font-light tracking-[-0.04em] text-ivory">
            {document.title}
          </h1>
          <p className="mt-8 max-w-md text-base leading-relaxed text-muted">
            {document.intro}
          </p>
          <p className="mt-4 text-[0.58rem] font-semibold tracking-[0.18em] text-muted uppercase">
            Última actualización: {document.updatedAt}
          </p>

          <div className="editorial-rule mt-8 max-w-md" aria-hidden />

          <div className="mt-8 max-w-md border border-line bg-surface/40 p-5 sm:p-6">
            <p className="text-sm leading-relaxed text-muted">
              ¿Tienes dudas sobre este documento? Escríbenos y te respondemos.
            </p>
            <div className="mt-5">
              <ButtonLink
                href={whatsappUrl ?? "/contacto"}
                external={Boolean(whatsappUrl)}
                variant="outline"
                className="px-5 py-3"
              >
                {whatsappUrl ? "Escribir por WhatsApp" : "Ir a contacto"}
              </ButtonLink>
            </div>
          </div>
        </div>

        <article className="lg:col-span-7 lg:col-start-6">
          {document.sections.map((section, index) => (
            <section key={section.title} className="border-t border-line py-8 last:pb-0">
              <p className="text-[0.56rem] font-semibold tracking-[0.26em] text-gold uppercase">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h2 className="mt-3 font-display text-2xl leading-tight font-light text-ivory sm:text-3xl">
                {section.title}
              </h2>
              <div className="mt-4 max-w-2xl space-y-3 text-sm leading-relaxed text-muted sm:text-base">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </article>
      </Container>
    </section>
  );
}
