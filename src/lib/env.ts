import { z } from "zod";

/**
 * Variables públicas. Se validan al arranque para fallar rápido si el entorno
 * está mal configurado. Nunca agregar secretos con prefijo NEXT_PUBLIC_.
 */
const publicEnvSchema = z.object({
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
});

const parsed = publicEnvSchema.safeParse({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_WHATSAPP_PHONE: process.env.NEXT_PUBLIC_WHATSAPP_PHONE,
});

if (!parsed.success) {
  throw new Error(
    `Entorno público inválido:\n${z.prettifyError(parsed.error)}\nRevisá .env.example.`,
  );
}

export const publicEnv = parsed.data;
