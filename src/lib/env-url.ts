type EnvSource = Record<string, string | undefined>;

function withHttps(value: string): string {
  const trimmed = value.trim().replace(/\/+$/, "");
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

/**
 * Resuelve la URL pública del sitio. `NEXT_PUBLIC_SITE_URL` explícita siempre
 * gana; en Vercel se usa el dominio del proyecto/deployment como fallback para
 * evitar builds rotos cuando falta la variable. El esquema Zod sigue validando
 * que en producción sea https y no localhost.
 */
export function resolvePublicSiteUrl(env: EnvSource = process.env): string | undefined {
  const explicit = env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit;

  const vercelHost =
    env.VERCEL_ENV === "preview"
      ? (env.VERCEL_URL ?? env.VERCEL_PROJECT_PRODUCTION_URL)
      : (env.VERCEL_PROJECT_PRODUCTION_URL ?? env.VERCEL_URL);
  if (!vercelHost?.trim()) return undefined;

  return withHttps(vercelHost);
}

/**
 * Resuelve la URL base de Better Auth. Si `BETTER_AUTH_URL` no está definida en
 * Vercel, reutiliza la URL pública del sitio (también https validada por Zod).
 */
export function resolveAuthBaseUrl(
  env: EnvSource = process.env,
  siteUrl?: string,
): string | undefined {
  const explicit = env.BETTER_AUTH_URL?.trim();
  if (explicit) return explicit;
  return siteUrl ?? resolvePublicSiteUrl(env);
}
