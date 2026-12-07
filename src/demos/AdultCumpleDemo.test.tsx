import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdultCumpleDemo from "./AdultCumpleDemo";
import { LanguageProvider } from "../context/LanguageContext";

function renderDemo() {
  return render(
    <LanguageProvider>
      <AdultCumpleDemo onBackToHome={() => {}} />
    </LanguageProvider>
  );
}

beforeEach(() => {
  localStorage.setItem("invifty_lang", "es");
  // jsdom no implementa la Web Audio API. Sin este doble, `toggleMusic` lanza,
  // se traga el error y la música nunca cambia de estado.
  vi.stubGlobal(
    "AudioContext",
    class {
      currentTime = 0;
      destination = {};
      createOscillator() {
        return { type: "", frequency: { setValueAtTime() {} }, connect() {}, start() {} };
      }
      createGain() {
        return { gain: { setValueAtTime() {} }, connect() {} };
      }
      close() {}
    }
  );
});

describe("muestra · 50 años de Roberto", () => {
  it("renderiza las secciones de Studio de un plan Popular, sin programa, regalos ni muro", () => {
    const { container } = renderDemo();
    const ids = [...container.querySelectorAll("[data-seccion]")].map((el) => el.getAttribute("data-seccion"));
    expect(ids).toEqual([
      "portada", "cuenta_regresiva", "historia", "detalles", "dress_code",
      "padrinos", "galeria", "notas", "rsvp", "mensaje_final",
    ]);
    // Lo que Studio no trae en Popular (o no trae nunca) ya no existe.
    for (const id of ["programa", "muro"]) {
      expect(container.querySelector(`#${id}`), `sobra la sección #${id}`).toBeNull();
    }
  });

  it("no deja ningún enlace del menú apuntando a una sección inexistente", () => {
    const { container } = renderDemo();
    const nav = container.querySelector("nav");
    expect(nav).not.toBeNull();

    const labels = within(nav as HTMLElement)
      .getAllByRole("button")
      .map((b) => b.textContent?.trim());

    expect(labels).not.toContain("Muro de Brindis");
    expect(labels).not.toContain("Programa");
    expect(labels).toContain("Corte de Honor");
    expect(labels).toContain("Avisos");

    // Cada botón del menú (salvo RSVP, que también existe) lleva a una sección real.
    const scrolled: string[] = [];
    const spy = vi.fn(function (this: Element) {
      scrolled.push(this.id);
    });
    Element.prototype.scrollIntoView = spy as unknown as typeof Element.prototype.scrollIntoView;
    for (const button of within(nav as HTMLElement).getAllByRole("button")) button.click();
    expect(spy).toHaveBeenCalledTimes(labels.length);
    expect(scrolled.every((id) => id !== "")).toBe(true);
  });

  it("ofrece guardar la fecha en Google Calendar y en Apple/Outlook dentro de la cuenta regresiva", () => {
    const { container } = renderDemo();
    const bloque = container.querySelector('[data-seccion="cuenta_regresiva"]') as HTMLElement;
    expect(bloque).not.toBeNull();
    expect(within(bloque).getByRole("link", { name: /google calendar/i })).toHaveAttribute(
      "href",
      expect.stringContaining("calendar.google.com")
    );
    expect(within(bloque).getByRole("button", { name: /apple \/ outlook/i })).toBeInTheDocument();
  });

  it("el lugar trae Google Maps, Waze y copiar la dirección", () => {
    const { container } = renderDemo();
    const bloque = container.querySelector('[data-seccion="detalles"]') as HTMLElement;
    expect(within(bloque).getByRole("link", { name: /google maps/i })).toBeInTheDocument();
    expect(within(bloque).getByRole("link", { name: /waze/i })).toBeInTheDocument();
    expect(within(bloque).getByRole("button", { name: /copiar dirección/i })).toBeInTheDocument();
  });

  it("la corte de honor muestra a cada persona con su rol", () => {
    const { container } = renderDemo();
    const bloque = container.querySelector('[data-seccion="padrinos"]') as HTMLElement;
    expect(within(bloque).getByText("Isabel Reyes")).toBeInTheDocument();
    expect(within(bloque).getByText(/esposa y compañera/i)).toBeInTheDocument();
  });

  it("arranca con la música apagada y permite encenderla", async () => {
    const user = userEvent.setup();
    renderDemo();

    const play = screen.getByRole("button", { name: /reproducir la música/i });
    expect(play).toHaveAttribute("aria-pressed", "false");
    await user.click(play);
    expect(screen.getByRole("button", { name: /silenciar la música/i })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
  });

  it("recoge en el RSVP todos los datos que el mensaje de WhatsApp envía", async () => {
    // Antes el formulario sólo pedía nombre y asistencia, pero el mensaje
    // incluía acompañantes y menú con valores fijos que el invitado nunca elegía.
    const user = userEvent.setup();
    const open = vi.spyOn(window, "open").mockImplementation(() => null);
    renderDemo();

    await user.type(screen.getByLabelText(/nombre completo/i), "Familia Bermúdez");
    await user.selectOptions(screen.getByLabelText(/nº de personas/i), "3");
    await user.selectOptions(screen.getByLabelText(/preferencia de menú/i), "Opción vegetariana");
    await user.type(screen.getByLabelText(/alergias o notas/i), "Sin mariscos");
    await user.type(screen.getByLabelText(/pide una canción/i), "Bachata Rosa");

    await user.click(screen.getByRole("button", { name: /enviar confirmación/i }));

    expect(open).toHaveBeenCalledTimes(1);
    const message = decodeURIComponent(String(open.mock.calls[0][0]));
    expect(message).toContain("Familia Bermúdez");
    expect(message).toContain("3");
    expect(message).toContain("Opción vegetariana");
    expect(message).toContain("Sin mariscos");
    expect(message).toContain("Bachata Rosa");
  });

  it("permite ampliar una fotografía de la galería y cerrarla con Escape", async () => {
    const user = userEvent.setup();
    renderDemo();

    await user.click(screen.getByRole("button", { name: /ampliar fotografía 1/i }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("ofrece volver a Invifty y pedir un diseño similar", () => {
    renderDemo();
    expect(screen.getByRole("button", { name: /volver/i })).toBeInTheDocument();
    expect(screen.getAllByRole("link").some((a) => a.getAttribute("href")?.includes("wa.me"))).toBe(
      true
    );
  });

  it("traduce la invitación al inglés", async () => {
    const user = userEvent.setup();
    renderDemo();

    await user.click(screen.getByRole("button", { name: /^EN$/ }));
    expect(screen.getByText(/Half a century in six moments/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /honor court/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /notices for guests/i })).toBeInTheDocument();
  });
});
