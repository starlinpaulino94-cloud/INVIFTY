import { DemoCategory, Localized } from "../types";
import bodaVerdeOliva from "../assets/images/plantilla_boda_verde_oliva.webp";
import xvRosa from "../assets/images/plantilla_xv_rosa.webp";

/**
 * PLANTILLAS PRINCIPALES (viven en Invifty Studio)
 * =================================================
 * Son diseños hechos con código HTML, convertidos en plantillas editables en
 * Studio y publicados en su catálogo público. La web no las copia: enseña su
 * tarjeta y abre la muestra en vivo de Studio (`/modelos/a/<id>`), así Studio
 * sigue siendo la única fuente y nada se desincroniza.
 *
 * Para cambiar una: se edita en el panel de Studio. Para añadir otra: se publica
 * en Studio («publicar en catálogo») y se añade aquí con su id.
 *
 * Las funciones de cada tarjeta salen de las secciones que de verdad trae la
 * plantilla (las que Studio detectó en su código), no de una lista genérica.
 */
export interface PlantillaStudio {
  /** Id de la plantilla en Studio (tabla plantillas_html). */
  studioId: string;
  /** Id estable en la web; viaja en la analítica y en el mensaje de WhatsApp. */
  id: string;
  slug: string;
  title: string;
  category: Extract<DemoCategory, "boda" | "quinceanera">;
  /** Tipo de evento tal como lo entiende Studio (`?evento=`). */
  eventoStudio: "boda" | "xv_anos";
  eventType: Localized;
  style: Localized;
  subtitle: string;
  image: string;
  features: Localized[];
  minimumPlan: "premium" | "popular";
}

export const PLANTILLAS_STUDIO: readonly PlantillaStudio[] = [
  {
    studioId: "7ab67d89-f3ce-4f4a-94ce-87daeb5534f4",
    id: "plantilla-boda-verde-oliva",
    slug: "boda-verde-oliva",
    title: "Boda Verde Oliva",
    category: "boda",
    eventoStudio: "boda",
    eventType: { es: "Boda", en: "Wedding" },
    style: { es: "Botánico · Verde oliva, marfil y oro", en: "Botanical · Olive green, ivory & gold" },
    subtitle: "Plantilla principal de bodas · Invifty Studio",
    image: bodaVerdeOliva,
    minimumPlan: "premium",
    features: [
      { es: "Portada con nombres, fecha y botón para abrir", en: "Cover with names, date and an open button" },
      { es: "Cuenta regresiva en vivo", en: "Live countdown" },
      { es: "Detalles del evento: lugar, fecha y hora", en: "Event details: venue, date and time" },
      { es: "Programa del día, hora por hora", en: "Day programme, hour by hour" },
      { es: "Ubicación con enlace a Google Maps", en: "Location with a Google Maps link" },
      { es: "Código de vestimenta con paleta sugerida", en: "Dress code with suggested palette" },
      { es: "Lluvia de regalos con cuentas listas para copiar", en: "Gift registry with accounts ready to copy" },
      { es: "Agregar al calendario (Google, Apple y Outlook)", en: "Add to calendar (Google, Apple and Outlook)" },
      { es: "Confirmación de asistencia (RSVP)", en: "RSVP (attendance confirmation)" },
    ],
  },
  {
    studioId: "7db08cb6-ad85-4bed-a91b-043afbc31d27",
    id: "plantilla-xv-rosa",
    slug: "xv-rosa",
    title: "Mis XV Rosa",
    category: "quinceanera",
    eventoStudio: "xv_anos",
    eventType: { es: "15 Años & Quinceañera", en: "Quinceañera" },
    style: { es: "Romántico · Rosa, flor de cerezo y oro", en: "Romantic · Pink, cherry blossom & gold" },
    subtitle: "Plantilla principal de 15 años · Invifty Studio",
    image: xvRosa,
    minimumPlan: "popular",
    features: [
      { es: "Sobre con sello que se abre al tocarlo", en: "Wax-sealed envelope that opens on tap" },
      { es: "Español e inglés con un solo toque", en: "Spanish and English with one tap" },
      { es: "Música de fondo", en: "Background music" },
      { es: "Cuenta regresiva y fecha para reservar", en: "Countdown and save-the-date" },
      { es: "Agregar al calendario (Google, Apple y Outlook)", en: "Add to calendar (Google, Apple and Outlook)" },
      { es: "Galería de fotos", en: "Photo gallery" },
      { es: "Confirmación de asistencia (RSVP)", en: "RSVP (attendance confirmation)" },
    ],
  },
];
