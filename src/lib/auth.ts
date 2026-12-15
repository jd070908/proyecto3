import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

import { db } from "../db/client";
import * as schema from "../db/schema";

/**
 * Configuración de Better Auth.
 *
 * - Email + contraseña; el registro público está deshabilitado: los usuarios
 *   admin se crean por seed o por invitación del owner.
 * - `role` e `isActive` son campos adicionales del usuario y no se aceptan
 *   desde el cliente (`input: false`).
 */
export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [
    process.env.BETTER_AUTH_URL,
    process.env.NEXT_PUBLIC_SITE_URL,
    "http://localhost:3000",
    "http://127.0.0.1:3000",
  ].filter((origin): origin is string => Boolean(origin)),
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    minPasswordLength: 10,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "admin",
        input: false,
      },
      isActive: {
        type: "boolean",
        required: false,
        defaultValue: true,
        input: false,
      },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  // En Playwright (varios workers) se desactiva el límite por defecto de 3
  // intentos de login cada 10 s para no hacer fallar la suite. En producción
  // se mantiene el límite de Better Auth.
  rateLimit:
    process.env.AUTH_E2E_DISABLE_RATE_LIMIT === "1" ? { enabled: false } : undefined,
});

export type Session = typeof auth.$Infer.Session;
