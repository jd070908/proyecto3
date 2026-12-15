import { toNextJsHandler } from "better-auth/next-js";

import { auth } from "@/lib/auth";
import { canDisableAuthRateLimit } from "@/lib/api/app-environment";
import { consumeRateLimit, extractClientIp } from "@/lib/api/rate-limit";
import { AUTH_RATE_LIMIT } from "@/lib/api/rate-limit-rules";
import { apiRateLimited } from "@/lib/api/response";
import { serverEnv } from "@/lib/env.server";

const handlers = toNextJsHandler(auth);

const authRateLimitDisabled = canDisableAuthRateLimit({
  appEnv: serverEnv.APP_ENV,
  vercelEnv: process.env.VERCEL_ENV,
  nodeEnv: process.env.NODE_ENV,
  e2eFlag: process.env.AUTH_E2E_DISABLE_RATE_LIMIT,
});

async function withAuthRateLimit(
  request: Request,
  run: () => Promise<Response> | Response,
): Promise<Response> {
  if (!authRateLimitDisabled) {
    const rateLimit = await consumeRateLimit({
      bucket: "auth",
      clientIp: extractClientIp(request.headers),
      rule: AUTH_RATE_LIMIT,
    });

    if (!rateLimit.allowed) {
      return apiRateLimited(rateLimit.retryAfterSeconds);
    }
  }

  return run();
}

export function GET(request: Request) {
  return withAuthRateLimit(request, () => handlers.GET(request));
}

export function POST(request: Request) {
  return withAuthRateLimit(request, () => handlers.POST(request));
}
