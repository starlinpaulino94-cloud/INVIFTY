import { describe, expect, it, beforeEach } from "vitest";
import { render } from "@testing-library/react";
import { LanguageProvider } from "../context/LanguageContext";
import { PRICING_PLANS } from "../data/pricingData";
import TermsPage from "./TermsPage";
import PrivacyPage from "./PrivacyPage";

/**
 * LOS TEXTOS LEGALES DICEN LO MISMO QUE EL SERVICIO
 * ==================================================
 * Términos y Privacidad se escribieron a mano y se desviaron del servicio real
 * (rondas de revisión, lo que guarda Studio…). Aquí se vigila lo que se puede
 * comprobar: que no contradigan los planes y que declaren lo que Studio guarda.
 */
function texto(Pagina: typeof TermsPage, lang: "es" | "en"): string {
  localStorage.setItem("invifty_lang", lang);
  const { container, unmount } = render(
    <LanguageProvider>
      <Pagina onBackToHome={() => {}} />
    </LanguageProvider>
  );
  const t = container.textContent ?? "";
  unmount();
  return t.replace(/\s+/g, " ");
}

beforeEach(() => localStorage.clear());

describe("Términos del servicio", () => {
  it("declaran las rondas de revisión de cada plan, tomadas de los precios", () => {
    const es = texto(TermsPage, "es");
    const en = texto(TermsPage, "en");
    const r = (id: string) => PRICING_PLANS.find((p) => p.id === id)!.revisions;
    expect(es).toContain(`Esencial ${r("esencial")}, Popular ${r("popular")}, Premium ${r("premium")} y A medida ${r("a-medida")}`);
    expect(en).toContain(`Essential ${r("esencial")}, Popular ${r("popular")}, Premium ${r("premium")} and Custom ${r("a-medida")}`);
  });

  it("no prometen un método de pago que la web tiene pausado", () => {
    expect(texto(TermsPage, "es")).not.toMatch(/paypal/i);
  });
});

describe("Política de privacidad", () => {
  it("declara lo que guarda Studio: datos del evento, invitados, visitas y proveedores", () => {
    const es = texto(PrivacyPage, "es");
    expect(es).toMatch(/Invifty Studio/);
    expect(es).toMatch(/Confirmaciones de tus invitados/);
    expect(es).toMatch(/Visitas a tu invitación/);
    expect(es).toMatch(/Supabase/);
    expect(es).toMatch(/Vercel/);
    expect(es).toMatch(/copias de seguridad/);
    const en = texto(PrivacyPage, "en");
    expect(en).toMatch(/Invifty Studio/);
    expect(en).toMatch(/guests.{1,3} RSVPs/);
    expect(en).toMatch(/Visits to your invitation/);
    expect(en).toMatch(/Supabase/);
    expect(en).toMatch(/backups/);
  });

  it("la fecha de actualización es la misma en español e inglés", () => {
    expect(texto(PrivacyPage, "es")).toContain("Diciembre 2026");
    expect(texto(PrivacyPage, "en")).toContain("December 2026");
    expect(texto(TermsPage, "es")).toContain("Diciembre 2026");
    expect(texto(TermsPage, "en")).toContain("December 2026");
  });
});
