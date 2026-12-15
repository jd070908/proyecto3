import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { CartButton } from "@/components/cart/cart-button";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/lib/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const whatsappUrl = buildWhatsAppUrl(
  siteConfig.whatsappPhone,
  "Hola SESGO PERFUM, quiero asesoría para elegir un perfume.",
);

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-ink">
      <div className="border-b border-line/60">
        <Container className="flex h-8 items-center justify-between gap-4 text-[0.55rem] font-medium tracking-[0.26em] text-muted uppercase">
          <p>Venezuela · Envíos nacionales</p>
          <p className="hidden sm:block">Atención personal por WhatsApp</p>
        </Container>
      </div>

      <Container className="grid h-20 grid-cols-[1fr_auto_1fr] items-center gap-4">
        <div className="justify-self-start">
          <Logo size="sm" />
        </div>

        <nav aria-label="Navegación principal" className="hidden md:block">
          <ul className="flex items-center gap-6 lg:gap-8">
            {siteConfig.nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-[0.6rem] font-medium tracking-[0.24em] text-muted uppercase transition-colors hover:text-gold"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center justify-end gap-2 sm:gap-3">
          <CartButton />

          <ButtonLink
            href={whatsappUrl ?? "/contacto"}
            external={Boolean(whatsappUrl)}
            variant="outline"
            className="hidden py-2.5 lg:inline-flex"
          >
            WhatsApp
          </ButtonLink>

          <details className="group relative md:hidden">
            <summary
              aria-label="Abrir menú"
              className="flex size-10 cursor-pointer list-none items-center justify-center border border-line text-gold transition-colors hover:border-gold"
            >
              <span className="sr-only">Menú</span>
              <svg aria-hidden viewBox="0 0 24 24" fill="none" className="size-5">
                <path
                  d="M4 7h16M4 12h16M4 17h16"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </svg>
            </summary>

            <nav
              aria-label="Navegación móvil"
              className="absolute top-[calc(100%+0.75rem)] right-0 w-64 border border-line bg-ink p-6 shadow-2xl"
            >
              <ul className="space-y-5">
                {siteConfig.nav.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-[0.68rem] tracking-[0.24em] text-muted uppercase transition-colors hover:text-gold"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>

              <ButtonLink
                href={whatsappUrl ?? "/contacto"}
                external={Boolean(whatsappUrl)}
                variant="outline"
                className="mt-8 w-full"
              >
                WhatsApp
              </ButtonLink>
            </nav>
          </details>
        </div>
      </Container>
    </header>
  );
}
