import { formatUsd } from "@/lib/money";

export type WhatsAppLine = {
  name: string;
  brand: string;
  sizeMl: number;
  quantity: number;
  unitPriceCents: number;
};

export function normalizeWhatsAppPhone(phone: string): string {
  return phone.replace(/\D/g, "");
}

export function buildWhatsAppUrl(phone: string, message: string): string | null {
  const normalized = normalizeWhatsAppPhone(phone);

  if (normalized.length < 10 || normalized.length > 15) {
    return null;
  }

  const url = new URL(`https://wa.me/${normalized}`);
  url.searchParams.set("text", message);
  return url.toString();
}

export function buildCartMessage(
  lines: WhatsAppLine[],
  totalCents: number,
  siteUrl: string,
): string {
  if (lines.length === 0) {
    return "Hola SESGO PERFUM, quiero hacer una consulta.";
  }

  const items = lines.map((line) => {
    const subtotal = line.unitPriceCents * line.quantity;
    return `• ${line.brand} — ${line.name} (${line.sizeMl} ml) x${line.quantity}: ${formatUsd(subtotal)}`;
  });

  return [
    "Hola SESGO PERFUM, quiero concretar este pedido:",
    "",
    ...items,
    "",
    `Total: ${formatUsd(totalCents)}`,
    "",
    `Pedido generado desde ${siteUrl}`,
  ].join("\n");
}
