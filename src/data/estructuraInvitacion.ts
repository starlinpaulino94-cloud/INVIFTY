import type { DemoCategory, Localized } from "../types";

/**
 * LA ESTRUCTURA DE UNA INVITACIÓN INVIFTY (copiada de Studio)
 * ===========================================================
 * Studio es donde de verdad se fabrican las invitaciones, y TODAS se arman
 * igual: un cuerpo común (`CuerpoEstandar`, en invifty-studio →
 * src/components/invitacion/base/Secciones.tsx) con estas secciones, en este
 * orden. Solo cambia la portada y el estilo de cada diseño.
 *
 * Las muestras de la web tienen que enseñar exactamente eso: ni una sección que
 * Studio no tiene (antes había muros de mensajes, playlists, pases QR,
 * «lineup», ediciones anteriores…) ni la falta de una que sí trae. Esta lista
 * es la regla, y `estructura.test.tsx` la hace cumplir contra lo que cada
 * demo dibuja de verdad. La tarjeta del catálogo lista estas mismas secciones.
 *
 * QUÉ SECCIONES TRAE CADA PLAN (Studio → lib/secciones.ts → `planMinimoDe`):
 *   Esencial: portada, cuenta regresiva (con «Guardar la fecha»), lugar con
 *             Maps y Waze, vestimenta y mensaje final.
 *   Popular:  + historia, padrinos, galería, avisos y confirmación (RSVP).
 *   Premium:  + itinerario y mesa de regalos.
 *
 * POR TIPO DE EVENTO (Studio → datosDeModelo): una invitación empresarial no
 * lleva código de vestimenta ni mesa de regalos; todas las demás sí.
 *
 * Si Studio cambia sus secciones, se cambia aquí y la prueba dirá qué muestras
 * dejaron de coincidir.
 */

export type SeccionId =
  | "portada"
  | "cuenta_regresiva"
  | "historia"
  | "detalles"
  | "dress_code"
  | "cronograma"
  | "padrinos"
  | "galeria"
  | "regalos"
  | "notas"
  | "rsvp"
  | "mensaje_final";

/** Planes con muestras. Luxury (A medida) no tiene secciones propias en el cuerpo. */
export type PlanDeEstructura = "esencial" | "popular" | "premium";

export const ORDEN_PLANES_ESTRUCTURA: readonly PlanDeEstructura[] = ["esencial", "popular", "premium"];

export interface SeccionDeStudio {
  id: SeccionId;
  nombre: Localized;
  /** Lo que enseña, en una frase (la que usa la tarjeta del catálogo). */
  detalle: Localized;
  /** El plan más bajo que la trae (Studio: `planMinimoDe`). */
  planMinimo: PlanDeEstructura;
  /** Tipos de evento que NO la llevan (Studio: lo que da `datosDeModelo`). */
  noLlevan?: readonly TipoDeEstructura[];
}

/** Studio solo distingue «empresarial» del resto al decidir qué secciones lleva. */
export type TipoDeEstructura = "general" | "empresarial";

