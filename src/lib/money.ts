const usdNumber = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Formatea centavos de USD para mostrar en la UI.
 * Se usa un prefijo explícito para no confundir USD con bolívares.
 */
const usdBudgetNumber = new Intl.NumberFormat("es-VE", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

/**
 * Formatea un presupuesto en centavos para el slider de filtros, sin decimales.
 */
export function formatBudgetUsd(cents: number): string {
  if (!Number.isFinite(cents) || cents < 0) {
    throw new RangeError("El presupuesto debe ser un número finito y no negativo");
  }

  return usdBudgetNumber.format(cents / 100);
}

export function formatUsd(cents: number): string {
  if (!Number.isFinite(cents) || cents < 0) {
    throw new RangeError("El precio debe ser un número finito y no negativo");
  }

  return `US$ ${usdNumber.format(cents / 100)}`;
}

export function formatSizeMl(sizeMl: number): string {
  if (!Number.isInteger(sizeMl) || sizeMl <= 0) {
    throw new RangeError("El tamaño debe ser un entero positivo en mililitros");
  }

  return `${sizeMl} ml`;
}
