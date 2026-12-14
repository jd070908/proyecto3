import { publicEnv } from "@/lib/env";

export const siteConfig = {
  name: "SESGO PERFUM",
  shortName: "SESGO",
  description:
    "Perfumería árabe y de diseñador en Venezuela. Descubrí fragancias, notas y tamaños, y concretá tu pedido por WhatsApp.",
  url: publicEnv.NEXT_PUBLIC_SITE_URL.replace(/\/$/, ""),
  locale: "es-VE",
  currency: "USD",
  copyrightYear: 2026,
  lastUpdated: "2026-12-13",
  whatsappPhone: publicEnv.NEXT_PUBLIC_WHATSAPP_PHONE,
  nav: [
    { label: "Catálogo", href: "/catalogo" },
    { label: "Árabes", href: "/catalogo?tipo=arabe" },
    { label: "Diseñador", href: "/catalogo?tipo=disenador" },
    { label: "FAQ", href: "/faq" },
    { label: "Contacto", href: "/contacto" },
  ],
  legal: [
    { label: "Privacidad", href: "/legal/privacidad" },
    { label: "Cookies", href: "/legal/cookies" },
    { label: "Términos", href: "/legal/terminos" },
    { label: "Envíos y devoluciones", href: "/legal/envios" },
  ],
} as const;
