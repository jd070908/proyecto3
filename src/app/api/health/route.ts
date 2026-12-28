import { connection } from "next/server";

import { checkDatabaseConnection } from "@/db/health";
import { getAppEnvironment } from "@/lib/api/environment";
import { consumeRateLimit, extractClientIp } from "@/lib/api/rate-limit";
import { HEALTH_RATE_LIMIT } from "@/lib/api/rate-limit-rules";
import { apiError, apiOk, apiRateLimited } from "@/lib/api/response";

export async function GET(request: Request) {
  await connection();

  const rateLimit = await consumeRateLimit({
    bucket: "health",
    clientIp: extractClientIp(request.headers),
    rule: HEALTH_RATE_LIMIT,
  });

  if (!rateLimit.allowed) {
    return apiRateLimited(rateLimit.retryAfterSeconds);
  }

  const environment = getAppEnvironment();
  const databaseOk = await checkDatabaseConnection();

  if (!databaseOk) {
    return apiError(503, "server_error", "La base de datos no está disponible.");
  }

  return apiOk({
    service: "sesgo-perfum",
    environment,
    database: "ok",
    timestamp: new Date().toISOString(),
  });
}
