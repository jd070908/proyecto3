import "server-only";

import { z } from "zod";

import { resolveAuthBaseUrl } from "./env-url";

/**
 * Variables exclusivas del servidor. Nunca importar este módulo desde un
 * Client Component: contiene secretos y debe fallar si falta configuración.
 */
const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const serverEnvSchema = z
  .object({
    DATABASE_URL: z.string().min(1, "DATABASE_URL es obligatoria"),
    BETTER_AUTH_SECRET: z
      .string()
      .min(32, "BETTER_AUTH_SECRET debe tener al menos 32 caracteres"),
    BETTER_AUTH_URL: z.url().default("http://localhost:3000"),
    APP_ENV: z.preprocess(
      emptyToUndefined,
      z.enum(["local", "test", "preview", "staging", "production"]).optional(),
    ),
    UPSTASH_REDIS_REST_URL: z.preprocess(emptyToUndefined, z.url().optional()),
    UPSTASH_REDIS_REST_TOKEN: z.preprocess(emptyToUndefined, z.string().optional()),
  })
  .superRefine((data, ctx) => {
    const isProductionDeployment =
      data.APP_ENV === "production" ||
      data.APP_ENV === "staging" ||
      process.env.VERCEL_ENV === "production" ||
      process.env.VERCEL_ENV === "staging";

    if (!isProductionDeployment) return;

    const authUrl = new URL(data.BETTER_AUTH_URL);
    if (authUrl.protocol !== "https:") {
      ctx.addIssue({
        code: "custom",
        path: ["BETTER_AUTH_URL"],
        message: "BETTER_AUTH_URL debe usar https:// en producción o staging.",
      });
    }
    if (authUrl.hostname === "localhost" || authUrl.hostname === "127.0.0.1") {
      ctx.addIssue({
        code: "custom",
        path: ["BETTER_AUTH_URL"],
        message: "BETTER_AUTH_URL no puede apuntar a localhost en producción o staging.",
      });
    }
  });

const parsed = serverEnvSchema.safeParse({
  ...process.env,
  BETTER_AUTH_URL: resolveAuthBaseUrl(process.env),
});

if (!parsed.success) {
  throw new Error(
    `Entorno del servidor inválido:\n${z.prettifyError(parsed.error)}\nRevisa .env.example.`,
  );
}

export const serverEnv = parsed.data;
