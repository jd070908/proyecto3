const brandLogos: Readonly<Record<string, string>> = {
  afnan: "/img/brands/afnan.webp",
  armaf: "/img/brands/armaf.webp",
  lattafa: "/img/brands/lattafa.webp",
};

/**
 * Logos oficiales normalizados a monocromo dorado con fondo transparente.
 * Fuentes y criterio de uso en `docs/00-discovery/activos-imagenes.md`.
 */
export function getBrandLogoUrl(slug: string): string | undefined {
  return brandLogos[slug];
}
