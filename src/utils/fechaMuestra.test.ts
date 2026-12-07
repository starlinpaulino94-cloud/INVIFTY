import { describe, expect, it } from "vitest";
import {
  construirIcs,
  diaYMes,
  enlaceGoogleCalendar,
  fechaCompleta,
  fechaDeMuestra,
  fechaLarga,
  partesFecha,
  selloUtc,
  sumarDias,
  urlIcs,
} from "./fechaMuestra";

// Lunes 7 de diciembre de 2026, 11:00 AM en República Dominicana.
const HOY = new Date("2026-12-07T15:00:00Z");

describe("fechaDeMuestra", () => {
  it("cae en el día de la semana pedido, a la hora dominicana pedida", () => {
    // 120 días después es martes 6 de abril de 2027; el sábado siguiente es el 10.
    const d = fechaDeMuestra({ minDias: 120, diaSemana: 6, hora: "16:30" }, HOY);
    expect(d.toISOString()).toBe("2027-04-10T20:30:00.000Z"); // 16:30 en UTC−4
    expect(partesFecha(d, "es").diaSemana).toBe("sábado");
    expect(partesFecha(d, "es").hora24).toBe("16:30");
  });

  it("sin día de la semana, cae justo a `minDias`", () => {
    const d = fechaDeMuestra({ minDias: 10, hora: "09:00" }, HOY);
    expect(d.toISOString()).toBe("2026-12-17T13:00:00.000Z");
  });

  it("nunca queda en el pasado ni más cerca que `minDias`, sea cual sea el «hoy»", () => {
    for (let i = 0; i < 400; i += 7) {
      const hoy = new Date(HOY.getTime() + i * 86_400_000 + (i % 24) * 3_600_000);
      for (const diaSemana of [0, 3, 6]) {
        const d = fechaDeMuestra({ minDias: 45, diaSemana, hora: "19:00" }, hoy);
        expect(d.getTime(), `hoy=${hoy.toISOString()}`).toBeGreaterThan(hoy.getTime() + 44 * 86_400_000);
        expect(d.getTime()).toBeLessThan(hoy.getTime() + (45 + 7) * 86_400_000);
        expect(partesFecha(d, "en").diaSemana).toBe(["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][diaSemana]);
      }
    }
  });

  it("usa el día de HOY en República Dominicana, no el de UTC", () => {
    // 01:00 UTC del 8 de diciembre todavía es el 7 en Santo Domingo (UTC−4).
    const tarde = new Date("2026-12-08T01:00:00Z");
    const d = fechaDeMuestra({ minDias: 0, hora: "12:00" }, tarde);
    expect(d.toISOString()).toBe("2026-12-07T16:00:00.000Z");
  });

  it("la hora se ve igual desde cualquier lugar del mundo", () => {
    const d = fechaDeMuestra({ minDias: 30, diaSemana: 6, hora: "21:00" }, HOY);
    const p = partesFecha(d, "es");
    expect(p.hora24).toBe("21:00");
    expect(p.hora12).toBe("9:00 PM");
  });
});

describe("formatos de fecha", () => {
  const d = new Date("2026-11-14T20:30:00Z"); // sábado 14 de noviembre, 4:30 PM en RD

  it("en español", () => {
    expect(fechaCompleta(d, "es")).toBe("sábado 14 de noviembre de 2026");
    expect(fechaLarga(d, "es")).toBe("14 de noviembre de 2026");
    expect(diaYMes(d, "es")).toBe("14 de noviembre");
    const p = partesFecha(d, "es");
    expect([p.diaSemanaCorto, p.mesCorto, p.dia, p.anio]).toEqual(["sáb", "nov", 14, 2026]);
    expect(p.hora12).toBe("4:30 PM");
  });

  it("en inglés", () => {
    expect(fechaCompleta(d, "en")).toBe("Saturday, November 14, 2026");
    expect(fechaLarga(d, "en")).toBe("November 14, 2026");
    expect(diaYMes(d, "en")).toBe("November 14");
    const p = partesFecha(d, "en");
    expect([p.diaSemanaCorto, p.mesCorto]).toEqual(["Sat", "Nov"]);
  });

  it("un evento de la noche no se corre de día", () => {
    // 22:00 en RD son las 02:00 UTC del día siguiente: debe seguir siendo el 14.
    const noche = new Date("2026-11-15T02:00:00Z");
    expect(partesFecha(noche, "es").dia).toBe(14);
  });

  it("sumarDias mueve la fecha en días exactos", () => {
    expect(sumarDias(d, 30).toISOString()).toBe("2026-12-14T20:30:00.000Z");
    expect(sumarDias(d, -14).toISOString()).toBe("2026-10-31T20:30:00.000Z");
  });
});

describe("calendario", () => {
  const evento = {
    titulo: "Camila & Lucas, boda",
    detalle: "Etiqueta formal; llega temprano.",
    lugar: "Altos de Chavón, La Romana",
    inicio: new Date("2026-11-14T20:30:00Z"),
  };

  it("el sello UTC tiene el formato que piden Google y los .ics", () => {
    expect(selloUtc(evento.inicio)).toBe("20261114T203000Z");
  });

  it("el enlace de Google Calendar lleva inicio, fin (4 h por defecto), lugar y título", () => {
    const url = new URL(enlaceGoogleCalendar(evento));
    expect(url.origin + url.pathname).toBe("https://calendar.google.com/calendar/render");
    expect(url.searchParams.get("action")).toBe("TEMPLATE");
    expect(url.searchParams.get("dates")).toBe("20261114T203000Z/20261115T003000Z");
    expect(url.searchParams.get("text")).toBe("Camila & Lucas, boda");
    expect(url.searchParams.get("location")).toBe("Altos de Chavón, La Romana");
  });

  it("la duración se puede cambiar", () => {
    const url = new URL(enlaceGoogleCalendar({ ...evento, duracionHoras: 2 }));
    expect(url.searchParams.get("dates")).toBe("20261114T203000Z/20261114T223000Z");
  });

  it("el .ics es un VEVENT válido y escapa comas y punto y coma", () => {
    const ics = construirIcs(evento, "boda@invifty.com");
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(ics.endsWith("END:VCALENDAR")).toBe(true);
    expect(ics).toContain("DTSTART:20261114T203000Z");
    expect(ics).toContain("DTEND:20261115T003000Z");
    expect(ics).toContain("UID:boda@invifty.com");
    expect(ics).toContain("SUMMARY:Camila & Lucas\\, boda");
    expect(ics).toContain("DESCRIPTION:Etiqueta formal\\; llega temprano.");
    expect(ics).toContain("LOCATION:Altos de Chavón\\, La Romana");
  });

  it("la dirección data: descarga ese mismo .ics", () => {
    const url = urlIcs(evento);
    expect(url.startsWith("data:text/calendar;charset=utf-8,")).toBe(true);
    expect(decodeURIComponent(url.split(",").slice(1).join(","))).toBe(construirIcs(evento));
  });
});
