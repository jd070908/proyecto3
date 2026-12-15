import "server-only";

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { serverEnv } from "../lib/env.server";

import * as schema from "./schema";

/**
 * En Neon (pooled) conviene desactivar prepared statements. En local también
 * funciona y evita diferencias entre entornos.
 */
const client = postgres(serverEnv.DATABASE_URL, {
  prepare: false,
  max: 10,
});

export const db = drizzle(client, { schema });
export { client as sqlClient };

export type Database = typeof db;
export type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0];
