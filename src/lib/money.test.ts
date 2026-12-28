import { describe, expect, it } from "vitest";

import { formatBudgetUsd, formatSizeMl, formatUsd } from "@/lib/money";

describe("formatUsd", () => {
  it("formatea centavos como USD", () => {
    expect(formatUsd(0)).toBe("US$ 0.00");
    expect(formatUsd(12500)).toBe("US$ 125.00");
    expect(formatUsd(123456789)).toBe("US$ 1,234,567.89");
  });

  it("rechaza valores inválidos", () => {
    expect(() => formatUsd(-1)).toThrow(RangeError);
    expect(() => formatUsd(Number.NaN)).toThrow(RangeError);
  });
});

describe("formatBudgetUsd", () => {
  it("formatea el presupuesto con Intl.NumberFormat en dólares enteros", () => {
    expect(formatBudgetUsd(7000)).toMatch(/70$/);
    expect(formatBudgetUsd(7000)).not.toContain(",00");
    expect(formatBudgetUsd(0)).toMatch(/0$/);
  });

  it("rechaza valores inválidos", () => {
    expect(() => formatBudgetUsd(-1)).toThrow(RangeError);
    expect(() => formatBudgetUsd(Number.NaN)).toThrow(RangeError);
  });
});

describe("formatSizeMl", () => {
  it("formatea tamaños enteros", () => {
    expect(formatSizeMl(50)).toBe("50 ml");
    expect(formatSizeMl(100)).toBe("100 ml");
  });

  it("rechaza tamaños inválidos", () => {
    expect(() => formatSizeMl(0)).toThrow(RangeError);
    expect(() => formatSizeMl(50.5)).toThrow(RangeError);
  });
});
