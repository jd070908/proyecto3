import "server-only";

import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

import { canDisableAuthRateLimit } from "./api/app-environment";
import { db } from "../db/client";
import { serverEnv } from "./env.server";
import { publicEnv } from "./env";
import * as schema from "../db/schema";

function toOrigin(value: string): string | null {
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
}

const authBaseUrl = serverEnv.BETTER_AUTH_URL;
const useSecureCookies = authBaseUrl.startsWith("https://");
const localDevOrigins =
  process.env.NODE_ENV === "production"
    ? []
    : ["http://localhost:3000", "http://127.0.0.1:3000"];
const trustedOrigins = Array.from(
  new Set(
    [
      toOrigin(serverEnv.BETTER_AUTH_URL),
      toOrigin(publicEnv.NEXT_PUBLIC_SITE_URL),
      ...localDevOrigins,
    ].filter((origin): origin is string => Boolean(origin)),
  ),
);
const authRateLimitDisabled = canDisableAuthRateLimit({
  appEnv: serverEnv.APP_ENV,
  vercelEnv: process.env.VERCEL_ENV,
  nodeEnv: process.env.NODE_ENV,
  e2eFlag: process.env.AUTH_E2E_DISABLE_RATE_LIMIT,
});

/**
 * Configuración de Better Auth.
 *
 * - Email + contraseña; el registro público está deshabilitado: los usuarios
 *   admin se crean por seed o por invitación del owner.
 * - `role` e `isActive` son campos adicionales del usuario y no se aceptan
 *   desde el cliente (`input: false`).
 * - Cookies de sesión HttpOnly, SameSite=Lax y Secure cuando el `baseURL` usa
 *   HTTPS; en producción el entorno exige HTTPS.
 * - Rate limit activo por defecto; el bypass E2E solo aplica en `APP_ENV=test`.
 */
export const auth = betterAuth({
  baseURL: authBaseUrl,
  secret: serverEnv.BETTER_AUTH_SECRET,
  trustedOrigins,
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
  advanced: {
    useSecureCookies,
    cookiePrefix: "sesgo-perfum",
    defaultCookieAttributes: {
      httpOnly: true,
      secure: useSecureCookies,
      sameSite: "lax",
      path: "/",
    },
    ipAddress: {
      ipAddressHeaders: ["x-vercel-forwarded-for", "x-real-ip", "x-forwarded-for"],
    },
  },
  rateLimit: authRateLimitDisabled
    ? { enabled: false }
    : {
        enabled: true,
        window: 60,
        max: 100,
        storage: "memory",
        customRules: {
          "/sign-in/email": { window: 60, max: 5 },
          "/sign-up/email": { window: 60, max: 3 },
          "/change-password": { window: 60, max: 3 },
          "/change-email": { window: 60, max: 3 },
        },
      },
});

export type Session = typeof auth.$Infer.Session;
