// @vitest-environment node

import { describe, expect, it } from "vitest";

import {
  extractAlgoliaConfig,
  FragranticaError,
  matchFamilyId,
  parseFragranticaProductPage,
  pickBestHit,
} from "./fragrantica";

const samplePage = `
<html><body>
<div id="perfume-description-content" itemprop="description">
  <p><b>Khamrah</b> de <b>Lattafa Perfumes</b> es una fragancia de la familia olfativa Oriental Especiada para Hombres y Mujeres. <b>Khamrah</b> se lanzó en 2022. Las Notas de Salida son canela, nuez moscada y bergamota; las Notas de Corazón son dátiles, praliné, nardos y Mahonial; las Notas de Fondo son vainilla, haba tonka, Amberwood, mirra, benjuí y Akigalawood.</p>
</div>
<pyramid-level-new notes="top">
  <a href="https://www.fragrantica.es/notas/Canela-65.html"><img alt="canela"><span class="pyramid-note-label mt-1.5"> canela </span></a>
  <a href="https://www.fragrantica.es/notas/Nuez-moscada-59.html"><img alt="nuez moscada"><span class="pyramid-note-label mt-1.5"> nuez moscada </span></a>
</pyramid-level-new>
<pyramid-level-new notes="middle">
  <a href="#"><span class="pyramid-note-label mt-1.5"> dátiles </span></a>
  <a href="#"><span class="pyramid-note-label mt-1.5"> Mahonial </span></a>
</pyramid-level-new>
<pyramid-level-new notes="base">
  <a href="#"><span class="pyramid-note-label"> vainilla </span></a>
  <a href="#"><span class="pyramid-note-label"> Akigalawood </span></a>
</pyramid-level-new>
</body></html>
`;

const hit = {
  id: 75805,
  naslov: "Khamrah",
  dizajner: "Lattafa Perfumes",
  slug: "Lattafa-Perfumes/Khamrah",
  spol: "unisex",
  votes: 30_000,
};

describe("Fragrantica parser", () => {
  it("parsea nombre, familia, género, notas y descripción de la ficha", () => {
    const data = parseFragranticaProductPage(samplePage, hit);
    expect(data).toEqual({
      name: "Khamrah",
      brandName: "Lattafa Perfumes",
      familyName: "Oriental Especiada",
      gender: "unisex",
      concentration: "",
      notesTop: ["Canela", "Nuez moscada"],
      notesHeart: ["Dátiles", "Mahonial"],
      notesBase: ["Vainilla", "Akigalawood"],
      description: expect.stringContaining("Khamrah de Lattafa Perfumes"),
      sourceUrl: "https://www.fragrantica.es/perfume/Lattafa-Perfumes/Khamrah-75805.html",
    });
  });

  it("detecta concentración cuando aparece en el nombre o descripción", () => {
    const data = parseFragranticaProductPage(samplePage, {
      ...hit,
      naslov: "Khamrah Eau de Parfum",
    });
    expect(data.concentration).toBe("edp");
  });

  it("elige el hit de la marca correcta frente a homónimos", () => {
    const hits = [
      {
        id: 114134,
        naslov: "Khamrah",
        dizajner: "Areej",
        slug: "Areej/Khamrah",
        votes: 500,
      },
      hit,
      {
        id: 88175,
        naslov: "Khamrah Qahwa",
        dizajner: "Lattafa Perfumes",
        slug: "Lattafa-Perfumes/Khamrah-Qahwa",
        votes: 10_000,
      },
    ];
    expect(pickBestHit(hits, "Khamrah", "Lattafa")?.id).toBe(75805);
    expect(pickBestHit(hits, "Khamrah", "Marca inexistente")).toBeNull();
  });

  it("extrae la configuración pública de Algolia y falla si falta", () => {
    const html = `<script>let toAbby = "abc123"; window.fragranticaRuntime = {"algoliaAppId":"APP123"};</script>`;
    expect(extractAlgoliaConfig(html)).toEqual({ appId: "APP123", apiKey: "abc123" });
    expect(() => extractAlgoliaConfig("<html></html>")).toThrow(FragranticaError);
  });

  it("mapea las familias de Fragrantica a las familias del catálogo", () => {
    const families = [
      { id: "f1", name: "Oriental", slug: "oriental" },
      { id: "f2", name: "Amaderada", slug: "amaderada" },
      { id: "f3", name: "Gourmand", slug: "gourmand" },
      { id: "f4", name: "Fresca", slug: "fresca" },
      { id: "f5", name: "Floral", slug: "floral" },
      { id: "f6", name: "Chipre", slug: "chipre" },
    ];
    expect(matchFamilyId("Oriental Especiada", families)).toBe("f1");
    expect(matchFamilyId("Amaderada Especiada", families)).toBe("f2");
    expect(matchFamilyId("Aromática Acuática", families)).toBe("f4");
    expect(matchFamilyId("Floral Frutal", families)).toBe("f5");
    expect(matchFamilyId("Familia inexistente", families)).toBeNull();
  });
});
