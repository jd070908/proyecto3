import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { z } from "zod";

const execFileAsync = promisify(execFile);

export const FRAGRANTICA_BASE_URL = "https://www.fragrantica.es";
const FRAGRANTICA_SEARCH_URL = `${FRAGRANTICA_BASE_URL}/buscar/`;
const BROWSER_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

export type FragranticaGender = "femenino" | "masculino" | "unisex" | "";
export type FragranticaConcentration = "" | "edc" | "edt" | "edp" | "parfum" | "extrait";

export type FragranticaPerfumeData = {
  name: string;
  brandName: string;
  familyName: string;
  gender: FragranticaGender;
  concentration: FragranticaConcentration;
  notesTop: string[];
  notesHeart: string[];
  notesBase: string[];
  description: string;
  sourceUrl: string;
};

export type FragranticaHit = {
  id: number;
  naslov: string;
  dizajner: string;
  slug: string;
  spol?: string;
  votes?: number;
};

export class FragranticaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FragranticaError";
  }
}

const hitSchema = z
  .object({
    id: z.number().int().positive(),
    naslov: z.string(),
    dizajner: z.string(),
    slug: z.string(),
    spol: z.string().optional(),
    votes: z.number().optional(),
  })
  .passthrough();

const htmlEntities: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  aacute: "á",
  eacute: "é",
  iacute: "í",
  oacute: "ó",
  uacute: "ú",
  Aacute: "Á",
  Eacute: "É",
  Iacute: "Í",
  Oacute: "Ó",
  Uacute: "Ú",
  ntilde: "ñ",
  Ntilde: "Ñ",
  uuml: "ü",
  Uuml: "Ü",
};

export function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) =>
      String.fromCodePoint(Number.parseInt(hex, 16)),
    )
    .replace(/&#(\d+);/g, (_, dec: string) =>
      String.fromCodePoint(Number.parseInt(dec, 10)),
    )
    .replace(/&([a-zA-Z]+);/g, (match, name: string) => htmlEntities[name] ?? match);
}

function stripTags(value: string): string {
  return decodeHtmlEntities(value.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function isChallengeHtml(html: string): boolean {
  const head = html.slice(0, 4000);
  return (
    /<title>\s*(just a moment|un momento|momento)/i.test(head) ||
    /verificaci[oó]n de seguridad en curso/i.test(head) ||
    /cf-mitigated/i.test(head)
  );
}

async function requestHtmlWithCurl(url: string): Promise<string> {
  const binary = process.platform === "win32" ? "curl.exe" : "curl";

  try {
    const { stdout } = await execFileAsync(
      binary,
      [
        "-sS",
        "-L",
        "--compressed",
        "--max-time",
        "18",
        "-A",
        BROWSER_USER_AGENT,
        "-H",
        "Accept: text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "-H",
        "Accept-Language: es-ES,es;q=0.9",
        url,
      ],
      { timeout: 20_000, maxBuffer: 8 * 1024 * 1024 },
    );
    const html = String(stdout);
    if (!html || isChallengeHtml(html)) {
      throw new FragranticaError("Fragrantica.es no devolvió una página válida.");
    }
    return html;
  } catch (error) {
    if (error instanceof FragranticaError) throw error;
    throw new FragranticaError("No se pudo consultar Fragrantica.es en este momento.");
  }
}

/**
 * Cloudflare bloquea algunas peticiones Node; se intenta fetch y, si responde
 * challenge/403, se fallback a curl del sistema (misma consulta GET controlada).
 */
async function requestHtml(url: string): Promise<string> {
  if (!url.startsWith(`${FRAGRANTICA_BASE_URL}/`)) {
    throw new FragranticaError("URL de Fragrantica.es no permitida.");
  }

  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": BROWSER_USER_AGENT,
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "es-ES,es;q=0.9",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (response.ok) {
      const html = await response.text();
      if (!isChallengeHtml(html)) {
        return html;
      }
    }
  } catch {
    // Se intenta el fallback curl.
  }

  return requestHtmlWithCurl(url);
}

export function extractAlgoliaConfig(html: string): { appId: string; apiKey: string } {
  const apiKey = html.match(/let\s+toAbby\s*=\s*"([^"]+)"/)?.[1];
  const appId = html.match(/"algoliaAppId"\s*:\s*"([^"]+)"/)?.[1];
  if (!apiKey || !appId) {
    throw new FragranticaError(
      "No se pudo preparar la búsqueda de Fragrantica.es. Intenta de nuevo más tarde.",
    );
  }
  return { appId, apiKey };
}

