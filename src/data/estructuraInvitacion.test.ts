import { describe, expect, it } from "vitest";
import { PORTFOLIO_ITEMS } from "./portfolioData";
import {
  SECCIONES_STUDIO,
  featuresDeEstructura,
  planDeMuestra,
  seccionesDeEstructura,
  tipoDeEstructura,
} from "./estructuraInvitacion";

/**
 * LA TARJETA DEL CATÁLOGO ANUNCIA LO QUE LA INVITACIÓN TRAE
 * ==========================================================
 * Antes de abrir una muestra, su tarjeta lista las funciones que incluye. Esa
 * lista sale de la estructura de Studio (no se escribe a mano) y la prueba de
 * src/demos/estructura.test.tsx exige que la demo dibuje justo esas secciones.
 * Aquí se vigila que la tarjeta no vuelva a divergir.
 */
describe("tarjetas del catálogo", () => {
  it("cada tarjeta lista exactamente las secciones de Studio de su plan y evento, en su orden", () => {
    for (const item of PORTFOLIO_ITEMS) {
      const plan = planDeMuestra(item.minimumPlan);
      const tipo = tipoDeEstructura(item.category);
      const nombres = seccionesDeEstructura(plan, tipo).map(
        (id) => SECCIONES_STUDIO.find((s) => s.id === id)!.nombre
      );
      expect(item.features, `${item.slug}: su tarjeta no coincide con la estructura de Studio`).toEqual(nombres);
      expect(item.features).toEqual(featuresDeEstructura(plan, tipo));
    }
  });

  it("ninguna tarjeta anuncia algo que Studio no tiene", () => {
    const prohibido = /muro|playlist|predicci|lineup|\bQR\b|credencial|acreditaci|ediciones|beneficios|colecci/i;
    for (const item of PORTFOLIO_ITEMS) {
      for (const feature of item.features) {
        expect(feature.es, `${item.slug}: «${feature.es}»`).not.toMatch(prohibido);
        expect(feature.en, `${item.slug}: «${feature.en}»`).not.toMatch(prohibido);
      }
    }
  });

  it("las muestras Popular no anuncian itinerario ni mesa de regalos (empiezan en Premium)", () => {
    const populares = PORTFOLIO_ITEMS.filter((i) => planDeMuestra(i.minimumPlan) === "popular");
    expect(populares.length).toBeGreaterThan(0);
    for (const item of populares) {
      const texto = item.features.map((f) => f.es).join(" | ");
      expect(texto, item.slug).not.toMatch(/itinerario|regalos/i);
    }
  });

  it("las muestras empresariales no anuncian vestimenta ni mesa de regalos", () => {
    const empresariales = PORTFOLIO_ITEMS.filter((i) => tipoDeEstructura(i.category) === "empresarial");
    expect(empresariales.length).toBeGreaterThan(0);
    for (const item of empresariales) {
      const texto = item.features.map((f) => f.es).join(" | ");
      expect(texto, item.slug).not.toMatch(/vestimenta|regalos/i);
    }
  });

  it("todas las tarjetas tienen nombres en español e inglés", () => {
    for (const item of PORTFOLIO_ITEMS) {
      for (const feature of item.features) {
        expect(feature.es.trim()).not.toBe("");
        expect(feature.en.trim()).not.toBe("");
      }
    }
  });
});
