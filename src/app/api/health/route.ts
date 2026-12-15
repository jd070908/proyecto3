import { connection } from "next/server";
import { sql } from "drizzle-orm";

import { db } from "@/db/client";
import { getAppEnvironment } from "@/lib/api/environment";
import { apiError, apiOk } from "@/lib/api/response";

export async function GET() {
  await connection();

  const environment = getAppEnvironment();

  try {
    await db.execute(sql`select 1`);
  } catch {
    return apiError(503, "server_error", "La base de datos no está disponible.");
  }

  return apiOk({
    service: "sesgo-perfum",
    environment,
    database: "ok",
    timestamp: new Date().toISOString(),
  });
}
