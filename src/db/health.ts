import { sql } from "drizzle-orm";

import { db, type Database } from "./client";

/**
 * Módulo único para comprobaciones de conectividad de la base. Las rutas y
 * componentes no ejecutan SQL directo contra el cliente de Drizzle.
 */
export async function checkDatabaseConnection(database: Database = db): Promise<boolean> {
  try {
    await database.execute(sql`select 1`);
    return true;
  } catch {
    return false;
  }
}
