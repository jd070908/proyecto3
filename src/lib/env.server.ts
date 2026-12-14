import { z } from "zod";

/**
 * Variables exclusivas del servidor. Nunca importar este módulo desde un
 * Client Component: contiene secretos y debe fallar si falta configuración.
 */
const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const serverEnvSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL es obligatoria"),
  BETTER_AUTH_SECRET: z
    .string()
    .min(32, "BETTER_AUTH_SECRET debe tener al menos 32 caracteres"),
  BETTER_AUTH_URL: z.url().default("http://localhost:3000"),
  SEED_ADMIN_EMAIL: z.preprocess(emptyToUndefined, z.email().optional()),
  SEED_ADMIN_PASSWORD: z.preprocess(emptyToUndefined, z.string().min(10).optional()),
});

const parsed = serverEnvSchema.safeParse(process.env);

if (!parsed.success) {
  throw new Error(
    `Entorno del servidor inválido:\n${z.prettifyError(parsed.error)}\nRevisá .env.example.`,
  );
}

export const serverEnv = parsed.data;
