import { describe, expect, it } from "vitest";

import {
  buildCartMessage,
  buildWhatsAppUrl,
  normalizeWhatsAppPhone,
} from "@/lib/whatsapp";

const lines = [
  {
    name: "Sauvage",
    brand: "Dior",
    sizeMl: 100,
    quantity: 2,
    unitPriceCents: 9900,
  },
  {
    name: "Oud Mood",
    brand: "Lattafa",
    sizeMl: 50,
    quantity: 1,
    unitPriceCents: 4500,
  },
];

describe("whatsapp", () => {
  it("normaliza el teléfono", () => {
    expect(normalizeWhatsAppPhone("+58 412-000-0000")).toBe("584120000000");
  });

  it("genera una URL válida de wa.me", () => {
    const url = buildWhatsAppUrl("584120000000", "Hola SESGO");
    expect(url).toBe("https://wa.me/584120000000?text=Hola+SESGO");
  });

  it("rechaza teléfonos inválidos", () => {
    expect(buildWhatsAppUrl("123", "Hola")).toBeNull();
  });

  it("arma el mensaje con ítems y total", () => {
    const message = buildCartMessage(lines, 24300, "https://sesgoperfum.com");

    expect(message).toContain("Dior — Sauvage (100 ml) x2: US$ 198.00");
    expect(message).toContain("Lattafa — Oud Mood (50 ml) x1: US$ 45.00");
    expect(message).toContain("Total: US$ 243.00");
    expect(message).toContain("https://sesgoperfum.com");
  });

  it("maneja un carrito vacío", () => {
    expect(buildCartMessage([], 0, "https://sesgoperfum.com")).toBe(
      "Hola SESGO PERFUM, quiero hacer una consulta.",
    );
  });
});
