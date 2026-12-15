import { describe, expect, it } from "vitest";

import { whatsappClickIntentSchema } from "./schema";

describe("schema de intención de clic WhatsApp", () => {
  it("acepta datos válidos y descarta campos extra", () => {
    const parsed = whatsappClickIntentSchema.safeParse({
      itemCount: 2,
      totalCents: 9000,
      email: "no-se-guarda@example.com",
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data).toEqual({ itemCount: 2, totalCents: 9000 });
      expect(parsed.data).not.toHaveProperty("email");
    }
  });

  it("rechaza cantidades y totales inválidos", () => {
    expect(
      whatsappClickIntentSchema.safeParse({ itemCount: 0, totalCents: 100 }).success,
    ).toBe(false);
    expect(
      whatsappClickIntentSchema.safeParse({ itemCount: 1.5, totalCents: 100 }).success,
    ).toBe(false);
    expect(
      whatsappClickIntentSchema.safeParse({ itemCount: 1, totalCents: -1 }).success,
    ).toBe(false);
    expect(
      whatsappClickIntentSchema.safeParse({ itemCount: 1, totalCents: "100" }).success,
    ).toBe(false);
  });
});
