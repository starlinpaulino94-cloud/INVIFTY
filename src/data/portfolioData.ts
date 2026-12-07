import { PortfolioItem } from "../types";
import { featuresDeEstructura, planDeMuestra, tipoDeEstructura } from "./estructuraInvitacion";
import weddingImage from "../assets/images/wedding_couple_demo.webp";
import quinceImage from "../assets/images/quince_valeria_demo.webp";
import corporateImage from "../assets/images/gala_corporate_demo.webp";
import posterEditorial from "../assets/images/poster_editorial.svg";
import posterCelestial from "../assets/images/poster_celestial.svg";
import posterNeon from "../assets/images/poster_neon.svg";
import posterAurora from "../assets/images/poster_aurora.svg";

/**
 * COLECCIÓN EDITORIAL DE PLANTILLAS MODELO
 * ====================================================
 * Invifty abarca todo tipo de invitaciones para eventos de alto nivel:
 * Bodas, 15 Años, Eventos Corporativos, Baby Showers, Bautizos,
 * Cumpleaños de Adultos, Despedidas de Soltera y Lanzamientos.
 *
 * NOTA: Las imágenes con URL de Unsplash pueden localizarse ejecutando
 * `npm run localize:images` desde una red sin restricciones (ver scripts/).
 */

/**
 * Las muestras SIN su lista de funciones: esa lista no se escribe a mano, sale de la
 * estructura de Studio (ver `featuresDeEstructura` y src/data/estructuraInvitacion.ts).
 */
