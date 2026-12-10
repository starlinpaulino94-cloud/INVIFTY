import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PRICING_EXTRAS, PRICING_PLANS } from "./pricingData";
import { SEO_PAGES } from "./seoPages";
import { formatDOP, formatUSD, precioAnunciado, precioDeExtra, textoDePrecio } from "../utils/price";

/**
 * LA OFERTA DE LOS PLANES, EN LA MONEDA DE QUIEN LEE
 * ==================================================
 * Decisión comercial (2026-12-09): sin fecha de vencimiento, Esencial RD$690,
 * Popular RD$1,190 y Premium RD$1,690; A medida «desde RD$6,500», sin oferta.
 * La página en ESPAÑOL habla en pesos; en INGLÉS, en dólares (los mismos montos que Studio:
 * oferta $14 / $24 / $34 USD; regular $25 / $49 / $79; A medida $129).
 * El precio sale de `utils/price.ts`; estas pruebas vigilan que ningún texto del sitio
 * (tarjeta, mensajes de WhatsApp, buscadores) cuente otra cosa.
 */
const plan = (id: string) => PRICING_PLANS.find((p) => p.id === id)!;
const extra = (id: string) => PRICING_EXTRAS.find((e) => e.id === id)!;

describe("oferta de los planes", () => {
  it("los precios de oferta son los acordados, en pesos y en dólares", () => {
    expect(plan("esencial").offerPriceDOP).toBe(690);
    expect(plan("popular").offerPriceDOP).toBe(1190);
    expect(plan("premium").offerPriceDOP).toBe(1690);
    expect(plan("esencial").offerPriceUSD).toBe(14);
    expect(plan("popular").offerPriceUSD).toBe(24);
    expect(plan("premium").offerPriceUSD).toBe(34);
    expect(plan("a-medida").offerPriceDOP).toBeUndefined();
    expect(plan("a-medida").offerPriceUSD).toBeUndefined();
  });

  it("la oferta siempre es menor que el precio regular, en las dos monedas", () => {
    for (const p of PRICING_PLANS.filter((x) => x.offerPriceDOP !== undefined)) {
      expect(p.offerPriceDOP!, p.id).toBeLessThan(p.priceDOP);
      expect(p.offerPriceUSD!, p.id).toBeLessThan(p.priceUSD);
    }
  });

  it("en español: pesos, con el precio regular tachado", () => {
    expect(formatDOP(1690)).toBe("RD$1,690");
    expect(precioAnunciado(plan("esencial"), true)).toMatchObject({ principal: "RD$690", regular: "RD$1,200", enOferta: true });
    expect(precioAnunciado(plan("popular"), true)).toMatchObject({ principal: "RD$1,190", regular: "RD$2,500", enOferta: true });
    expect(precioAnunciado(plan("premium"), true)).toMatchObject({ principal: "RD$1,690", regular: "RD$4,000", enOferta: true });
  });

  it("en inglés: dólares, con el precio regular tachado", () => {
    expect(formatUSD(129)).toBe("$129 USD");
    expect(precioAnunciado(plan("esencial"), false)).toMatchObject({ principal: "$14 USD", regular: "$25 USD", enOferta: true });
    expect(precioAnunciado(plan("popular"), false)).toMatchObject({ principal: "$24 USD", regular: "$49 USD", enOferta: true });
    expect(precioAnunciado(plan("premium"), false)).toMatchObject({ principal: "$34 USD", regular: "$79 USD", enOferta: true });
  });

  it("A medida no lleva precio: «Cotización personalizada», se cotiza por WhatsApp", () => {
    expect(precioAnunciado(plan("a-medida"), true)).toMatchObject({ principal: "Cotización personalizada", aCotizar: true, enOferta: false });
    expect(precioAnunciado(plan("a-medida"), false)).toMatchObject({ principal: "Custom quote", aCotizar: true, enOferta: false });
    expect(precioAnunciado(plan("a-medida"), true).regular).toBeUndefined();
    expect(textoDePrecio(plan("a-medida"), true)).toBe("Cotización personalizada");
    expect(textoDePrecio(plan("a-medida"), false)).toBe("Custom quote");
    // Los otros tres sí llevan precio.
    for (const id of ["esencial", "popular", "premium"]) expect(precioAnunciado(plan(id), true).aCotizar, id).toBe(false);
  });

  it("los extras: pesos en español, dólares en inglés", () => {
    expect(precioDeExtra(extra("entrega-express"), true)).toBe("+RD$1,500");
    expect(precioDeExtra(extra("bilingue"), true)).toBe("+RD$900");
    expect(precioDeExtra(extra("galeria-extra"), true)).toBe("+RD$900");
    expect(precioDeExtra(extra("entrega-express"), false)).toBe("+$25 USD");
    expect(precioDeExtra(extra("bilingue"), false)).toBe("+$15 USD");
    expect(precioDeExtra(extra("galeria-extra"), false)).toBe("+$15 USD");
  });

  it("los mensajes de WhatsApp dicen el precio de oferta en el idioma", () => {
    expect(textoDePrecio(plan("popular"), true)).toBe("RD$1,190 (oferta)");
    expect(textoDePrecio(plan("popular"), false)).toBe("$24 USD (offer)");
  });

  it("el texto en español no menciona dólares; el de inglés no menciona pesos", () => {
    for (const p of SEO_PAGES) {
      const faq = JSON.stringify(p.faqs ?? []);
      const es = JSON.stringify(
        (p.faqs ?? []).map((f: { a: { es: string } }) => f.a.es),
      );
      const en = JSON.stringify(
        (p.faqs ?? []).map((f: { a: { en: string } }) => f.a.en),
      );
      expect(faq.length).toBeGreaterThan(0);
      expect(es, p.path).not.toMatch(/\$\d+\s?USD|US dollars|dólares/i);
      expect(en, p.path).not.toMatch(/RD\$|pesos/i);
    }
  });

  it("los textos de buscadores dicen la oferta en cada idioma", () => {
    const seo = JSON.stringify(SEO_PAGES);
    for (const monto of ["RD$690", "RD$1,190", "RD$1,690"]) expect(seo, monto).toContain(monto);
    for (const monto of ["$14 USD", "$24 USD", "$34 USD"]) expect(seo, monto).toContain(monto);
    // A medida no lleva precio en ningún texto de buscadores.
    expect(seo).not.toMatch(/RD\$6,500|\$129 USD/);
    expect(seo).toMatch(/se cotiza por WhatsApp/);
    expect(seo).toMatch(/quoted over WhatsApp/);
    // Ya no se anuncian los dólares de antes (regulares) como si fueran el precio.
    expect(seo).not.toMatch(/\$25 USD|\$49 USD|\$79 USD/);
  });

  it("los datos estructurados (JSON-LD) quedan en pesos: no dependen del idioma", () => {
    const html = readFileSync(join(process.cwd(), "index.html"), "utf8");
    expect(html).toMatch(/"name": "Plan Esencial", "price": "690", "priceCurrency": "DOP"/);
    expect(html).toMatch(/"name": "Plan Popular", "price": "1190", "priceCurrency": "DOP"/);
    expect(html).toMatch(/"name": "Plan Premium", "price": "1690", "priceCurrency": "DOP"/);
    // A medida figura sin precio (cotización personalizada).
    expect(html).toMatch(/"name": "Plan A medida \(cotización personalizada\)", "url"/);
    expect(html).not.toMatch(/"price": "6500"|"price": "129"/);
    expect(html).not.toMatch(/"priceCurrency": "USD"/);
  });

  it("la oferta no anuncia una urgencia que no existe (sin cuenta regresiva ni «últimos días»)", () => {
    const texto = JSON.stringify([PRICING_PLANS, SEO_PAGES]);
    expect(texto).not.toMatch(/últimos d[ií]as|solo por hoy|hasta agotar|quedan \d+|ends? (today|soon)/i);
  });
});
