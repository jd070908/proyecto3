const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
} as const;

export type ApiErrorCode =
  | "validation_error"
  | "rate_limited"
  | "not_found"
  | "method_not_allowed"
  | "unsupported_media_type"
  | "payload_too_large"
  | "server_error";

export type ApiErrorBody = {
  ok: false;
  error: {
    code: ApiErrorCode;
    message: string;
    fieldErrors?: Record<string, string[]>;
  };
};

export function apiOk<T>(data: T, init?: { status?: number; headers?: HeadersInit }) {
  return Response.json(
    { ok: true as const, data },
    {
      status: init?.status ?? 200,
      headers: { ...NO_STORE_HEADERS, ...init?.headers },
    },
  );
}

export function apiError(
  status: number,
  code: ApiErrorCode,
  message: string,
  options?: { fieldErrors?: Record<string, string[]>; headers?: HeadersInit },
) {
  const body: ApiErrorBody = {
    ok: false,
    error: {
      code,
      message,
      ...(options?.fieldErrors ? { fieldErrors: options.fieldErrors } : {}),
    },
  };

  return Response.json(body, {
    status,
    headers: { ...NO_STORE_HEADERS, ...options?.headers },
  });
}

export function methodNotAllowed(allow: string) {
  return apiError(405, "method_not_allowed", "Método no permitido.", {
    headers: { Allow: allow },
  });
}

export function apiRateLimited(retryAfterSeconds: number) {
  return apiError(
    429,
    "rate_limited",
    "Demasiadas solicitudes. Prueba de nuevo en unos segundos.",
    { headers: { "Retry-After": String(retryAfterSeconds) } },
  );
}
