import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { AdminFormState } from "@/lib/admin/form-types";

import { ImageUploadForm } from "./image-upload-form";

const uploadAction = async (): Promise<AdminFormState> => null;

describe("ImageUploadForm", () => {
  it("no especifica encType ni method con una Server Action como action", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(<ImageUploadForm action={uploadAction} productId="product-1" />);

    expect(screen.getByTestId("image-upload-form")).toBeInTheDocument();
    expect(
      errorSpy.mock.calls.some((call) =>
        String(call[0]).includes("Cannot specify an encType or method"),
      ),
    ).toBe(false);
    errorSpy.mockRestore();
  });
});
