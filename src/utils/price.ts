import { PricingPlan } from "../types";

/**
 * EL PRECIO QUE SE ANUNCIA DE UN PLAN
 * ===================================
 * Esencial, Popular y Premium están en OFERTA, en pesos dominicanos y sin fecha de
 * vencimiento (`offerPriceDOP`). Todo lugar que nombre el precio de un plan (tarjeta,
 * tabla, mensajes de WhatsApp, buscadores) sale de aquí, para que no se contradigan.
 * A medida no tiene oferta: su precio de lista en pesos, «desde». Todo el sitio habla en
 * pesos (RD$): ya no se anuncian dólares en ningún plan ni extra.
 */

/** «RD$1,190» (siempre con coma de miles, como se escribe el precio). */
export function formatDOP(monto: number): string {
  return `RD$${monto.toLocaleString("en-US")}`;
}

export interface PrecioAnunciado {
  /** Lo que se muestra grande: «RD$690». */
  principal: string;
  /** El precio regular, tachado, solo si hay oferta: «RD$1,200». */
  regular?: string;
  enOferta: boolean;
  /** «Desde» para los planes que se cotizan. */
  desde: boolean;
}

export function precioAnunciado(plan: PricingPlan): PrecioAnunciado {
  if (plan.offerPriceDOP !== undefined) {
    return { principal: formatDOP(plan.offerPriceDOP), regular: formatDOP(plan.priceDOP), enOferta: true, desde: false };
  }
  // Sin oferta (A medida): su precio de lista en pesos, «desde».
  return { principal: formatDOP(plan.priceDOP), enOferta: false, desde: plan.isCustom === true };
}

/** El precio en una frase, para los mensajes de WhatsApp: «RD$690 (oferta)» / «Desde RD$6,500». */
export function textoDePrecio(plan: PricingPlan, isEs: boolean): string {
  const p = precioAnunciado(plan);
  if (p.enOferta) return `${p.principal} (${isEs ? "oferta" : "offer"})`;
  return `${p.desde ? (isEs ? "Desde " : "From ") : ""}${p.principal}`;
}
