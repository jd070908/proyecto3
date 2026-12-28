import { z } from "zod";

export function readString(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

export function readCheckbox(formData: FormData, name: string): boolean {
  const value = formData.get(name);
  return value === "on" || value === "true";
}

export function readId(formData: FormData, name: string): string | null {
  const value = readString(formData, name);
  return z.uuid().safeParse(value).success ? value : null;
}

export function readVersion(formData: FormData, name = "version"): number | null {
  const value = readString(formData, name);
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}
