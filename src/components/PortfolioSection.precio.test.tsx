import { describe, expect, it, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LanguageProvider } from "../context/LanguageContext";
import { SelectionProvider } from "../context/SelectionContext";
import { PRICING_PLANS } from "../data/pricingData";
import { getCatalogDemos, precioDeDemo } from "../services/demos";
import PortfolioSection from "./PortfolioSection";

/**
 * TODA PLANTILLA TRAE SU PRECIO
 * =============================
 * Al terminar de ver una plantilla, el cliente tiene que saber cuánto cuesta. El
 * precio sale del plan en que se vende (`minimumPlan` → `PRICING_PLANS`).
 */
beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("invifty_lang", "es");
});

describe("precio de cada plantilla", () => {
  it("toda plantilla del catálogo se vende en un plan que existe y tiene precio", () => {
    const demos = getCatalogDemos();
    expect(demos.length).toBeGreaterThan(0);
    for (const demo of demos) {
      const precio = precioDeDemo(demo);
      expect(precio, `${demo.id}: sin plan o con un plan que no existe (${demo.minimumPlan})`).toBeDefined();
      expect(precio!.priceUSD, demo.id).toBeGreaterThan(0);
      expect(precio!.priceUSD, demo.id).toBe(PRICING_PLANS.find((p) => p.id === demo.minimumPlan)!.priceUSD);
    }
  });

  it("cada tarjeta del catálogo (con «Ver todas») muestra el plan y el precio", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <LanguageProvider>
        <SelectionProvider>
          <PortfolioSection onNavigateDemo={() => {}} />
        </SelectionProvider>
      </LanguageProvider>
    );
    await user.click(screen.getByRole("button", { name: /ver todas las muestras/i }));
    const demos = getCatalogDemos();
    const bloques = container.querySelectorAll("[data-precio-plantilla]");
    expect(bloques.length).toBe(demos.length);
    bloques.forEach((bloque, i) => {
      const precio = precioDeDemo(demos[i])!;
      const dentro = within(bloque as HTMLElement);
      expect(dentro.getByText(`$${precio.priceUSD.toLocaleString()}`), demos[i].id).toBeTruthy();
      expect(dentro.getByText(precio.planName.es), demos[i].id).toBeTruthy();
    });
  });
});
