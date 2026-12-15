import { z } from "zod";

import { CART_MAX_ITEMS, CART_MAX_QUANTITY } from "./storage";

export const cartValidateRequestSchema = z.object({
  items: z
    .array(
      z.object({
        variantId: z.uuid({ error: "La variante no es válida." }),
        quantity: z
          .number({ error: "La cantidad es obligatoria." })
          .int("La cantidad debe ser un número entero.")
          .min(1, "La cantidad mínima es 1.")
          .max(CART_MAX_QUANTITY, `La cantidad máxima es ${CART_MAX_QUANTITY}.`),
      }),
      { error: "Los ítems del carrito no son válidos." },
    )
    .min(1, "El carrito está vacío.")
    .max(CART_MAX_ITEMS, `El carrito admite hasta ${CART_MAX_ITEMS} ítems.`)
    .refine(
      (items) => new Set(items.map((item) => item.variantId)).size === items.length,
      "No se puede repetir la misma variante en el carrito.",
    ),
});

export type CartValidateRequest = z.infer<typeof cartValidateRequestSchema>;
