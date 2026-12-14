import { describe, expect, it } from "vitest";

import { formatSizeMl, formatUsd } from "@/lib/money";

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
