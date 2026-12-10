import { describe, expect, it, beforeEach } from "vitest";
import { render } from "@testing-library/react";
import { LanguageProvider } from "../context/LanguageContext";
import { SelectionProvider } from "../context/SelectionContext";
import { CLIENT_REVIEWS } from "../data/reviewsData";
import { PLANTILLAS_STUDIO } from "../data/plantillasStudio";
import DemoSelector from "./DemoSelector";
import PricingSection from "./PricingSection";
import ReviewsSection from "./ReviewsSection";
import TrustSection from "./TrustSection";

/**
 * TEXTOS QUE QUITAN VALOR
 * =======================
 * Textos que no le dicen nada al cliente o que le restan valor al producto:
 * la nota de monedas encima de la oferta, «Exploración: ~2 min» en cada demo,
 * «Invifty Studio» en las plantillas, la frase que compara el plan Popular con
 * «funciones de control avanzado» y el aviso de «todavía no hay reseñas».
 * Esta prueba impide que vuelvan sin que alguien lo decida.
 */
beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("invifty_lang", "es");
});

function dibujar(ui: React.ReactElement) {
  return render(
    <LanguageProvider>
      <SelectionProvider>{ui}</SelectionProvider>
    </LanguageProvider>
  );
}

describe("textos que no van en la página", () => {
  it("los planes no llevan la nota de monedas ni de forma de pago encima de la oferta", () => {
    const { container } = dibujar(<PricingSection />);
    const texto = container.textContent ?? "";
    expect(texto).not.toMatch(/en pesos dominicanos \(RD\$\)/i);
    expect(texto).not.toMatch(/los extras en dólares/i);
    expect(texto).not.toMatch(/sin pagar por funciones de control avanzado/i);
    // La oferta sigue en las tarjetas (precio de oferta y el regular tachado), sin el cuadro aparte.
    expect(container.querySelector("[data-oferta-planes]")).toBeNull();
    expect(container.querySelector("[data-precio-plan='esencial']")?.textContent).toBe("RD$690");
    expect(container.querySelectorAll("[data-precio-regular]").length).toBe(3);
  });

  it("las demos no dicen «Exploración: ~2 min»", () => {
    const { container } = dibujar(<DemoSelector onNavigateDemo={() => {}} />);
    expect(container.textContent).not.toMatch(/exploraci[oó]n/i);
  });

  it("las plantillas principales no llevan «Invifty Studio» en su subtítulo", () => {
    for (const p of PLANTILLAS_STUDIO) expect(p.subtitle, p.id).not.toMatch(/studio/i);
  });

  it("sin reseñas publicadas, la sección de reseñas no se dibuja ni anuncia que está vacía", () => {
    expect(CLIENT_REVIEWS.length).toBe(0);
    const { container } = dibujar(<ReviewsSection />);
    expect(container.querySelector("#resenas")).toBeNull();
    expect(container.textContent ?? "").not.toMatch(/todav[ií]a no hay rese[ñn]as|no published reviews/i);
  });

  it("los compromisos no mandan a una sección de reseñas vacía", () => {
    const { container } = dibujar(<TrustSection />);
    expect(container.querySelector("a[href='#resenas']")).toBeNull();
  });
});
