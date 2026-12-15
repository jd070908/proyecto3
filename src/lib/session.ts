import "server-only";

import { cache } from "react";
import { headers } from "next/headers";

import { auth } from "./auth";

/**
 * Sesión memoizada por request. Se usa en layouts y páginas del admin para no
 * consultar la base más de una vez.
 */
export const getSession = cache(async () => {
  return auth.api.getSession({ headers: await headers() });
});
