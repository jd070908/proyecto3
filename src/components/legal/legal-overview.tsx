import { HeroTopography } from "@/components/home/hero-topography";
import { Container } from "@/components/ui/container";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
import { legalDocuments } from "@/lib/legal";
import { siteConfig } from "@/lib/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const whatsappUrl = buildWhatsAppUrl(
  siteConfig.whatsappPhone,
  "Hola SESGO PERFUM, tengo una consulta sobre los términos y políticas.",
);

const documents = [
  { id: "privacidad", label: "Privacidad", document: legalDocuments.privacidad },
  { id: "cookies", label: "Cookies", document: legalDocuments.cookies },
  { id: "terminos", label: "Términos", document: legalDocuments.terminos },
  { id: "envios", label: "Envíos y devoluciones", document: legalDocuments.envios },
] as const;

const latestUpdate = documents.reduce(
  (latest, entry) =>
    entry.document.updatedAt > latest ? entry.document.updatedAt : latest,
  "",
);

export function LegalOverview() {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <Container className="py-16 lg:py-24">
        <div className="relative isolate max-w-4xl">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-28 -left-32 -z-10 h-[26rem] w-[26rem] opacity-25"
          >
            <HeroTopography className="hero-topography-animate h-full w-full" />
          </div>

          <p className="eyebrow">Legal</p>
          <h1 className="mt-8 max-w-4xl font-display text-[clamp(2.75rem,6.5vw,5.5rem)] leading-[0.92] font-light tracking-[-0.04em] text-ivory">
            Términos y políticas de servicio
          </h1>
          <p className="mt-8 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            En este documento reunimos las condiciones de uso del sitio, el tratamiento de
            datos, el uso de cookies y las políticas de envíos, cambios y devoluciones de
            SESGO PERFUM. Cada sección mantiene su fecha de vigencia.
          </p>
          <p className="mt-4 text-[0.58rem] font-semibold tracking-[0.18em] text-muted uppercase">
            Última actualización: {latestUpdate}
          </p>

          <div className="editorial-rule mt-8 max-w-md" aria-hidden />
        </div>

        <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-10">
          <aside className="lg:col-span-3">
            <nav
              aria-label="Contenido legal"
              className="border-t border-line pt-5 lg:sticky lg:top-28"
            >
              <p className="text-[0.58rem] font-semibold tracking-[0.28em] text-gold uppercase">
                Contenido
              </p>
              <ul className="mt-5 space-y-3 text-sm">
                {documents.map((entry) => (
                  <li key={entry.id}>
                    <a
                      href={`#${entry.id}`}
                      className="inline-flex text-muted underline-offset-4 transition-colors hover:text-gold hover:underline"
                    >
                      {entry.label}
                    </a>
                  </li>
                ))}
              </ul>

              <div className="mt-8 border border-line bg-surface/40 p-5">
                <p className="text-sm leading-relaxed text-muted">
                  ¿Tienes dudas sobre estos términos o políticas? Escríbenos y te
                  respondemos.
                </p>
                <div className="mt-5">
                  <WhatsAppLink
                    href={whatsappUrl ?? "/contacto"}
                    label={whatsappUrl ? "Escribir por WhatsApp" : "Ir a contacto"}
                    external={Boolean(whatsappUrl)}
                    variant="outline"
                    className="size-12"
                  />
                </div>
                {siteConfig.contactEmail ? (
                  <p className="mt-4 text-sm text-muted">
                    <a
                      href={`mailto:${siteConfig.contactEmail}`}
                      className="break-all text-gold underline underline-offset-4 transition-colors hover:text-gold-soft"
                    >
                      {siteConfig.contactEmail}
                    </a>
                  </p>
                ) : null}
              </div>
            </nav>
          </aside>

          <article className="lg:col-span-8 lg:col-start-5">
            {documents.map((entry, documentIndex) => (
              <section
                key={entry.id}
                id={entry.id}
                className="scroll-mt-28 border-t border-line py-10 first:border-t-0 first:pt-0 last:pb-0"
              >
                <p className="text-[0.56rem] font-semibold tracking-[0.26em] text-gold uppercase">
                  {String(documentIndex + 1).padStart(2, "0")}
                </p>
                <h2 className="mt-3 font-display text-3xl leading-tight font-light text-ivory sm:text-4xl">
                  {entry.document.title}
                </h2>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
                  {entry.document.intro}
                </p>
                <p className="mt-3 text-[0.56rem] font-semibold tracking-[0.18em] text-muted uppercase">
                  Última actualización: {entry.document.updatedAt}
                </p>

                <div className="mt-8 space-y-8">
                  {entry.document.sections.map((section) => (
                    <section key={section.title}>
                      <h3 className="font-display text-xl leading-tight font-light text-ivory sm:text-2xl">
                        {section.title}
                      </h3>
                      <div className="mt-3 max-w-2xl space-y-3 text-sm leading-relaxed text-muted sm:text-base">
                        {section.paragraphs.map((paragraph) => (
                          <p key={paragraph}>{paragraph}</p>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              </section>
            ))}
          </article>
        </div>
      </Container>
    </section>
  );
}
