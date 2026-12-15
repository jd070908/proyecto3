const adminDateFormatter = new Intl.DateTimeFormat("es-VE", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

export function formatAdminDate(value: Date): string {
  return `${adminDateFormatter.format(value)} UTC`;
}
