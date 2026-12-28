export const APP_ENVIRONMENTS = [
  "local",
  "test",
  "preview",
  "staging",
  "production",
] as const;

export type AppEnvironment = (typeof APP_ENVIRONMENTS)[number];

function mapVercelEnv(value: string | undefined): AppEnvironment | null {
  if (value === "production") return "production";
  if (value === "preview") return "preview";
  if (value === "development") return "local";
  return null;
}

export function resolveAppEnvironment(input: {
  appEnv?: AppEnvironment;
  vercelEnv?: string;
  nodeEnv?: string;
}): AppEnvironment {
  if (input.appEnv) {
    return input.appEnv;
  }

  const fromVercel = mapVercelEnv(input.vercelEnv);
  if (fromVercel) {
    return fromVercel;
  }

  if (input.nodeEnv === "test") return "test";
  if (input.nodeEnv === "production") return "production";
  return "local";
}

export function isProductionLikeEnvironment(environment: AppEnvironment): boolean {
  return environment === "production" || environment === "staging";
}

/**
 * El bypass de rate limit de autenticación solo se permite en el entorno
 * lógico `test` (Playwright/CI). Así, activar la bandera por accidente en
 * producción o staging no desactiva la protección.
 */
export function canDisableAuthRateLimit(input: {
  appEnv?: AppEnvironment;
  vercelEnv?: string;
  nodeEnv?: string;
  e2eFlag?: string;
}): boolean {
  return (
    input.e2eFlag === "1" &&
    resolveAppEnvironment({
      appEnv: input.appEnv,
      vercelEnv: input.vercelEnv,
      nodeEnv: input.nodeEnv,
    }) === "test"
  );
}
