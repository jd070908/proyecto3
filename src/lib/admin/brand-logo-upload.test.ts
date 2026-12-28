// @vitest-environment node

import { randomBytes } from "node:crypto";

import sharp from "sharp";
import { describe, expect, it } from "vitest";

import {
  formatBrandLogoSuccessMessage,
  MAX_BRAND_LOGO_BYTES,
  MAX_BRAND_LOGO_DIMENSION,
  processBrandLogoUpload,
} from "./brand-logo-upload";

function fileFromBuffer(buffer: Buffer, name = "isotipo.png", type = "image/png"): File {
  return new File([new Uint8Array(buffer)], name, { type });
}

describe("processBrandLogoUpload", () => {
  it("normaliza un PNG transparente a WebP conservando alfa", async () => {
    const png = await sharp({
      create: {
        width: 400,
        height: 200,
        channels: 4,
        background: { r: 198, g: 161, b: 91, alpha: 0.5 },
      },
    })
      .png()
      .toBuffer();

    const result = await processBrandLogoUpload(fileFromBuffer(png));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.mimeType).toBe("image/webp");
    expect(result.data.width).toBe(400);
    expect(result.data.height).toBe(200);
    expect(result.data.data.subarray(0, 4).toString("ascii")).toBe("RIFF");
    expect(formatBrandLogoSuccessMessage(result.data)).toMatch(/^Isotipo /);

    const outputMeta = await sharp(result.data.data).metadata();
    expect(outputMeta.format).toBe("webp");
    expect(outputMeta.hasAlpha).toBe(true);
  });

  it("redimensiona isotipos que superan 512 px", async () => {
    const png = await sharp({
      create: {
        width: 1200,
        height: 900,
        channels: 4,
        background: { r: 10, g: 10, b: 10, alpha: 0.8 },
      },
    })
      .png()
      .toBuffer();

    const result = await processBrandLogoUpload(fileFromBuffer(png));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.resized).toBe(true);
    expect(result.data.width).toBeLessThanOrEqual(MAX_BRAND_LOGO_DIMENSION);
    expect(result.data.height).toBeLessThanOrEqual(MAX_BRAND_LOGO_DIMENSION);
    expect(result.data.width).toBe(512);
    expect(result.data.height).toBe(384);
    expect(formatBrandLogoSuccessMessage(result.data)).toContain("optimizado");
  });

  it("comprime un WebP/JPG pesado aunque no supere dimensiones", async () => {
    const width = 480;
    const height = 480;
    const noise = randomBytes(width * height * 3);
    const jpg = await sharp(noise, { raw: { width, height, channels: 3 } })
      .jpeg({ quality: 95 })
      .toBuffer();
    expect(jpg.length).toBeGreaterThan(100 * 1024);

    const result = await processBrandLogoUpload(
      fileFromBuffer(jpg, "logo.jpg", "image/jpeg"),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.resized).toBe(false);
    expect(result.data.finalBytes).toBeLessThan(result.data.originalBytes);
    expect(result.data.optimized).toBe(true);
  });

  it("rechaza SVG, MIME falso, formatos no permitidos y archivos corruptos", async () => {
    const svg = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>',
    );
    const svgResult = await processBrandLogoUpload(fileFromBuffer(svg, "logo.png"));
    expect(svgResult).toMatchObject({ ok: false, field: "logoFile" });

    const fake = Buffer.from("no es una imagen");
    const fakeResult = await processBrandLogoUpload(
      fileFromBuffer(fake, "logo.png", "image/png"),
    );
    expect(fakeResult).toMatchObject({ ok: false, field: "logoFile" });

    const gif = await sharp({
      create: {
        width: 20,
        height: 20,
        channels: 3,
        background: { r: 1, g: 2, b: 3 },
      },
    })
      .gif()
      .toBuffer();
    const gifResult = await processBrandLogoUpload(
      fileFromBuffer(gif, "logo.gif", "image/gif"),
    );
    expect(gifResult).toMatchObject({ ok: false, field: "logoFile" });
    if (!gifResult.ok) expect(gifResult.error).toContain("PNG, WebP o JPG");

    const corrupt = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x01]);
    const corruptResult = await processBrandLogoUpload(
      fileFromBuffer(corrupt, "logo.png", "image/png"),
    );
    expect(corruptResult).toMatchObject({ ok: false, field: "logoFile" });
  });

  it("rechaza archivos vacíos o mayores a 2 MB", async () => {
    const empty = await processBrandLogoUpload(
      new File([], "vacio.png", { type: "image/png" }),
    );
    expect(empty).toMatchObject({ ok: false, field: "logoFile" });

    const huge = new Uint8Array(MAX_BRAND_LOGO_BYTES + 1);
    const tooBig = await processBrandLogoUpload(fileFromBuffer(Buffer.from(huge)));
    expect(tooBig).toMatchObject({ ok: false, field: "logoFile" });
    if (!tooBig.ok) expect(tooBig.error).toContain("2 MB");
  });
});
