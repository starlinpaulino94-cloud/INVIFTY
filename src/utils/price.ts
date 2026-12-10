import { PricingExtra, PricingPlan } from "../types";

/**
 * EL PRECIO QUE SE ANUNCIA
 * ========================
 * La página habla en la moneda de quien la lee: en ESPAÑOL, pesos dominicanos (RD$); en
 * INGLÉS, dólares (USD). Todo lugar que nombre un precio (tarjeta, tabla, extras, mensajes de
 * WhatsApp, buscadores) sale de aquí, para que no se contradigan.
 *
 * Esencial, Popular y Premium están en OFERTA, sin fecha de vencimiento (`offerPriceDOP` /
 * `offerPriceUSD`); su precio regular queda en `priceDOP` / `priceUSD`. A medida no tiene oferta:
 * su precio de lista, «desde».
 */

/** «RD$1,190» (siempre con coma de miles, como se escribe el precio). */
export function formatDOP(monto: number): string {
  return `RD$${monto.toLocaleString("en-US")}`;
}

/** «$24 USD». */
export function formatUSD(monto: number): string {
  return `$${monto.toLocaleString("en-US")} USD`;
}

export interface PrecioAnunciado {
  /** Lo que se muestra grande: «RD$690» en español, «$14 USD» en inglés. */
  principal: string;
  /** El precio regular, tachado, solo si hay oferta: «RD$1,200» / «$25 USD». */
  regular?: string;
  enOferta: boolean;
  /** «Desde» para los planes que se cotizan. */
  desde: boolean;
}

export function precioAnunciado(plan: PricingPlan, isEs: boolean): PrecioAnunciado {
  const moneda = isEs ? formatDOP : formatUSD;
  const lista = isEs ? plan.priceDOP : plan.priceUSD;
  const oferta = isEs ? plan.offerPriceDOP : plan.offerPriceUSD;
  if (oferta !== undefined) {
    return { principal: moneda(oferta), regular: moneda(lista), enOferta: true, desde: false };
  }
  return { principal: moneda(lista), enOferta: false, desde: plan.isCustom === true };
}

/** El precio en una frase, para los mensajes de WhatsApp: «RD$690 (oferta)» / «$14 USD (offer)». */
export function textoDePrecio(plan: PricingPlan, isEs: boolean): string {
  const p = precioAnunciado(plan, isEs);
  if (p.enOferta) return `${p.principal} (${isEs ? "oferta" : "offer"})`;
  return `${p.desde ? (isEs ? "Desde " : "From ") : ""}${p.principal}`;
}

/** El precio de un extra: «+RD$1,500» / «+$25 USD». */
export function precioDeExtra(extra: PricingExtra, isEs: boolean): string {
  return `+${isEs ? formatDOP(extra.priceDOP) : formatUSD(extra.priceUSD)}`;
}
