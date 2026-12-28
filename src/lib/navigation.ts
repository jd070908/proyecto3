export const siteNav = [
  { label: "Catálogo", href: "/catalogo" },
  { label: "Árabes", href: "/catalogo?tipo=arabe" },
  { label: "Diseñador", href: "/catalogo?tipo=disenador" },
  { label: "FAQ", href: "/faq" },
  { label: "Contacto", href: "/contacto" },
] as const;

export const legalNav = [
  { label: "Términos y políticas", href: "/legal" },
  { label: "Privacidad", href: "/legal/privacidad" },
  { label: "Cookies", href: "/legal/cookies" },
  { label: "Términos", href: "/legal/terminos" },
  { label: "Envíos y devoluciones", href: "/legal/envios" },
] as const;