async function searchFragranticaHits(
  query: string,
  config: { appId: string; apiKey: string },
): Promise<FragranticaHit[]> {
  try {
    const response = await fetch(
      `https://${config.appId}-dsn.algolia.net/1/indexes/fragrantica_perfumes/query`,
      {
        method: "POST",
        headers: {
          "X-Algolia-Application-Id": config.appId,
          "X-Algolia-API-Key": config.apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query, hitsPerPage: 10 }),
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      },
    );
    if (!response.ok) {
      throw new FragranticaError("Fragrantica.es no respondió la búsqueda.");
    }
    const body = (await response.json()) as { hits?: unknown };
    const parsed = z.array(hitSchema).safeParse(body.hits);
    return parsed.success ? parsed.data : [];
  } catch (error) {
    if (error instanceof FragranticaError) throw error;
    throw new FragranticaError("Fragrantica.es no respondió la búsqueda.");
  }
}

function brandMatches(designer: string, brand: string): boolean {
  const designerNormalized = normalizeText(designer);
  const brandNormalized = normalizeText(brand);
  if (!designerNormalized || !brandNormalized) return false;
  return (
    designerNormalized === brandNormalized ||
    designerNormalized.includes(brandNormalized) ||
    brandNormalized.includes(designerNormalized)
  );
}

export function pickBestHit(
  hits: FragranticaHit[],
  name: string,
  brand: string,
): FragranticaHit | null {
  const targetName = normalizeText(name);
  if (!targetName) return null;

  const scored = hits
    .filter((hit) => brandMatches(hit.dizajner, brand))
    .map((hit) => {
      const title = normalizeText(hit.naslov);
      let titleScore = 0;
      if (title === targetName) titleScore = 100;
      else if (title.startsWith(targetName)) titleScore = 80;
      else if (title.includes(targetName)) titleScore = 60;
      else if (targetName.includes(title)) titleScore = 55;

      const brandScore = normalizeText(hit.dizajner) === normalizeText(brand) ? 50 : 40;
      const popularity = Math.min((hit.votes ?? 0) / 20_000, 5);
      return { hit, score: titleScore + brandScore + popularity };
    })
    .filter((entry) => entry.score >= 40)
    .sort((a, b) => b.score - a.score);

  return scored[0]?.hit ?? null;
}

function parseDescription(html: string): string {
  const div = html.match(
    /<div[^>]*id="perfume-description-content"[^>]*>([\s\S]*?)<\/div>/i,
  )?.[1];
  if (div) {
    return stripTags(div).slice(0, 2000);
  }
  const meta = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1];
  return meta ? stripTags(meta).slice(0, 2000) : "";
}

function capitalizeNote(note: string): string {
  if (!note) return note;
  return note === note.toLowerCase()
    ? `${note.charAt(0).toUpperCase()}${note.slice(1)}`
    : note;
}

function extractNotes(html: string, level: "top" | "middle" | "base"): string[] {
  const block = html.match(
    new RegExp(
      `<pyramid-level-new[^>]*notes=["']${level}["'][^>]*>([\\s\\S]*?)<\\/pyramid-level-new>`,
      "i",
    ),
  )?.[1];
  if (!block) return [];

  const notes: string[] = [];
  const labelPattern = /class="[^"]*pyramid-note-label[^"]*"[^>]*>([\s\S]*?)<\/span>/gi;
  let match: RegExpExecArray | null;
  while ((match = labelPattern.exec(block))) {
    const note = stripTags(match[1] ?? "");
    if (note && !notes.some((item) => item.toLowerCase() === note.toLowerCase())) {
      notes.push(capitalizeNote(note));
    }
  }
  return notes.slice(0, 20);
}

function parseGender(description: string, spol: string | undefined): FragranticaGender {
  const match = description.match(/para\s+(Hombres y Mujeres|Mujeres|Hombres)\b/i)?.[1];
  if (match) {
    if (/Hombres y Mujeres/i.test(match)) return "unisex";
    if (/Mujeres/i.test(match)) return "femenino";
    return "masculino";
  }
  if (spol === "female") return "femenino";
  if (spol === "male") return "masculino";
  if (spol === "unisex") return "unisex";
  return "";
}

function parseFamily(description: string): string {
  const match = description.match(
    /familia olfativa\s+(.+?)\s+para\s+(?:Hombres|Mujeres|Hombres y Mujeres)\b/i,
  )?.[1];
  return match ? match.trim().replace(/\.$/, "") : "";
}

