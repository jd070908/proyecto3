import sharp from "sharp";

export const MAX_JPG_UPLOAD_BYTES = 5 * 1024 * 1024;
export const MAX_JPG_WIDTH = 1600;
export const MAX_JPG_HEIGHT = 2000;
export const JPG_COMPRESSION_THRESHOLD_BYTES = 350 * 1024;
const MAX_INPUT_PIXELS = 40_000_000;

const JPEG_MIME_TYPES = new Set(["image/jpeg", "image/jpg"]);
const JPEG_MAGIC = [0xff, 0xd8, 0xff];

export type ProcessedJpgUpload = {
  data: Buffer;
  mimeType: "image/jpeg";
  width: number;
  height: number;
  originalBytes: number;
  finalBytes: number;
  resized: boolean;
  optimized: boolean;
};

export type ProcessJpgUploadResult =
  { ok: true; data: ProcessedJpgUpload } | { ok: false; error: string; field: "file" };

function invalidFile(error: string): ProcessJpgUploadResult {
  return { ok: false, error, field: "file" };
}

export function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function formatUploadSuccessMessage(result: ProcessedJpgUpload): string {
  const dimensions = `${result.width}×${result.height}`;
  if (result.optimized) {
    return `Imagen JPG optimizada (${dimensions}): ${formatBytes(result.originalBytes)} → ${formatBytes(result.finalBytes)}.`;
  }
  return `Imagen JPG subida (${dimensions}, ${formatBytes(result.finalBytes)}).`;
}

/**
 * Valida que el archivo sea realmente un JPG, lo re-encodea para eliminar EXIF
 * y lo redimensiona/comprime cuando supera los límites del catálogo.
 */
export async function processJpgUpload(file: File): Promise<ProcessJpgUploadResult> {
  if (!file || file.size === 0) {
    return invalidFile("Selecciona una foto JPG.");
  }
  if (file.size > MAX_JPG_UPLOAD_BYTES) {
    return invalidFile("La imagen supera el máximo de 5 MB.");
  }

  const mime = file.type.toLowerCase();
  if (!JPEG_MIME_TYPES.has(mime)) {
    return invalidFile("Solo se permiten fotos en formato JPG/JPEG.");
  }

  const input = Buffer.from(await file.arrayBuffer());
  if (
    input.length < JPEG_MAGIC.length ||
    JPEG_MAGIC.some((byte, index) => input[index] !== byte)
  ) {
    return invalidFile("El archivo no es un JPG válido.");
  }

  try {
    const metadata = await sharp(input, {
      limitInputPixels: MAX_INPUT_PIXELS,
      failOn: "error",
    }).metadata();

    if (
      metadata.format !== "jpeg" ||
      !metadata.width ||
      !metadata.height ||
      metadata.width < 1 ||
      metadata.height < 1
    ) {
      return invalidFile("El archivo no es un JPG válido.");
    }

    const resized = metadata.width > MAX_JPG_WIDTH || metadata.height > MAX_JPG_HEIGHT;
    const needsCompression = resized || input.length > JPG_COMPRESSION_THRESHOLD_BYTES;

    const output = await sharp(input, {
      limitInputPixels: MAX_INPUT_PIXELS,
      failOn: "error",
    })
      .rotate()
      .resize({
        width: MAX_JPG_WIDTH,
        height: MAX_JPG_HEIGHT,
        fit: "inside",
        withoutEnlargement: true,
      })
      .jpeg({
        quality: needsCompression ? 80 : 88,
        mozjpeg: true,
        progressive: true,
      })
      .toBuffer({ resolveWithObject: true });

    if (output.data.length > MAX_JPG_UPLOAD_BYTES) {
      return invalidFile(
        "La imagen optimizada sigue superando 5 MB. Prueba con una foto más pequeña.",
      );
    }

    return {
      ok: true,
      data: {
        data: output.data,
        mimeType: "image/jpeg",
        width: output.info.width,
        height: output.info.height,
        originalBytes: input.length,
        finalBytes: output.data.length,
        resized,
        optimized: resized || output.data.length < input.length,
      },
    };
  } catch {
    return invalidFile("No pudimos leer la imagen. Verifica que sea un JPG válido.");
  }
}
