import { describe, expect, it, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LanguageProvider } from "../context/LanguageContext";
import { SelectionProvider } from "../context/SelectionContext";
import { getCatalogDemos } from "../services/demos";
import PortfolioSection from "./PortfolioSection";

/**
 * «COTIZAR AHORA» EN CADA PLANTILLA
 * =================================
 * Las tarjetas del catálogo no muestran precio: llevan un botón que abre WhatsApp
 * directo, con el nombre de la plantilla en el mensaje.
 */
beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("invifty_lang", "es");
});

function dibujar() {
  return render(
    <LanguageProvider>
      <SelectionProvider>
        <PortfolioSection onNavigateDemo={() => {}} />
      </SelectionProvider>
    </LanguageProvider>
  );
}

describe("catálogo: cotizar en vez de precio", () => {
  it("cada plantilla tiene «Cotizar ahora», que abre WhatsApp con su nombre", async () => {
    const user = userEvent.setup();
    const { container } = dibujar();
    await user.click(screen.getByRole("button", { name: /ver todas las muestras/i }));

    const demos = getCatalogDemos();
    const botones = container.querySelectorAll<HTMLAnchorElement>("a[data-cotizar-plantilla]");
    expect(botones.length).toBe(demos.length);
    botones.forEach((a, i) => {
      expect(a.textContent, demos[i].id).toMatch(/cotizar ahora/i);
      const url = new URL(a.href);
      expect(url.hostname, demos[i].id).toBe("wa.me");
      expect(url.searchParams.get("text"), demos[i].id).toContain(demos[i].title);
      expect(a.target).toBe("_blank");
      expect(a.rel).toContain("noopener");
    });
  });

  it("las tarjetas no muestran ningún precio", async () => {
    const user = userEvent.setup();
    const { container } = dibujar();
    await user.click(screen.getByRole("button", { name: /ver todas las muestras/i }));
    expect(container.querySelectorAll("[data-precio-plantilla]").length).toBe(0);
    expect(container.textContent).not.toMatch(/\$\s?\d+/);
    expect(container.textContent).not.toMatch(/se vende en el plan/i);
  });
});
