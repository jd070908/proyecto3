import { z } from "zod";

import { CART_MAX_ITEMS, CART_MAX_QUANTITY } from "@/lib/cart/storage";

export const MAX_INTENT_ITEM_COUNT = CART_MAX_ITEMS * CART_MAX_QUANTITY;
export const MAX_INTENT_TOTAL_CENTS = 1_000_000_000_000;

export const whatsappClickIntentSchema = z.object({
  itemCount: z
    .number({ error: "La cantidad de ítems es obligatoria." })
    .int("La cantidad de ítems debe ser un número entero.")
    .min(1, "La cantidad de ítems mínima es 1.")
    .max(MAX_INTENT_ITEM_COUNT, "La cantidad de ítems no es válida."),
  totalCents: z
    .number({ error: "El total es obligatorio." })
    .int("El total debe ser un número entero en centavos.")
    .min(0, "El total no puede ser negativo.")
    .max(MAX_INTENT_TOTAL_CENTS, "El total no es válido."),
});

export type WhatsAppClickIntentInput = z.infer<typeof whatsappClickIntentSchema>;
