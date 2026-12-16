import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { CartButton } from "@/components/cart/cart-button";
import { CategorySidebarTrigger } from "@/components/catalog/category-sidebar-trigger";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/lib/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

import { HeaderSearch } from "./header-search";
import { WishlistButton } from "@/components/wishlist/wishlist-button";

const whatsappUrl = buildWhatsAppUrl(
  siteConfig.whatsappPhone,
  "Hola SESGO PERFUM, quiero asesoría para elegir un perfume.",
);

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-ink">
      <div className="border-b border-line/60">
        <Container className="flex h-8 items-center justify-between gap-4 text-[0.52rem] font-medium tracking-[0.24em] text-muted uppercase">
          <p>Venezuela · Envíos a todo el país</p>
          <p className="hidden sm:block">Atención personal por WhatsApp</p>
        </Container>
      </div>

      <Container className="relative flex h-20 items-center justify-between gap-2 px-4 sm:gap-4 sm:px-8 lg:px-12">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <CategorySidebarTrigger />
          <nav aria-label="Navegación principal" className="hidden lg:block">
            <ul className="flex items-center gap-4">
              {siteConfig.nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-[0.54rem] font-medium tracking-[0.2em] text-muted uppercase transition-colors hover:text-gold"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <Logo size="md" className="text-[1.5rem] sm:text-[1.9rem]" />
        </div>

        <div className="flex items-center justify-end gap-1 sm:gap-2">
          <HeaderSearch />
          <WishlistButton />
          <CartButton />

          <ButtonLink
            href={whatsappUrl ?? "/contacto"}
            external={Boolean(whatsappUrl)}
            variant="outline"
            className="hidden px-5 py-2.5 lg:inline-flex"
          >
            WhatsApp
          </ButtonLink>
        </div>
      </Container>
    </header>
  );
}
