import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { AdminFormState, ResearchAction } from "@/lib/admin/form-types";

import { EntityForm } from "./entity-form";

const submitAction = async (): Promise<AdminFormState> => null;

describe("EntityForm", () => {
  it("autocompleta campos con la investigación de Fragrantica", async () => {
    const user = userEvent.setup();
    const researchAction: ResearchAction = vi.fn(async () => ({
      ok: true,
      message: "Datos obtenidos de Fragrantica.es. Revisa y confirma antes de guardar.",
      sourceUrl: "https://www.fragrantica.es/perfume/Lattafa-Perfumes/Khamrah-75805.html",
      fields: {
        name: "Khamrah",
        familyId: "family-oriental",
        gender: "unisex",
        notesTop: "Canela, Nuez moscada, Bergamota",
        notesHeart: "Dátiles, Praliné",
        notesBase: "Vainilla, Haba tonka",
        description: "Khamrah de Lattafa Perfumes es una fragancia...",
      },
    }));

    render(
      <EntityForm
        action={submitAction}
        submitLabel="Guardar"
        researchAction={researchAction}
        fields={[
          { name: "name", label: "Nombre", type: "text", required: true },
          {
            name: "brandId",
            label: "Marca",
            type: "select",
            required: true,
            options: [{ value: "brand-lattafa", label: "Lattafa" }],
          },
          {
            name: "familyId",
            label: "Familia olfativa",
            type: "select",
            required: true,
            options: [
              { value: "family-oriental", label: "Oriental" },
              { value: "family-fresca", label: "Fresca" },
            ],
          },
          {
            name: "gender",
            label: "Género",
            type: "select",
            options: [
              { value: "", label: "Sin especificar" },
              { value: "unisex", label: "Unisex" },
            ],
          },
          { name: "notesTop", label: "Notas de salida", type: "text" },
          { name: "notesHeart", label: "Notas de corazón", type: "text" },
          { name: "notesBase", label: "Notas de fondo", type: "text" },
          { name: "description", label: "Descripción", type: "textarea" },
        ]}
      />,
    );

    await user.type(screen.getByLabelText("Nombre"), "khamrah");
    await user.selectOptions(screen.getByLabelText("Marca"), "brand-lattafa");
    await user.click(screen.getByRole("button", { name: "Investigar datos" }));

    await waitFor(() => {
      expect(researchAction).toHaveBeenCalledWith({
        name: "khamrah",
        brandId: "brand-lattafa",
      });
    });
    await waitFor(() => {
      expect(screen.getByLabelText("Nombre")).toHaveValue("Khamrah");
    });
    expect(screen.getByLabelText("Familia olfativa")).toHaveValue("family-oriental");
    expect(screen.getByLabelText("Género")).toHaveValue("unisex");
    expect(screen.getByLabelText("Notas de salida")).toHaveValue(
      "Canela, Nuez moscada, Bergamota",
    );
    expect(screen.getByLabelText("Descripción")).toHaveValue(
      "Khamrah de Lattafa Perfumes es una fragancia...",
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "Datos obtenidos de Fragrantica.es",
    );
    expect(
      screen.getByRole("link", { name: "Ver ficha en Fragrantica.es" }),
    ).toHaveAttribute(
      "href",
      "https://www.fragrantica.es/perfume/Lattafa-Perfumes/Khamrah-75805.html",
    );
  });

  it("pide nombre y marca antes de investigar y soporta campos file", async () => {
    const user = userEvent.setup();
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const researchAction: ResearchAction = vi.fn(async () => ({
      ok: true,
      fields: {},
    }));

    const { container } = render(
      <EntityForm
        action={submitAction}
        submitLabel="Guardar"
        researchAction={researchAction}
        fields={[
          { name: "name", label: "Nombre", type: "text" },
          {
            name: "brandId",
            label: "Marca",
            type: "select",
            options: [{ value: "", label: "Elige una marca" }],
          },
          {
            name: "logoFile",
            label: "Subir isotipo",
            type: "file",
            accept: "image/png,image/webp",
          },
        ]}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Investigar datos" }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Escribe el nombre del perfume y elige una marca",
    );
    expect(researchAction).not.toHaveBeenCalled();

    const fileInput = container.querySelector('input[type="file"]');
    expect(fileInput).not.toBeNull();
    expect(fileInput).toHaveAttribute("accept", "image/png,image/webp");
    expect(
      errorSpy.mock.calls.some((call) =>
        String(call[0]).includes("Cannot specify an encType or method"),
      ),
    ).toBe(false);
    errorSpy.mockRestore();
  });
});
