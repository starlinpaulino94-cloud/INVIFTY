/**
 * FECHAS RELATIVAS PARA LAS MUESTRAS
 * ===================================
 * Una invitación de muestra con la fecha escrita a mano caduca: pasado el día,
 * su cuenta regresiva marca ceros y el visitante cree que está rota. Studio lo
 * resuelve calculando la fecha de cada modelo a partir de HOY (config/modelos.ts
 * → `fechaEn`). Las muestras de la web hacen lo mismo con estas funciones.
 *
 *   const FECHA = fechaDeMuestra({ minDias: 120, diaSemana: 6, hora: "16:30" });
 *
 * Es «el primer sábado a 120 días o más, a las 4:30 PM»: la fecha siempre queda
 * en el futuro, cae en el día de la semana que le corresponde al evento (una boda
 * en sábado, un bautizo en domingo) y se mueve sola con el tiempo.
 *
 * TODO en hora de República Dominicana (America/Santo_Domingo, UTC−4, sin horario
 * de verano), para que el evento diga lo mismo en cualquier lugar donde se mire:
 * «sábado 14 de noviembre, 4:30 PM» no se corre un día para quien está en España.
 *
 * Nada aquí toca el DOM ni la red: se prueba con una fecha de «hoy» inyectada.
 */

export type IdiomaFecha = "es" | "en";

/** Santo Domingo no cambia de hora en verano: siempre UTC−4. */
const ZONA = "America/Santo_Domingo";
const DESFASE_HORAS = 4;
const MS_DIA = 86_400_000;

export interface OpcionesFecha {
  /** Días mínimos desde hoy: la fecha cae ese día o después. */
  minDias: number;
  /** Día de la semana que debe caer (0 domingo … 6 sábado). Sin valor, cae justo en `minDias`. */
  diaSemana?: number;
  /** Hora local dominicana, "HH:MM" en 24 h. */
  hora: string;
}

/** Año, mes y día de hoy tal como se ven en República Dominicana. */
function hoyEnRepublicaDominicana(hoy: Date): { y: number; m: number; d: number } {
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(hoy);
  const valor = (tipo: string) => Number(partes.find((p) => p.type === tipo)?.value);
  return { y: valor("year"), m: valor("month"), d: valor("day") };
}

/** La fecha de la muestra como un instante absoluto (la hora dominicana ya aplicada). */
export function fechaDeMuestra({ minDias, diaSemana, hora }: OpcionesFecha, hoy: Date = new Date()): Date {
  const base = hoyEnRepublicaDominicana(hoy);
  // Se calcula sobre el calendario (UTC a mediodía) para que ningún cambio de hora lo mueva.
  let civil = new Date(Date.UTC(base.y, base.m - 1, base.d + minDias, 12));
  if (diaSemana !== undefined) {
    while (civil.getUTCDay() !== diaSemana) civil = new Date(civil.getTime() + MS_DIA);
  }
  const [hh, mm] = hora.split(":").map(Number);
  return new Date(Date.UTC(civil.getUTCFullYear(), civil.getUTCMonth(), civil.getUTCDate(), hh + DESFASE_HORAS, mm));
}

export interface PartesFecha {
  /** «sábado» / «Saturday» */
  diaSemana: string;
  /** «sáb» / «Sat» */
  diaSemanaCorto: string;
  dia: number;
  /** «noviembre» / «November» */
  mes: string;
  /** «nov» / «Nov» */
  mesCorto: string;
  anio: number;
  /** «16:30» */
  hora24: string;
  /** «4:30 PM» */
  hora12: string;
}

const LOCALE: Record<IdiomaFecha, string> = { es: "es-DO", en: "en-US" };

function formatear(d: Date, lang: IdiomaFecha, opciones: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(LOCALE[lang], { timeZone: ZONA, ...opciones }).format(d);
}

/** Las piezas de la fecha en el idioma pedido, para armar cada texto con el estilo de la demo. */
export function partesFecha(d: Date, lang: IdiomaFecha): PartesFecha {
  const quitarPunto = (t: string) => t.replace(/\./g, "").trim();
  const mes = formatear(d, lang, { month: "long" });
  const diaSemana = formatear(d, lang, { weekday: "long" });
  return {
    diaSemana,
    diaSemanaCorto: quitarPunto(diaSemana).slice(0, 3),
    dia: Number(formatear(d, lang, { day: "numeric" })),
    mes,
    mesCorto: quitarPunto(mes).slice(0, 3),
    anio: Number(formatear(d, lang, { year: "numeric" })),
    hora24: formatear(d, "en", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }),
    hora12: formatear(d, "en", { hour: "numeric", minute: "2-digit", hour12: true }).replace(/\u202f/g, " "),
  };
}

/** «sábado 14 de noviembre de 2026» / «Saturday, November 14, 2026». */
export function fechaCompleta(d: Date, lang: IdiomaFecha): string {
  const p = partesFecha(d, lang);
  return lang === "es"
    ? `${p.diaSemana} ${p.dia} de ${p.mes} de ${p.anio}`
    : `${p.diaSemana}, ${p.mes} ${p.dia}, ${p.anio}`;
}

/** «14 de noviembre de 2026» / «November 14, 2026». */
export function fechaLarga(d: Date, lang: IdiomaFecha): string {
  const p = partesFecha(d, lang);
  return lang === "es" ? `${p.dia} de ${p.mes} de ${p.anio}` : `${p.mes} ${p.dia}, ${p.anio}`;
}

/** «14 de noviembre» / «November 14». */
export function diaYMes(d: Date, lang: IdiomaFecha): string {
  const p = partesFecha(d, lang);
  return lang === "es" ? `${p.dia} de ${p.mes}` : `${p.mes} ${p.dia}`;
}

/** Sumar días a una fecha de muestra (para fechas límite, «a 30 días del evento», etc.). */
export function sumarDias(d: Date, dias: number): Date {
  return new Date(d.getTime() + dias * MS_DIA);
}

/* ---------------------------------------------------------------- calendario */

/** «20261114T203000Z»: el formato de fecha en UTC que piden Google Calendar y los .ics. */
export function selloUtc(d: Date): string {
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

export interface EventoCalendario {
  titulo: string;
  detalle: string;
  lugar: string;
  inicio: Date;
  /** Cuánto dura el evento (por defecto 4 horas). */
  duracionHoras?: number;
}

function finDe(e: EventoCalendario): Date {
  return new Date(e.inicio.getTime() + (e.duracionHoras ?? 4) * 3_600_000);
}

/** Enlace para añadir el evento a Google Calendar. */
export function enlaceGoogleCalendar(e: EventoCalendario): string {
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: e.titulo,
    dates: `${selloUtc(e.inicio)}/${selloUtc(finDe(e))}`,
    details: e.detalle,
    location: e.lugar,
  });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

/** Escapa un texto para un campo de iCalendar (RFC 5545). */
function textoIcs(t: string): string {
  return t.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

/** El archivo .ics (Apple Calendar, Outlook…) de un evento. */
export function construirIcs(e: EventoCalendario, uid = "muestra@invifty.com"): string {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Invifty//Muestra//ES",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${selloUtc(e.inicio)}`,
    `DTSTART:${selloUtc(e.inicio)}`,
    `DTEND:${selloUtc(finDe(e))}`,
    `SUMMARY:${textoIcs(e.titulo)}`,
    `DESCRIPTION:${textoIcs(e.detalle)}`,
    `LOCATION:${textoIcs(e.lugar)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

/** Dirección `data:` que descarga el .ics sin servidor. */
export function urlIcs(e: EventoCalendario, uid?: string): string {
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(construirIcs(e, uid))}`;
}
