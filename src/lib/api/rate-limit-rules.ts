import type { RateLimitRule } from "./rate-limit-core";

export const CART_VALIDATE_RATE_LIMIT: RateLimitRule = {
  windowMs: 60_000,
  max: 30,
};

export const HEALTH_RATE_LIMIT: RateLimitRule = {
  windowMs: 60_000,
  max: 30,
};

export const AUTH_RATE_LIMIT: RateLimitRule = {
  windowMs: 60_000,
  max: 20,
};

export const WHATSAPP_INTENT_RATE_LIMIT: RateLimitRule = {
  windowMs: 60_000,
  max: 30,
};

export const CATALOG_FILTERS_RATE_LIMIT: RateLimitRule = {
  windowMs: 60_000,
  max: 60,
};

export const ADMIN_IMAGE_UPLOAD_RATE_LIMIT: RateLimitRule = {
  windowMs: 60_000,
  max: 20,
};

export const ADMIN_PERFUME_RESEARCH_RATE_LIMIT: RateLimitRule = {
  windowMs: 60_000,
  max: 15,
};
