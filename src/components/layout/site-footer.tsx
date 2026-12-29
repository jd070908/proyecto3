import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { Container } from "@/components/ui/container";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
import { siteConfig } from "@/lib/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const whatsappUrl = buildWhatsAppUrl(
  siteConfig.whatsappPhone,
  "Hola SESGO PERFUM, quiero hacer una consulta.",
);

export function SiteFooter() {
  const year = siteConfig.copyrightYear;

  return (
    <footer className="border-t border-line bg-ink">
      <Container className="py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Logo size="lg" />
            <p className="mt-8 max-w-sm text-sm leading-relaxed text-muted">
              Perfumería árabe y de diseñador. Una selección curada, información clara y
              atención personal para elegir tu próxima fragancia.
            </p>
            <p className="mt-6 text-[0.58rem] tracking-[0.28em] text-gold uppercase">
              Venezuela · Precios en USD
            </p>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-[0.58rem] font-semibold tracking-[0.3em] text-gold uppercase">
              Explorar
            </h2>
            <ul className="mt-6 space-y-3">
              {siteConfig.nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-muted transition-colors hover:text-ivory"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4">
            <h2 className="text-[0.58rem] font-semibold tracking-[0.3em] text-gold uppercase">
              Contacto
            </h2>
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-muted">
              Escríbenos y te ayudamos a encontrar una fragancia según tu estilo, la
              ocasión y las notas que disfrutas.
            </p>
            <WhatsAppLink
              href={whatsappUrl ?? "/contacto"}
              label={whatsappUrl ? "Escribir por WhatsApp" : "Ir a contacto"}
              external={Boolean(whatsappUrl)}
              variant="outline"
              className="mt-6 size-12"
            />
            {siteConfig.contactEmail ? (
              <p className="mt-4 text-sm text-muted">
                <a
                  href={`mailto:${siteConfig.contactEmail}`}
                  className="break-all underline underline-offset-4 transition-colors hover:text-gold"
                >
                  {siteConfig.contactEmail}
                </a>
              </p>
            ) : null}
          </div>
        </div>

        <div className="editorial-rule mt-16" aria-hidden />

        <div className="mt-6 flex flex-col gap-5 text-[0.55rem] tracking-[0.22em] text-muted uppercase md:flex-row md:items-center md:justify-between">
          <p>© {year} SESGO PERFUM. Todos los derechos reservados.</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {siteConfig.legal.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="transition-colors hover:text-gold">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-6 max-w-2xl text-[0.62rem] leading-relaxed text-muted/80">
          Precios en dólares estadounidenses (USD). Disponibilidad y métodos de pago
          sujetos a confirmación por WhatsApp.
        </p>
      </Container>
    </footer>
  );
}
