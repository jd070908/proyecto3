import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { Button } from "@/components/ui/button";

describe("Button", () => {
  it("renderiza un botón accesible por su nombre", () => {
    render(<Button>Guardar cambios</Button>);

    expect(
      screen.getByRole("button", { name: "Guardar cambios" }),
    ).toBeInTheDocument();
  });

  it("aplica la variante outline y clases propias", () => {
    render(
      <Button variant="outline" className="w-full">
        Cancelar
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Cancelar" });
    expect(button).toHaveClass("w-full");
    expect(button).toHaveClass("border-line");
  });
});
