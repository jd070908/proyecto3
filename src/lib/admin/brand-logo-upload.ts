import sharp from "sharp";

import { formatBytes } from "./image-upload";

export const MAX_BRAND_LOGO_BYTES = 2 * 1024 * 1024;
export const MAX_BRAND_LOGO_DIMENSION = 512;
const MAX_INPUT_PIXELS = 20_000_000;

const ALLOWED_MIME_TYPES = new Set(["image/png", "image/webp", "image/jpeg"]);
const ALLOWED_FORMATS = new Set(["png", "webp", "jpeg"]);

export type ProcessedBrandLogo = {
  data: Buffer;
  mimeType: "image/webp";
  width: number;
  height: number;
  originalBytes: number;
  finalBytes: number;
  resized: boolean;
  optimized: boolean;
};

export type ProcessBrandLogoResult =
  | { ok: true; data: ProcessedBrandLogo }
  | { ok: false; error: string; field: "logoFile" };

function invalidLogo(error: string): ProcessBrandLogoResult {
  return { ok: false, error, field: "logoFile" };
}

export function formatBrandLogoSuccessMessage(result: ProcessedBrandLogo): string {
  const dimensions = `${result.width}×${result.height}`;
  if (result.optimized) {
    return `Isotipo optimizado (${dimensions}): ${formatBytes(result.originalBytes)} → ${formatBytes(result.finalBytes)}.`;
  }
  return `Isotipo cargado (${dimensions}, ${formatBytes(result.finalBytes)}).`;
}

/**
 * Acepta PNG, WebP o JPG (sin SVG), valida el contenido real con sharp y lo
 * normaliza a WebP de hasta 512×512 conservando transparencia.
 */
export async function processBrandLogoUpload(
  file: File,
): Promise<ProcessBrandLogoResult> {
  if (!file || file.size === 0) {
    return invalidLogo("Selecciona una imagen para el isotipo.");
  }
  if (file.size > MAX_BRAND_LOGO_BYTES) {
    return invalidLogo("El isotipo supera el máximo de 2 MB.");
  }

  const mime = file.type.toLowerCase();
  if (!ALLOWED_MIME_TYPES.has(mime)) {
    return invalidLogo("Solo se permiten isotipos PNG, WebP o JPG.");
  }

  const input = Buffer.from(await file.arrayBuffer());

  try {
    const metadata = await sharp(input, {
      limitInputPixels: MAX_INPUT_PIXELS,
      failOn: "error",
    }).metadata();

    if (
      !metadata.format ||
      !ALLOWED_FORMATS.has(metadata.format) ||
      !metadata.width ||
      !metadata.height
    ) {
      return invalidLogo("El archivo no es una imagen PNG, WebP o JPG válida.");
    }

    const resized =
      metadata.width > MAX_BRAND_LOGO_DIMENSION ||
      metadata.height > MAX_BRAND_LOGO_DIMENSION;

    const output = await sharp(input, {
      limitInputPixels: MAX_INPUT_PIXELS,
      failOn: "error",
    })
      .rotate()
      .resize({
        width: MAX_BRAND_LOGO_DIMENSION,
        height: MAX_BRAND_LOGO_DIMENSION,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 88 })
      .toBuffer({ resolveWithObject: true });

    return {
      ok: true,
      data: {
        data: output.data,
        mimeType: "image/webp",
        width: output.info.width,
        height: output.info.height,
        originalBytes: input.length,
        finalBytes: output.data.length,
        resized,
        optimized: resized || output.data.length < input.length,
      },
    };
  } catch {
    return invalidLogo(
      "No pudimos leer la imagen del isotipo. Verifica que sea PNG, WebP o JPG válido.",
    );
  }
}
