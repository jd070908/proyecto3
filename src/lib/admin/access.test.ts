import { describe, expect, it } from "vitest";

import { assertActiveAdmin } from "./access";

describe("assertActiveAdmin", () => {
  it("acepta owner y admin activos", () => {
    const owner = assertActiveAdmin({
      id: "user-1",
      name: "Owner",
      email: "owner@example.com",
      role: "owner",
      isActive: true,
    });
    expect(owner).toEqual({
      ok: true,
      user: {
        id: "user-1",
        name: "Owner",
        email: "owner@example.com",
        role: "owner",
      },
    });

    const admin = assertActiveAdmin({
      id: "user-2",
      name: "Admin",
      email: "admin@example.com",
      role: "admin",
      isActive: true,
    });
    expect(admin.ok).toBe(true);
  });

  it("rechaza sesiones ausentes o sin id", () => {
    expect(assertActiveAdmin(null)).toEqual({
      ok: false,
      reason: "unauthenticated",
    });
    expect(assertActiveAdmin({ role: "owner", isActive: true })).toEqual({
      ok: false,
      reason: "unauthenticated",
    });
  });

  it("rechaza usuarios inactivos", () => {
    expect(
      assertActiveAdmin({
        id: "user-1",
        name: "Owner",
        email: "owner@example.com",
        role: "owner",
        isActive: false,
      }),
    ).toEqual({ ok: false, reason: "inactive" });
  });

  it("rechaza roles fuera de owner/admin", () => {
    expect(
      assertActiveAdmin({
        id: "user-1",
        name: "Intruso",
        email: "intruso@example.com",
        role: "superadmin",
        isActive: true,
      }),
    ).toEqual({ ok: false, reason: "forbidden" });
  });
});
