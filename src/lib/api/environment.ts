import { resolveAppEnvironment, type AppEnvironment } from "./app-environment";
import { serverEnv } from "@/lib/env.server";

export {
  APP_ENVIRONMENTS,
  isProductionLikeEnvironment,
  resolveAppEnvironment,
  type AppEnvironment,
} from "./app-environment";

/**
 * Entorno lógico de ejecución para decidir comportamiento operativo (health,
 * límites y respaldo de infraestructura). No reemplaza a NODE_ENV ni decide
 * secretos: cada entorno tiene sus propias variables.
 */
export function getAppEnvironment(): AppEnvironment {
  return resolveAppEnvironment({
    appEnv: serverEnv.APP_ENV,
    vercelEnv: process.env.VERCEL_ENV,
    nodeEnv: process.env.NODE_ENV,
  });
}

export function getUpstashConfig(): { url: string; token: string } | null {
  const url = serverEnv.UPSTASH_REDIS_REST_URL;
  const token = serverEnv.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    return null;
  }

  return { url: url.replace(/\/$/, ""), token };
}
