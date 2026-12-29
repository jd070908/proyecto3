import { z } from "zod";

import { resolvePublicSiteUrl } from "./env-url";

/**
 * Variables públicas. Se validan al arranque para fallar rápido si el entorno
 * está mal configurado. Nunca agregar secretos con prefijo NEXT_PUBLIC_.
 */
const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const publicEnvSchema = z
  .object({
    NEXT_PUBLIC_SITE_URL: z
      .url("NEXT_PUBLIC_SITE_URL debe ser una URL válida")
      .default("http://localhost:3000"),
    NEXT_PUBLIC_WHATSAPP_PHONE: z
      .string()
      .trim()
      .refine(
        (value) => value === "" || /^\d{10,15}$/.test(value),
        "NEXT_PUBLIC_WHATSAPP_PHONE debe tener entre 10 y 15 dígitos, sin + ni espacios",
      )
      .default(""),
    NEXT_PUBLIC_CONTACT_EMAIL: z.preprocess(
      emptyToUndefined,
      z.email("NEXT_PUBLIC_CONTACT_EMAIL debe ser un correo válido").optional(),
    ),
    NEXT_PUBLIC_UMAMI_WEBSITE_ID: z.preprocess(emptyToUndefined, z.string().optional()),
    NEXT_PUBLIC_UMAMI_SRC: z.preprocess(emptyToUndefined, z.url().optional()),
  })
  .superRefine((data, ctx) => {
    const isProductionDeployment =
      process.env.APP_ENV === "production" ||
      process.env.APP_ENV === "staging" ||
      process.env.VERCEL_ENV === "production" ||
      process.env.VERCEL_ENV === "staging";

    if (!isProductionDeployment) return;

    const siteUrl = new URL(data.NEXT_PUBLIC_SITE_URL);
    if (siteUrl.protocol !== "https:") {
      ctx.addIssue({
        code: "custom",
        path: ["NEXT_PUBLIC_SITE_URL"],
        message: "NEXT_PUBLIC_SITE_URL debe usar https:// en producción o staging.",
      });
    }
    if (siteUrl.hostname === "localhost" || siteUrl.hostname === "127.0.0.1") {
      ctx.addIssue({
        code: "custom",
        path: ["NEXT_PUBLIC_SITE_URL"],
        message:
          "NEXT_PUBLIC_SITE_URL no puede apuntar a localhost en producción o staging.",
      });
    }
    if (
      data.NEXT_PUBLIC_UMAMI_SRC &&
      !data.NEXT_PUBLIC_UMAMI_SRC.startsWith("https://")
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["NEXT_PUBLIC_UMAMI_SRC"],
        message: "NEXT_PUBLIC_UMAMI_SRC debe usar https:// en producción o staging.",
      });
    }
  });

const parsed = publicEnvSchema.safeParse({
  NEXT_PUBLIC_SITE_URL: resolvePublicSiteUrl(process.env),
  NEXT_PUBLIC_WHATSAPP_PHONE: process.env.NEXT_PUBLIC_WHATSAPP_PHONE,
  NEXT_PUBLIC_CONTACT_EMAIL: process.env.NEXT_PUBLIC_CONTACT_EMAIL,
  NEXT_PUBLIC_UMAMI_WEBSITE_ID: process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID,
  NEXT_PUBLIC_UMAMI_SRC: process.env.NEXT_PUBLIC_UMAMI_SRC,
});

if (!parsed.success) {
  throw new Error(
    `Entorno público inválido:\n${z.prettifyError(parsed.error)}\nRevisa .env.example.`,
  );
}

export const publicEnv = parsed.data;
