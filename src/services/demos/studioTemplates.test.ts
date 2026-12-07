import { describe, expect, it } from "vitest";
import { PLANTILLAS_STUDIO } from "../../data/plantillasStudio";
import { getIndexableRoutes } from "../seo/routeSeo";
import { getCatalogDemos, getPublicDemos, getStudioTemplates, urlDePlantillaStudio } from "./index";

/**
 * LAS PLANTILLAS PRINCIPALES DE STUDIO EN EL CATÁLOGO
 * ====================================================
 * Boda y 15 años viven en Invifty Studio. En la web son una tarjeta que abre su
 * muestra en vivo en otra pestaña. Estas pruebas cuidan que se vean primero,
 * que apunten a Studio y que no se cuelen en las rutas ni en el mapa del sitio.
 */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

describe("plantillas principales de Studio", () => {
  it("hay una de boda y una de 15 años, con id de Studio válido", () => {
    expect(PLANTILLAS_STUDIO.map((p) => p.category).sort()).toEqual(["boda", "quinceanera"]);
    for (const p of PLANTILLAS_STUDIO) expect(p.studioId, p.id).toMatch(UUID);
  });

  it("apuntan a la muestra pública de Studio, con su tipo de evento", () => {
    for (const p of PLANTILLAS_STUDIO) {
      const url = new URL(urlDePlantillaStudio(p));
      expect(url.protocol).toBe("https:");
      expect(url.pathname).toBe(`/modelos/a/${p.studioId}`);
      expect(url.searchParams.get("evento")).toBe(p.eventoStudio);
    }
  });

  it("van primero en el catálogo y llevan la marca de principal", () => {
    const catalogo = getCatalogDemos();
    expect(catalogo.slice(0, 2).every((d) => d.featured && d.externalUrl)).toBe(true);
    expect(getStudioTemplates()).toHaveLength(2);
    // Dentro de su tipo de evento también son las primeras.
    for (const categoria of ["boda", "quinceanera"] as const) {
      expect(catalogo.find((d) => d.category === categoria)?.featured, categoria).toBe(true);
    }
  });

  it("tienen portada, textos en español e inglés y funciones", () => {
    for (const d of getStudioTemplates()) {
      expect(d.coverImage, d.id).toBeTruthy();
      expect(d.eventTypeLabel.es && d.eventTypeLabel.en, d.id).toBeTruthy();
      expect(d.style.es && d.style.en, d.id).toBeTruthy();
      expect(d.features.length, d.id).toBeGreaterThan(0);
      for (const f of d.features) expect(f.es.trim() && f.en.trim(), `${d.id}: ${f.es}`).toBeTruthy();
    }
  });

  it("no se cuelan en las rutas de la web, el SEO ni el mapa del sitio", () => {
    const ids = new Set(getStudioTemplates().map((d) => d.id));
    expect(getPublicDemos().some((d) => ids.has(d.id))).toBe(false);
    for (const ruta of getIndexableRoutes()) expect(ruta.startsWith("/"), ruta).toBe(true);
    // Y no prometen nada que Studio no tenga (muros, QR, lineups…).
    const prohibido = /muro|playlist|predicci|lineup|\bQR\b|credencial|acreditaci|ediciones|beneficios|colecci/i;
    for (const d of getStudioTemplates()) for (const f of d.features) expect(f.es).not.toMatch(prohibido);
  });
});