function parseConcentration(text: string): FragranticaConcentration {
  const value = ` ${normalizeText(text)} `;
  if (/\bextrait de parfum\b|\bextrait\b/.test(value)) return "extrait";
  if (/\beau de parfum\b|\bedp\b/.test(value)) return "edp";
  if (/\beau de toilette\b|\bedt\b/.test(value)) return "edt";
  if (/\beau de cologne\b|\bedc\b/.test(value)) return "edc";
  if (/\bparfum\b/.test(value)) return "parfum";
  return "";
}

export function parseFragranticaProductPage(
  html: string,
  hit: FragranticaHit,
): FragranticaPerfumeData {
  const description = parseDescription(html);
  const familyName = parseFamily(description);
  const sourceUrl = `${FRAGRANTICA_BASE_URL}/perfume/${hit.slug}-${hit.id}.html`;

  return {
    name: hit.naslov.trim(),
    brandName: hit.dizajner.trim(),
    familyName,
    gender: parseGender(description, hit.spol),
    concentration: parseConcentration(`${hit.naslov} ${description}`),
    notesTop: extractNotes(html, "top"),
    notesHeart: extractNotes(html, "middle"),
    notesBase: extractNotes(html, "base"),
    description,
    sourceUrl,
  };
}

export function matchFamilyId(
  familyName: string,
  families: Array<{ id: string; name: string; slug?: string }>,
): string | null {
  const target = normalizeText(familyName);
  if (!target) return null;

  const exact = families.find(
    (family) =>
      normalizeText(family.name) === target ||
      (family.slug ? normalizeText(family.slug) === target : false),
  );
  if (exact) return exact.id;

  const containing = families.find((family) => {
    const current = normalizeText(family.name);
    return target.includes(current) || current.includes(target);
  });
  if (containing) return containing.id;

  const rules: Array<{ keywords: string[]; familyNames: string[] }> = [
    {
      keywords: ["amaderad", "madera", "woody"],
      familyNames: ["amaderada", "amaderado"],
    },
    {
      keywords: ["oriental", "ambar", "especiad", "resinos", "incienso"],
      familyNames: ["oriental"],
    },
    {
      keywords: ["gourmand", "golosa", "dulce", "vainilla", "caramelo", "cafe"],
      familyNames: ["gourmand"],
    },
    {
      keywords: ["floral", "flor"],
      familyNames: ["floral"],
    },
    {
      keywords: ["chipre", "chypre"],
      familyNames: ["chipre"],
    },
    {
      keywords: ["fresc", "acuatic", "citric", "aromatic", "verde", "fougere"],
      familyNames: ["fresca", "fresco"],
    },
  ];

  for (const rule of rules) {
    if (!rule.keywords.some((keyword) => target.includes(keyword))) continue;
    const candidate = families.find((family) => {
      const current = normalizeText(family.name);
      return rule.familyNames.some(
        (familyNameRule) =>
          current.includes(familyNameRule) || familyNameRule.includes(current),
      );
    });
    if (candidate) return candidate.id;
  }

  return null;
}

export async function researchPerfumeFromFragrantica(input: {
  name: string;
  brandName: string;
}): Promise<FragranticaPerfumeData> {
  const name = input.name.trim();
  const brandName = input.brandName.trim();
  if (!name || !brandName) {
    throw new FragranticaError("Escribe el nombre del perfume y elige una marca.");
  }

  const searchHtml = await requestHtml(FRAGRANTICA_SEARCH_URL);
  const config = extractAlgoliaConfig(searchHtml);

  let hit = pickBestHit(
    await searchFragranticaHits(`${name} ${brandName}`, config),
    name,
    brandName,
  );
  if (!hit) {
    hit = pickBestHit(await searchFragranticaHits(name, config), name, brandName);
  }
  if (!hit) {
    throw new FragranticaError(
      `No encontramos «${name}» de ${brandName} en Fragrantica.es.`,
    );
  }

  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*(?:\/[A-Za-z0-9][A-Za-z0-9._-]*)?$/.test(hit.slug)) {
    throw new FragranticaError("La ficha encontrada en Fragrantica.es no es válida.");
  }

  const productHtml = await requestHtml(
    `${FRAGRANTICA_BASE_URL}/perfume/${hit.slug}-${hit.id}.html`,
  );
  const parsed = parseFragranticaProductPage(productHtml, hit);

  if (
    !parsed.description &&
    parsed.notesTop.length === 0 &&
    parsed.notesHeart.length === 0 &&
    parsed.notesBase.length === 0
  ) {
    throw new FragranticaError(
      "La ficha de Fragrantica.es no tenía datos suficientes para autocompletar.",
    );
  }

  return parsed;
}