/** Las secciones, en el MISMO orden en que Studio las dibuja. */
export const SECCIONES_STUDIO: readonly SeccionDeStudio[] = [
  {
    id: "portada",
    nombre: { es: "Portada", en: "Cover" },
    detalle: { es: "Nombres, fecha, hora y frase de apertura", en: "Names, date, time and opening line" },
    planMinimo: "esencial",
  },
  {
    id: "cuenta_regresiva",
    nombre: { es: "Cuenta regresiva y guardar la fecha", en: "Countdown and save the date" },
    detalle: {
      es: "Cuenta regresiva en vivo y botones para Google Calendar y Apple/Outlook",
      en: "Live countdown and buttons for Google Calendar and Apple/Outlook",
    },
    planMinimo: "esencial",
  },
  {
    id: "historia",
    nombre: { es: "Historia o mensaje", en: "Story or message" },
    detalle: {
      es: "La historia o unas palabras del festejado o los anfitriones",
      en: "The story, or a few words from the host of honor or hosts",
    },
    planMinimo: "popular",
  },
  {
    id: "detalles",
    nombre: { es: "Lugar, fecha y hora", en: "Place, date and time" },
    detalle: {
      es: "Cada lugar con botones directos a Google Maps y Waze",
      en: "Each venue with direct buttons to Google Maps and Waze",
    },
    planMinimo: "esencial",
  },
  {
    id: "dress_code",
    nombre: { es: "Código de vestimenta", en: "Dress code" },
    detalle: { es: "Cómo se espera que vayan los invitados", en: "How guests are expected to dress" },
    planMinimo: "esencial",
    noLlevan: ["empresarial"],
  },
  {
    id: "cronograma",
    nombre: { es: "Itinerario", en: "Itinerary" },
    detalle: { es: "El programa del día, hora por hora", en: "The day’s schedule, hour by hour" },
    planMinimo: "premium",
  },
  {
    id: "padrinos",
    nombre: { es: "Corte de honor y padrinos", en: "Honor court and godparents" },
    detalle: {
      es: "Las personas especiales del evento, con su rol",
      en: "The event’s special people, with their role",
    },
    planMinimo: "popular",
  },
  {
    id: "galeria",
    nombre: { es: "Galería de fotos", en: "Photo gallery" },
    detalle: { es: "Las fotos del evento con vista ampliada", en: "The event photos with enlarged view" },
    planMinimo: "popular",
  },
  {
    id: "regalos",
    nombre: { es: "Mesa de regalos", en: "Gift registry" },
    detalle: {
      es: "Cuentas y listas donde aportar, listas para copiar",
      en: "Accounts and lists to contribute to, ready to copy",
    },
    planMinimo: "premium",
    noLlevan: ["empresarial"],
  },
  {
    id: "notas",
    nombre: { es: "Avisos para los invitados", en: "Notices for guests" },
    detalle: {
      es: "Parqueo, niños, hospedaje y otros recordatorios",
      en: "Parking, children, lodging and other reminders",
    },
    planMinimo: "popular",
  },
  {
    id: "rsvp",
    nombre: { es: "Confirmación de asistencia (RSVP)", en: "RSVP (attendance confirmation)" },
    detalle: {
      es: "Los invitados confirman y el anfitrión ve quién viene",
      en: "Guests confirm and the host sees who is coming",
    },
    planMinimo: "popular",
  },
  {
    id: "mensaje_final",
    nombre: { es: "Mensaje final", en: "Closing message" },
    detalle: { es: "La despedida de la invitación", en: "The invitation’s farewell" },
    planMinimo: "esencial",
  },
];

/** Studio no distingue más tipos: corporativo e inauguración son «empresarial»; el resto, «general». */
export function tipoDeEstructura(categoria: DemoCategory): TipoDeEstructura {
  return categoria === "corporativo" || categoria === "apertura" ? "empresarial" : "general";
}

function rango(plan: PlanDeEstructura): number {
  return ORDEN_PLANES_ESTRUCTURA.indexOf(plan);
}

/**
 * Las secciones que DEBE traer una invitación de ese plan y tipo de evento,
 * en el orden de Studio. Es lo que una muestra tiene que dibujar y lo que su
 * tarjeta tiene que listar.
 */
export function seccionesDeEstructura(plan: PlanDeEstructura, tipo: TipoDeEstructura): SeccionId[] {
  return SECCIONES_STUDIO.filter(
    (s) => rango(s.planMinimo) <= rango(plan) && !(s.noLlevan ?? []).includes(tipo)
  ).map((s) => s.id);
}

export function seccionDeStudio(id: SeccionId): SeccionDeStudio {
  const s = SECCIONES_STUDIO.find((x) => x.id === id);
  if (!s) throw new Error(`Sección desconocida: ${id}`);
  return s;
}

/** Normaliza el `minimumPlan` de una muestra (texto libre) a un plan con estructura. */
export function planDeMuestra(minimumPlan: string | undefined): PlanDeEstructura {
  return minimumPlan === "premium" ? "premium" : minimumPlan === "esencial" ? "esencial" : "popular";
}

/**
 * Lo que anuncia la tarjeta del catálogo ANTES de abrir la muestra: las
 * secciones de Studio de su plan y evento, con sus nombres. No se escribe a
 * mano: sale de la misma regla que `estructura.test.tsx` exige a cada demo,
 * así que la tarjeta no puede prometer algo que la invitación no trae ni
 * callar algo que sí trae.
 */
export function featuresDeEstructura(plan: PlanDeEstructura, tipo: TipoDeEstructura): Localized[] {
  return seccionesDeEstructura(plan, tipo).map((id) => seccionDeStudio(id).nombre);
}