const MUESTRAS: Omit<PortfolioItem, "features">[] = [
  /* ===== Colección original ===== */
  {
    id: "muestra-boda",
    slug: "boda-camila-y-lucas",
    title: "Camila & Lucas — Boda de Gala",
    eventType: "Boda Luxury",
    category: "boda",
    style: { es: "Black tie · Verde profundo, oro y nude", en: "Black tie · Deep green, gold & nude" },
    minimumPlan: "premium",
    subtitle: "Altos de Chavón, La Romana · Etiqueta Black Tie",
    image: weddingImage,
    demoPath: "/muestra/boda-camila-y-lucas"
  },
  {
    id: "muestra-cumple",
    slug: "cumple-valeria-15",
    title: "Valeria Sofía — Mis 15 Años",
    eventType: "15 Años & Quinceañera",
    category: "quinceanera",
    style: { es: "Romántico · Coral, ciruela y oro", en: "Romantic · Coral, plum & gold" },
    minimumPlan: "premium",
    subtitle: "Grand Ballroom Hotel Jaragua, Santo Domingo",
    image: quinceImage,
    demoPath: "/muestra/cumple-valeria-15"
  },
  {
    id: "muestra-empresarial",
    slug: "gala-anual-vitrexi",
    title: "Gala Anual de Innovación 2026",
    eventType: "Corporativo & Galas",
    category: "corporativo",
    style: { es: "Gala ejecutiva · Azul noche y oro", en: "Executive gala · Midnight blue & gold" },
    minimumPlan: "premium",
    subtitle: "El Embajador, A Royal Hideaway Hotel · Santo Domingo",
    image: corporateImage,
    demoPath: "/muestra/gala-anual-vitrexi"
  },
  {
    id: "muestra-baby-shower",
    slug: "baby-shower-mateo",
    title: "Bienvenida Mateo — Baby Shower",
    eventType: "Baby Shower",
    category: "baby-shower",
    style: { es: "Terracota suave · Nude, cacao y arena", en: "Soft terracotta · Nude, cocoa & sand" },
    minimumPlan: "premium",
    subtitle: "Terraza Privada Casa de Campo · La Romana",
    image: "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&q=80&w=800",
    demoPath: "/muestra/baby-shower-mateo"
  },
  {
    id: "muestra-bautizo",
    slug: "bautizo-sofia-maria",
    title: "Bautizo & Recepción — Sofía María",
    eventType: "Bautizo & Comunión",
    category: "bautizo",
    style: { es: "Sacro sereno · Verde bosque y oro", en: "Serene sacred · Forest green & gold" },
    minimumPlan: "popular",
    subtitle: "Catedral Primada de América & Restaurante Pepperoni",
    image: "https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&q=80&w=800",
    demoPath: "/muestra/bautizo-sofia-maria"
  },
  {
    id: "muestra-cumple-adulto",
    slug: "cumpleanos-50-roberto",
    title: "50 Años de Elegancia — Roberto Almanzar",
    eventType: "Cumpleaños de Adultos",
    category: "cumpleanos",
    style: { es: "Náutico elegante · Azul marino y oro", en: "Elegant nautical · Navy & gold" },
    minimumPlan: "popular",
    subtitle: "Marina Casa de Campo · La Romana",
    image: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&q=80&w=800",
    demoPath: "/muestra/cumpleanos-50-roberto"
  },
  {
    id: "muestra-bridal-shower",
    slug: "bridal-shower-isabella",
    title: "Fiesta Blanca — Bridal Shower Isabella",
    eventType: "Bridal Shower",
    category: "bridal-shower",
    style: { es: "Fiesta blanca · Blanco, negro y bronce", en: "White party · White, black & bronze" },
    minimumPlan: "premium",
    subtitle: "Punta Cana Resort & Club · Punta Cana",
    image: "https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&q=80&w=800",
    demoPath: "/muestra/bridal-shower-isabella"
  },
  {
    id: "muestra-inauguracion",
    slug: "grand-opening-boutique",
    title: "Grand Opening — Boutique L'Élite",
    eventType: "Lanzamientos de Marca",
    category: "apertura",
    style: { es: "Apertura premium · Negro y oro", en: "Premium opening · Black & gold" },
    minimumPlan: "premium",
    subtitle: "Torre Empresarial Piantini · Santo Domingo",
    image: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&q=80&w=800",
    demoPath: "/muestra/grand-opening-boutique"
  },

  /* ===== Sistema de diseño Invifty · se muestran al final ===== */
  {
    id: "muestra-boda-editorial",
    slug: "boda-editorial-elena-gabriel",
    title: "Elena & Gabriel — Boda Editorial",
    eventType: "Boda Luxury",
    category: "boda",
    style: { es: "Editorial clásico · Marfil, negro y oro", en: "Classic editorial · Ivory, black & gold" },
    minimumPlan: "popular",
    subtitle: "Zona Colonial, Santo Domingo · Estilo Editorial Clásico",
    image: posterEditorial,
    demoPath: "/muestra/boda-editorial-elena-gabriel"
  },
  {
    id: "muestra-quince-celestial",
    slug: "quince-celestial-amara",
    title: "Amara Isabel — XV Celestial",
    eventType: "15 Años & Quinceañera",
    category: "quinceanera",
    style: { es: "Celestial · Azul noche y plata", en: "Celestial · Midnight blue & silver" },
    minimumPlan: "premium",
    subtitle: "Hotel Jaragua, Santo Domingo · Estilo Cielo Estrellado",
    image: posterCelestial,
    demoPath: "/muestra/quince-celestial-amara"
  },
  {
    id: "muestra-neon-party",
    slug: "neon-party-marcos-40",
    title: "Marcos 40 — Neon Party",
    eventType: "Cumpleaños de Adultos",
    category: "cumpleanos",
    style: { es: "Neón eléctrico · Magenta y cian", en: "Electric neon · Magenta & cyan" },
    minimumPlan: "popular",
    subtitle: "Sky Lounge 27, Naco · Estilo Neón Eléctrico",
    image: posterNeon,
    demoPath: "/muestra/neon-party-marcos-40"
  },
  {
    id: "muestra-summit-aurora",
    slug: "summit-aurora-vitrexi",
    title: "Aurora Summit 2027 — Grupo Aurora",
    eventType: "Corporativo & Galas",
    category: "corporativo",
    style: { es: "Minimal corporativo · Violeta y gris", en: "Corporate minimal · Violet & grey" },
    minimumPlan: "premium",
    subtitle: "Centro de Convenciones · Estilo Minimal Corporativo",
    image: posterAurora,
    demoPath: "/muestra/summit-aurora-vitrexi"
  }
];

/** El catálogo que ve la web: cada muestra con la lista de funciones que le toca por su plan y evento. */
export const PORTFOLIO_ITEMS: PortfolioItem[] = MUESTRAS.map((muestra) => ({
  ...muestra,
  features: featuresDeEstructura(planDeMuestra(muestra.minimumPlan), tipoDeEstructura(muestra.category)),
}));

/** Traducción de los tipos de evento para mostrar en las tarjetas. */
export const EVENT_TYPE_LABELS: Record<string, { es: string; en: string }> = {
  "Boda Luxury": { es: "Boda Luxury", en: "Luxury Wedding" },
  "15 Años & Quinceañera": { es: "15 Años & Quinceañera", en: "Sweet 15 & Quinceañera" },
  "Corporativo & Galas": { es: "Corporativo & Galas", en: "Corporate & Galas" },
  "Baby Shower": { es: "Baby Shower", en: "Baby Shower" },
  "Bautizo & Comunión": { es: "Bautizo & Comunión", en: "Baptism & Communion" },
  "Cumpleaños de Adultos": { es: "Cumpleaños de Adultos", en: "Adult Birthdays" },
  "Bridal Shower": { es: "Bridal Shower", en: "Bridal Shower" },
  "Lanzamientos de Marca": { es: "Lanzamientos de Marca", en: "Brand Launches" }
};
