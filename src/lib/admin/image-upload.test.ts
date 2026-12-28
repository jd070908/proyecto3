// @vitest-environment node

import { randomBytes } from "node:crypto";

import sharp from "sharp";
import { describe, expect, it } from "vitest";

import {
  formatUploadSuccessMessage,
  MAX_JPG_HEIGHT,
  MAX_JPG_UPLOAD_BYTES,
  MAX_JPG_WIDTH,
  processJpgUpload,
} from "./image-upload";

async function makeJpeg(width: number, height: number, quality = 90) {
  return sharp({
    create: {
      width,
      height,
      channels: 3,
      background: { r: 180, g: 140, b: 80 },
    },
  })
    .jpeg({ quality })
    .toBuffer();
}

function fileFromBuffer(buffer: Buffer, name = "foto.jpg", type = "image/jpeg"): File {
  return new File([new Uint8Array(buffer)], name, { type });
}

describe("processJpgUpload", () => {
  it("acepta un JPG válido y devuelve un JPEG re-codificado", async () => {
    const original = await makeJpeg(800, 1000);
    const result = await processJpgUpload(fileFromBuffer(original));

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.mimeType).toBe("image/jpeg");
    expect(result.data.data.subarray(0, 3)).toEqual(Buffer.from([0xff, 0xd8, 0xff]));
    expect(result.data.width).toBe(800);
    expect(result.data.height).toBe(1000);
    expect(result.data.finalBytes).toBe(result.data.data.length);
    expect(formatUploadSuccessMessage(result.data)).toMatch(/^Imagen JPG /);
  });

  it("redimensiona y comprime JPG con dimensiones excesivas", async () => {
    const original = await makeJpeg(2400, 3000, 95);
    const result = await processJpgUpload(fileFromBuffer(original));

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.resized).toBe(true);
    expect(result.data.width).toBeLessThanOrEqual(MAX_JPG_WIDTH);
    expect(result.data.height).toBeLessThanOrEqual(MAX_JPG_HEIGHT);
    expect(result.data.width).toBe(1600);
    expect(result.data.height).toBe(2000);
    expect(result.data.finalBytes).toBeLessThan(result.data.originalBytes);
    expect(formatUploadSuccessMessage(result.data)).toContain("optimizada");
    expect(formatUploadSuccessMessage(result.data)).toContain("1600×2000");
  });

  it("comprime un JPG pesado aunque sus dimensiones sean válidas", async () => {
    const width = 900;
    const height = 1100;
    const noise = randomBytes(width * height * 3);
    const original = await sharp(noise, {
      raw: { width, height, channels: 3 },
    })
      .jpeg({ quality: 95 })
      .toBuffer();

    expect(original.length).toBeGreaterThan(350 * 1024);
    const result = await processJpgUpload(fileFromBuffer(original));

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.resized).toBe(false);
    expect(result.data.optimized).toBe(true);
    expect(result.data.finalBytes).toBeLessThan(result.data.originalBytes);
  });

  it("rechaza archivos que no sean JPG, MIME falso, SVG o corruptos", async () => {
    const png = await sharp({
      create: {
        width: 100,
        height: 100,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 1 },
      },
    })
      .png()
      .toBuffer();

    const wrongMime = await processJpgUpload(
      fileFromBuffer(png, "foto.png", "image/png"),
    );
    expect(wrongMime).toMatchObject({ ok: false, field: "file" });
    if (!wrongMime.ok) expect(wrongMime.error).toContain("JPG/JPEG");

    const fakeMime = await processJpgUpload(
      fileFromBuffer(Buffer.from("esto no es una imagen"), "foto.jpg", "image/jpeg"),
    );
    expect(fakeMime).toMatchObject({ ok: false, field: "file" });
    if (!fakeMime.ok) expect(fakeMime.error).toContain("JPG válido");

    const svg = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>',
    );
    const svgResult = await processJpgUpload(fileFromBuffer(svg, "foto.jpg"));
    expect(svgResult).toMatchObject({ ok: false, field: "file" });

    const corrupt = Buffer.concat([
      Buffer.from([0xff, 0xd8, 0xff]),
      Buffer.from("datos corruptos"),
    ]);
    const corruptResult = await processJpgUpload(fileFromBuffer(corrupt));
    expect(corruptResult).toMatchObject({ ok: false, field: "file" });
    if (!corruptResult.ok) expect(corruptResult.error).toContain("JPG válido");
  });

  it("rechaza archivos vacíos o mayores a 5 MB", async () => {
    const empty = await processJpgUpload(
      new File([], "vacio.jpg", { type: "image/jpeg" }),
    );
    expect(empty).toMatchObject({ ok: false, field: "file" });

    const huge = new Uint8Array(MAX_JPG_UPLOAD_BYTES + 1);
    const tooBig = await processJpgUpload(fileFromBuffer(Buffer.from(huge)));
    expect(tooBig).toMatchObject({ ok: false, field: "file" });
    if (!tooBig.ok) expect(tooBig.error).toContain("5 MB");
  });
});
