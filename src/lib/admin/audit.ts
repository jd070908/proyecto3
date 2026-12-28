import { auditLog } from "@/db/schema";
import type { Transaction } from "@/db/client";

export type AuditEntry = {
  actorId: string;
  action: string;
  entity: string;
  entityId?: string | null;
  diff?: Record<string, unknown> | null;
};

/**
 * Inserta la entrada de auditoría dentro de la misma transacción que la
 * mutación: si la auditoría falla, toda la operación se revierte.
 */
export async function recordAudit(tx: Transaction, entry: AuditEntry) {
  await tx.insert(auditLog).values({
    actorId: entry.actorId,
    action: entry.action,
    entity: entry.entity,
    entityId: entry.entityId ?? null,
    diff: entry.diff ?? null,
  });
}
