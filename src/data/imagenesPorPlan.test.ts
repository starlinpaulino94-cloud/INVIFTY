import { describe, expect, it } from "vitest";
import { PLAN_COMPARISON, PRICING_PLANS } from "./pricingData";
import { SEO_PAGES } from "./seoPages";

/**
 * LAS IMÁGENES POR PLAN
 * =====================
 * Decisión comercial (2026-12-08): Esencial 1 imagen (la principal), Popular 5 y
 * Premium 10; A medida, sin límite. Es lo mismo que aplica Studio
 * (invifty-studio → src/lib/planes.ts). Si cambia allá, hay que cambiarlo aquí:
 * esta prueba vigila que la tarjeta del plan, la tabla de comparación y las
 * preguntas frecuentes digan lo mismo.
 */
const texto = (id: string) =>
  PRICING_PLANS.find((p) => p.id === id)!.features.map((f) => f.es).join(" | ");

describe("imágenes por plan", () => {
  it("cada tarjeta de plan anuncia su cantidad de imágenes", () => {
    expect(texto("esencial")).toMatch(/una imagen principal/i);
    expect(texto("popular")).toMatch(/hasta 5 fotograf/i);
    expect(texto("premium")).toMatch(/hasta 10 fotograf/i);
    expect(texto("a-medida")).toMatch(/galería de fotografías ilimitada/i);
  });

  it("la tabla de comparación dice lo mismo, en el mismo orden de planes", () => {
    const fila = PLAN_COMPARISON.find((r) => /imágenes/i.test(r.label.es))!;
    expect(fila).toBeDefined();
    const dicen = fila.values.map((v) => (typeof v === "boolean" ? String(v) : v.es));
    expect(dicen[0]).toMatch(/1 imagen/i);
    expect(dicen[1]).toMatch(/5 fotos/);
    expect(dicen[2]).toMatch(/10 fotos/);
    expect(dicen[3]).toMatch(/ilimitada/i);
  });

  it("ningún texto del sitio sigue prometiendo 15 fotos", () => {
    const todo = JSON.stringify([PRICING_PLANS, PLAN_COMPARISON, SEO_PAGES]);
    expect(todo).not.toMatch(/15 fotograf|15 fotos|15 photos|15 high-quality/i);
  });
});
