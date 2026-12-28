type EnvSource = Record<string, string | undefined>;

function withHttps(value: string): string {
  const trimmed = value.trim().replace(/\/+$/, "");
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function isLocalhostUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      (url.protocol === "http:" || url.protocol === "https:") &&
      (url.hostname === "localhost" ||
        url.hostname === "127.0.0.1" ||
        url.hostname === "[::1]")
    );
  } catch {
    return false;
  }
}

function resolveVercelSiteUrl(env: EnvSource): string | undefined {
  const vercelHost =
    env.VERCEL_ENV === "preview"
      ? (env.VERCEL_URL ?? env.VERCEL_PROJECT_PRODUCTION_URL)
      : (env.VERCEL_PROJECT_PRODUCTION_URL ?? env.VERCEL_URL);
  if (!vercelHost?.trim()) return undefined;
  return withHttps(vercelHost);
}

/**
 * Resuelve la URL pública del sitio. `NEXT_PUBLIC_SITE_URL` explícita gana,
 * salvo que sea una URL localhost copiada por error a Vercel: en ese caso usa
 * el dominio del proyecto/deployment. El esquema Zod sigue validando que en
 * producción sea https y no localhost cuando no hay dominio de Vercel.
 */
export function resolvePublicSiteUrl(env: EnvSource = process.env): string | undefined {
  const explicit = env.NEXT_PUBLIC_SITE_URL?.trim();
  const vercelSiteUrl = resolveVercelSiteUrl(env);

  if (explicit && !(vercelSiteUrl && isLocalhostUrl(explicit))) {
    return explicit;
  }

  return vercelSiteUrl ?? explicit;
}

/**
 * Resuelve la URL base de Better Auth. Si falta o es localhost en Vercel,
 * reutiliza la URL pública del sitio (también https validada por Zod).
 */
export function resolveAuthBaseUrl(
  env: EnvSource = process.env,
  siteUrl?: string,
): string | undefined {
  const explicit = env.BETTER_AUTH_URL?.trim();
  const publicSiteUrl = siteUrl ?? resolvePublicSiteUrl(env);

  if (
    explicit &&
    !(publicSiteUrl && isLocalhostUrl(explicit) && !isLocalhostUrl(publicSiteUrl))
  ) {
    return explicit;
  }

  return publicSiteUrl ?? explicit;
}
