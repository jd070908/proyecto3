import { publicEnv } from "@/lib/env";
import { legalNav, siteNav } from "@/lib/navigation";

export const siteConfig = {
  name: "SESGO PERFUM",
  shortName: "SESGO",
  description:
    "Perfumería árabe y de diseñador en Venezuela. Descubre fragancias, notas y tamaños y concreta tu pedido por WhatsApp.",
  url: publicEnv.NEXT_PUBLIC_SITE_URL.replace(/\/$/, ""),
  locale: "es-VE",
  currency: "USD",
  copyrightYear: 2026,
  lastUpdated: "2026-12-13",
  whatsappPhone: publicEnv.NEXT_PUBLIC_WHATSAPP_PHONE,
  contactEmail: publicEnv.NEXT_PUBLIC_CONTACT_EMAIL ?? null,
  nav: siteNav,
  legal: legalNav,
} as const;
