import { z } from "zod";

import { db } from "@/db/client";
import { consumeRateLimit, extractClientIp } from "@/lib/api/rate-limit";
import { WHATSAPP_INTENT_RATE_LIMIT } from "@/lib/api/rate-limit-rules";
import { apiError, apiOk, apiRateLimited, methodNotAllowed } from "@/lib/api/response";
import { recordOrderIntent } from "@/lib/intents/intents";
import { whatsappClickIntentSchema } from "@/lib/intents/schema";

const MAX_BODY_BYTES = 1_000;

function fieldErrorsFromZod(error: z.ZodError): Record<string, string[]> | undefined {
  const flat = z.flattenError(error).fieldErrors;
  const fieldErrors: Record<string, string[]> = {};

  for (const [field, messages] of Object.entries(flat)) {
    if (Array.isArray(messages)) {
      const strings = messages.filter(
        (message): message is string => typeof message === "string",
      );
      if (strings.length > 0) fieldErrors[field] = strings;
    }
  }

  return Object.keys(fieldErrors).length > 0 ? fieldErrors : undefined;
}

export function GET() {
  return methodNotAllowed("POST");
}

export async function POST(request: Request) {
  try {
    const rateLimit = await consumeRateLimit({
      bucket: "whatsapp-intent",
      clientIp: extractClientIp(request.headers),
      rule: WHATSAPP_INTENT_RATE_LIMIT,
    });

    if (!rateLimit.allowed) {
      return apiRateLimited(rateLimit.retryAfterSeconds);
    }

    const mediaType = (request.headers.get("content-type") ?? "")
      .split(";")[0]
      ?.trim()
      .toLowerCase();
    if (mediaType !== "application/json") {
      return apiError(
        415,
        "unsupported_media_type",
        "Envía la intención con Content-Type: application/json.",
      );
    }

    const declaredLength = Number(request.headers.get("content-length") ?? "");
    if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
      return apiError(413, "payload_too_large", "El cuerpo enviado es demasiado grande.");
    }

    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
      return apiError(413, "payload_too_large", "El cuerpo enviado es demasiado grande.");
    }

    let payload: unknown;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return apiError(400, "validation_error", "El cuerpo no es un JSON válido.");
    }

    const parsed = whatsappClickIntentSchema.safeParse(payload);
    if (!parsed.success) {
      const fieldErrors = fieldErrorsFromZod(parsed.error);
      return apiError(
        400,
        "validation_error",
        "Revisa los datos de la intención.",
        fieldErrors ? { fieldErrors } : undefined,
      );
    }

    await recordOrderIntent(db, {
      event: "whatsapp_click",
      itemCount: parsed.data.itemCount,
      totalCents: parsed.data.totalCents,
    });

    return apiOk({ recorded: true });
  } catch {
    return apiError(
      500,
      "server_error",
      "No se pudo registrar la intención. Intenta de nuevo.",
    );
  }
}
