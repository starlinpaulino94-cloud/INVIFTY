import { beforeEach, describe, expect, it } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentType } from "react";
import { PORTFOLIO_ITEMS } from "../data/portfolioData";
import {
  SECCIONES_STUDIO,
  planDeMuestra,
  seccionesDeEstructura,
  tipoDeEstructura,
  type SeccionId,
} from "../data/estructuraInvitacion";
import { LanguageProvider } from "../context/LanguageContext";

/**
 * LAS MUESTRAS TRAEN LO MISMO QUE UNA INVITACIÓN DE STUDIO
 * =========================================================
 * Cada sección de una demo lleva `data-seccion="<id>"` con el id de Studio
 * (src/data/estructuraInvitacion.ts). Esta prueba renderiza cada demo, lee esas
 * marcas en el orden en que aparecen y exige que sean EXACTAMENTE las que
 * Studio dibujaría para ese plan y tipo de evento: ni una más, ni una menos,
 * y en su orden.
 *
 * Así lo que la tarjeta del catálogo anuncia (que sale de esas mismas
 * secciones) no puede separarse de lo que la demo enseña.
 */

type Demo = ComponentType<{ onBackToHome: () => void }>;

/** slug de la muestra → su componente (la tabla de rutas vive en App.tsx). */
const DEMOS: Record<string, () => Promise<{ default: Demo }>> = {
  "boda-camila-y-lucas": () => import("./BodaDemo"),
  "cumple-valeria-15": () => import("./CumpleDemo"),
  "gala-anual-vitrexi": () => import("./CorporateDemo"),
  "baby-shower-mateo": () => import("./BabyShowerDemo"),
  "bautizo-sofia-maria": () => import("./BautizoDemo"),
  "cumpleanos-50-roberto": () => import("./AdultCumpleDemo"),
  "bridal-shower-isabella": () => import("./BridalShowerDemo"),
  "grand-opening-boutique": () => import("./GrandOpeningDemo"),
  "boda-editorial-elena-gabriel": () => import("./EditorialBodaDemo"),
  "quince-celestial-amara": () => import("./QuinceCelestialDemo"),
  "neon-party-marcos-40": () => import("./NeonPartyDemo"),
  "summit-aurora-vitrexi": () => import("./AuroraSummitDemo"),
};

const IDS_VALIDOS = new Set<string>(SECCIONES_STUDIO.map((s) => s.id));

beforeEach(() => {
  localStorage.setItem("invifty_lang", "es");
});

/**
 * Renderiza la demo y, si arranca con un sobre cerrado, lo abre: lo que importa
 * es la invitación ya abierta. Devuelve las secciones en orden de aparición.
 */
async function seccionesQueDibuja(slug: string): Promise<string[]> {
  const { default: Demo } = await DEMOS[slug]();
  const { container } = render(
    <LanguageProvider>
      <Demo onBackToHome={() => {}} />
    </LanguageProvider>
  );

  const sobre = screen.queryByRole("button", { name: /abrir (la )?invitaci[oó]n|open (the )?invitation|toca para abrir|tap to open/i });
  if (sobre) {
    const user = userEvent.setup();
    await act(async () => {
      await user.click(sobre);
      await new Promise((r) => setTimeout(r, 4000));
    });
  }

  return [...container.querySelectorAll("[data-seccion]")].map((el) => el.getAttribute("data-seccion") ?? "");
}

describe("estructura de las muestras = estructura de Studio", () => {
  it("hay una demo registrada para cada muestra del catálogo, y al revés", () => {
    const delCatalogo = PORTFOLIO_ITEMS.map((i) => i.slug).sort();
    expect(Object.keys(DEMOS).sort()).toEqual(delCatalogo);
  });

  it("la regla sigue el orden y los planes de Studio", () => {
    expect(seccionesDeEstructura("premium", "general")).toEqual([
      "portada", "cuenta_regresiva", "historia", "detalles", "dress_code", "cronograma",
      "padrinos", "galeria", "regalos", "notas", "rsvp", "mensaje_final",
    ]);
    // Popular no trae itinerario ni regalos; la empresarial no trae vestimenta ni regalos.
    expect(seccionesDeEstructura("popular", "general")).not.toContain("cronograma");
    expect(seccionesDeEstructura("popular", "general")).not.toContain("regalos");
    expect(seccionesDeEstructura("premium", "empresarial")).not.toContain("dress_code");
    expect(seccionesDeEstructura("premium", "empresarial")).not.toContain("regalos");
  });

  for (const item of PORTFOLIO_ITEMS) {
    it(`«${item.title}» trae exactamente las secciones de Studio de su plan y evento`, async () => {
      const esperadas = seccionesDeEstructura(planDeMuestra(item.minimumPlan), tipoDeEstructura(item.category));
      const dibujadas = await seccionesQueDibuja(item.slug);

      const desconocidas = dibujadas.filter((id) => !IDS_VALIDOS.has(id));
      expect(desconocidas, `ids que Studio no tiene: ${desconocidas.join(", ")}`).toEqual([]);

      const repetidas = dibujadas.filter((id, i) => dibujadas.indexOf(id) !== i);
      expect(repetidas, `secciones repetidas: ${repetidas.join(", ")}`).toEqual([]);

      const sobran = dibujadas.filter((id) => !esperadas.includes(id as SeccionId));
      const faltan = esperadas.filter((id) => !dibujadas.includes(id));
      expect({ sobran, faltan }, `${item.slug}: sobran ${sobran.join(",") || "—"} · faltan ${faltan.join(",") || "—"}`).toEqual({
        sobran: [],
        faltan: [],
      });

      expect(dibujadas, `${item.slug}: el orden no es el de Studio`).toEqual(esperadas);
    }, 30000);
  }
});
