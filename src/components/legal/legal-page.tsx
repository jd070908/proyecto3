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
    <section className="border-b border-line">
      <Container className="py-20 lg:py-28">
        <p className="eyebrow">Legal</p>
        <h1 className="mt-8 max-w-4xl font-display text-[clamp(2.8rem,6vw,5.5rem)] leading-[0.95] font-light tracking-[-0.04em] text-ivory">
          {document.title}
        </h1>
        <p className="mt-8 max-w-2xl text-base leading-relaxed text-muted">
          {document.intro}
        </p>
        <p className="mt-4 text-xs text-muted">
          Última actualización: {document.updatedAt}
        </p>

        <article className="mt-12 max-w-2xl">
          {document.sections.map((section) => (
            <section
              key={section.title}
              className="border-t border-line py-8 first:border-t-0 first:pt-0"
            >
              <h2 className="font-display text-2xl leading-tight font-light text-ivory">
                {section.title}
              </h2>
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-muted sm:text-base">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </article>

        <div className="mt-6 max-w-2xl border-t border-line pt-8">
          <p className="text-sm leading-relaxed text-muted">
            ¿Tienes dudas sobre este documento? Escríbenos y te respondemos.
          </p>
          <div className="mt-5">
            <ButtonLink
              href={whatsappUrl ?? "/contacto"}
              external={Boolean(whatsappUrl)}
              variant="outline"
            >
              {whatsappUrl ? "Escribir por WhatsApp" : "Ir a contacto"}
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
