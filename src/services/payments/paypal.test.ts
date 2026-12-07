import { describe, expect, it } from "vitest";
import { PRICING_PLANS } from "../../data/pricingData";
import {
  PAYPAL_PAYMENT_LINKS,
  buildPaymentLinkUrl,
  getPaymentLinkId,
  hasOnlinePayment,
} from "./paypal";

describe("pago en línea con PayPal (pausado por ahora)", () => {
  it("ningún plan se cobra en línea: el cliente escribe por WhatsApp", () => {
    expect(Object.keys(PAYPAL_PAYMENT_LINKS)).toEqual([]);
    for (const plan of PRICING_PLANS) {
      expect(getPaymentLinkId(plan.id), `"${plan.id}" no debe tener enlace`).toBeUndefined();
      expect(hasOnlinePayment(plan.id), `"${plan.id}" no debe mostrar botón de pago`).toBe(false);
    }
  });

  it("un plan desconocido tampoco ofrece pago en línea", () => {
    expect(getPaymentLinkId("no-existe")).toBeUndefined();
    expect(hasOnlinePayment("no-existe")).toBe(false);
  });

  // Lo de abajo no depende de qué enlaces haya: sigue valiendo al reactivar el pago.
  it("cada enlace configurado (si lo hubiera) pertenece a un plan que existe en el catálogo", () => {
    const ids = PRICING_PLANS.map((plan) => plan.id);
    for (const planId of Object.keys(PAYPAL_PAYMENT_LINKS)) {
      expect(ids, `el plan "${planId}" no existe en pricingData`).toContain(planId);
    }
  });

  it("ningún enlace se reutiliza para dos planes", () => {
    const codigos = Object.values(PAYPAL_PAYMENT_LINKS);
    expect(new Set(codigos).size).toBe(codigos.length);
  });

  it("la dirección de pago se arma con el código codificado", () => {
    expect(buildPaymentLinkUrl("ABC123")).toBe("https://www.paypal.com/ncp/payment/ABC123");
    expect(buildPaymentLinkUrl("A/B ?")).toBe("https://www.paypal.com/ncp/payment/A%2FB%20%3F");
  });
});
