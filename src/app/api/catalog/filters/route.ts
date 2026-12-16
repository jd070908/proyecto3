import { connection } from "next/server";

import { db } from "@/db/client";
import { consumeRateLimit, extractClientIp } from "@/lib/api/rate-limit";
import { CATALOG_FILTERS_RATE_LIMIT } from "@/lib/api/rate-limit-rules";
import { apiError, apiOk, apiRateLimited } from "@/lib/api/response";
import { listCatalogFilterOptions } from "@/lib/catalog/queries";

export async function GET(request: Request) {
  await connection();

  const rateLimit = await consumeRateLimit({
    bucket: "catalog-filters",
    clientIp: extractClientIp(request.headers),
    rule: CATALOG_FILTERS_RATE_LIMIT,
  });

  if (!rateLimit.allowed) {
    return apiRateLimited(rateLimit.retryAfterSeconds);
  }

  try {
    const options = await listCatalogFilterOptions(db);
    return apiOk(options);
  } catch {
    return apiError(500, "server_error", "No pudimos cargar las opciones de filtros.");
  }
}
