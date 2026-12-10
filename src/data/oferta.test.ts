import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PRICING_EXTRAS, PRICING_PLANS } from "./pricingData";
import { SEO_PAGES } from "./seoPages";
import { formatDOP, precioAnunciado, textoDePrecio } from "../utils/price";

/**
 * LA OFERTA DE LOS PLANES
 * =======================
 * Decisión comercial (2026-12-09): sin fecha de vencimiento, Esencial RD$690,
 * Popular RD$1,190 y Premium RD$1,690. A medida no tiene oferta («desde RD$6,500»).
 * El precio sale de `offerPriceDOP`; estas pruebas vigilan que ningún texto del sitio
 * (tarjeta, mensajes de WhatsApp, buscadores) cuente otra cosa.
 */
const plan = (id: string) => PRICING_PLANS.find((p) => p.id === id)!;

describe("oferta de los planes", () => {
  it("los precios de oferta son los acordados", () => {
    expect(plan("esencial").offerPriceDOP).toBe(690);
    expect(plan("popular").offerPriceDOP).toBe(1190);
    expect(plan("premium").offerPriceDOP).toBe(1690);
    expect(plan("a-medida").offerPriceDOP).toBeUndefined();
  });

  it("la oferta siempre es menor que el precio regular", () => {
    for (const p of PRICING_PLANS.filter((x) => x.offerPriceDOP !== undefined)) {
      expect(p.offerPriceDOP!, p.id).toBeLessThan(p.priceDOP);
    }
  });

  it("el precio anunciado sale de la oferta, con el regular tachado", () => {
    expect(formatDOP(1690)).toBe("RD$1,690");
    expect(precioAnunciado(plan("esencial"))).toMatchObject({ principal: "RD$690", regular: "RD$1,200", enOferta: true });
    expect(precioAnunciado(plan("popular"))).toMatchObject({ principal: "RD$1,190", regular: "RD$2,500", enOferta: true });
    expect(precioAnunciado(plan("premium"))).toMatchObject({ principal: "RD$1,690", regular: "RD$4,000", enOferta: true });
  });

  it("A medida va en pesos, «desde», sin oferta", () => {
    expect(precioAnunciado(plan("a-medida"))).toMatchObject({ principal: "RD$6,500", enOferta: false, desde: true });
    expect(precioAnunciado(plan("a-medida")).regular).toBeUndefined();
    expect(textoDePrecio(plan("a-medida"), true)).toBe("Desde RD$6,500");
    expect(textoDePrecio(plan("a-medida"), false)).toBe("From RD$6,500");
  });

  it("los extras van en pesos, con los mismos montos que cobra Studio", () => {
    const monto = (id: string) => PRICING_EXTRAS.find((e) => e.id === id)!.priceDOP;
    expect(monto("entrega-express")).toBe(1500);
    expect(monto("bilingue")).toBe(900);
    expect(monto("galeria-extra")).toBe(900);
  });

  it("no queda ningún precio en dólares en la página: ni en las tarjetas ni en los textos", () => {
    const html = readFileSync(join(process.cwd(), "index.html"), "utf8");
    expect(html).not.toMatch(/"priceCurrency": "USD"/);
    expect(html).toMatch(/"name": "Plan A medida", "price": "6500", "priceCurrency": "DOP"/);
    const texto = JSON.stringify([PRICING_PLANS.map((p) => precioAnunciado(p).principal), SEO_PAGES]);
    expect(texto).not.toMatch(/\$\d+\s?USD|USD \/|US dollars|dólares/i);
  });

  it("los mensajes de WhatsApp dicen el precio de oferta", () => {
    expect(textoDePrecio(plan("popular"), true)).toBe("RD$1,190 (oferta)");
    expect(textoDePrecio(plan("popular"), false)).toBe("RD$1,190 (offer)");
  });

  it("los textos de buscadores y los datos estructurados no contradicen la oferta", () => {
    const seo = JSON.stringify(SEO_PAGES);
    for (const monto of ["RD$690", "RD$1,190", "RD$1,690"]) expect(seo, monto).toContain(monto);
    // Ya no se anuncian los dólares de antes para estos tres planes.
    expect(seo).not.toMatch(/\$25 USD|\$49 USD|\$79 USD/);
    const html = readFileSync(join(process.cwd(), "index.html"), "utf8");
    expect(html).toMatch(/"name": "Plan Esencial", "price": "690", "priceCurrency": "DOP"/);
    expect(html).toMatch(/"name": "Plan Popular", "price": "1190", "priceCurrency": "DOP"/);
    expect(html).toMatch(/"name": "Plan Premium", "price": "1690", "priceCurrency": "DOP"/);
    expect(html).not.toMatch(/"price": "(25|49|79)", "priceCurrency": "USD"/);
  });

  it("la oferta no anuncia una urgencia que no existe (sin cuenta regresiva ni «últimos días»)", () => {
    const texto = JSON.stringify([PRICING_PLANS, SEO_PAGES]);
    expect(texto).not.toMatch(/últimos d[ií]as|solo por hoy|hasta agotar|quedan \d+|ends? (today|soon)/i);
  });
});
