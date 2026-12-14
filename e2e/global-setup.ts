import { randomUUID } from "node:crypto";

import { hashPassword } from "better-auth/crypto";
import { config } from "dotenv";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "../src/db/schema";

config({ path: ".env.local" });

/**
 * Crea (o reutiliza) un owner exclusivo para Playwright. No usa el email real
 * del negocio: vive solo en la base local de desarrollo.
 */
export default async function globalSetup() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL no está definida. Revisá .env.local.");
  }

  const email = "e2e-owner@sesgo.test";
  const password = "e2e-password-12345";
  const client = postgres(connectionString, { prepare: false, max: 1 });
  const db = drizzle(client, { schema });

  const [existing] = await db
    .select({ id: schema.user.id })
    .from(schema.user)
    .where(sql`lower(${schema.user.email}) = ${email}`);

  if (!existing) {
    const userId = randomUUID();
    const passwordHash = await hashPassword(password);

    await db.transaction(async (tx) => {
      await tx.insert(schema.user).values({
        id: userId,
        name: "E2E Owner",
        email,
        emailVerified: true,
        role: "owner",
        isActive: true,
      });

      await tx.insert(schema.account).values({
        id: randomUUID(),
        accountId: userId,
        providerId: "credential",
        userId,
        password: passwordHash,
      });
    });
  }

  await client.end();
}
