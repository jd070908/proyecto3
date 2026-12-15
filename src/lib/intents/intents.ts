import { lt } from "drizzle-orm";

import type { Database } from "@/db/client";
import { orderIntents } from "@/db/schema";

export const ORDER_INTENT_RETENTION_DAYS = 90;

export type OrderIntentEvent = "cart_validated" | "whatsapp_click";

export type OrderIntentInput = {
  event: OrderIntentEvent;
  itemCount: number;
  totalCents: number;
};

export function getOrderIntentCutoff(now: Date = new Date()): Date {
  return new Date(now.getTime() - ORDER_INTENT_RETENTION_DAYS * 24 * 60 * 60 * 1000);
}

/**
 * Registra un intent agregado y purga los eventos vencidos (retención 90 días).
 * La operación no debe bloquear el flujo de compra; los llamadores pueden
 * capturar errores sin afectar la respuesta principal.
 */
export async function recordOrderIntent(
  database: Database,
  input: OrderIntentInput,
  now: Date = new Date(),
): Promise<void> {
  if (!Number.isInteger(input.itemCount) || input.itemCount < 1) {
    throw new RangeError("itemCount debe ser un entero mayor a 0.");
  }
  if (!Number.isInteger(input.totalCents) || input.totalCents < 0) {
    throw new RangeError("totalCents debe ser un entero no negativo.");
  }

  const cutoff = getOrderIntentCutoff(now);

  await database.transaction(async (tx) => {
    await tx.delete(orderIntents).where(lt(orderIntents.createdAt, cutoff));
    await tx.insert(orderIntents).values({
      event: input.event,
      itemCount: input.itemCount,
      totalCents: input.totalCents,
      currency: "USD",
      createdAt: now,
    });
  });
}
