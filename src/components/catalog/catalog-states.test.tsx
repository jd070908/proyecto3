import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  CatalogEmptyState,
  CatalogLoadingState,
} from "@/components/catalog/catalog-states";
import { CatalogErrorState } from "@/components/catalog/catalog-error-state";

describe("estados del catálogo", () => {
  it("muestra acción para limpiar filtros cuando no hay resultados filtrados", () => {
    render(<CatalogEmptyState filtered />);

    expect(
      screen.getByRole("heading", { name: /No encontramos perfumes con esos filtros/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Limpiar filtros" })).toHaveAttribute(
      "href",
      "/catalogo",
    );
  });

  it("muestra acción de contacto cuando el catálogo todavía está vacío", () => {
    render(<CatalogEmptyState filtered={false} />);

    expect(
      screen.getByRole("heading", { name: /Todavía no hay perfumes publicados/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ir a contacto" })).toHaveAttribute(
      "href",
      "/contacto",
    );
  });

  it("el estado de error anuncia el problema y permite reintentar", () => {
    const onRetry = vi.fn();
    render(<CatalogErrorState onRetry={onRetry} />);

    expect(screen.getByRole("alert")).toHaveTextContent("No pudimos cargar el catálogo.");
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("el estado de carga es accesible", () => {
    render(<CatalogLoadingState />);

    expect(screen.getByRole("status")).toHaveTextContent("Cargando catálogo…");
  });
});
