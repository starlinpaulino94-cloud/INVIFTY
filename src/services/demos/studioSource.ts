import { ENV } from "../../config/env";
import { PLANTILLAS_STUDIO, PlantillaStudio } from "../../data/plantillasStudio";
import { PublicDemo } from "./types";

/** La muestra en vivo de Studio para una plantilla: pública, con datos de ejemplo. */
export function urlDePlantillaStudio(p: Pick<PlantillaStudio, "studioId" | "eventoStudio">): string {
  return `${ENV.studioPublicUrl}/modelos/a/${p.studioId}?evento=${p.eventoStudio}`;
}

/** Traduce una plantilla de Studio al contrato `PublicDemo` del catálogo. */
export function plantillaStudioAPublicDemo(p: PlantillaStudio): PublicDemo {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    category: p.category,
    eventTypeLabel: p.eventType,
    style: p.style,
    subtitle: p.subtitle,
    coverImage: p.image,
    features: [...p.features],
    minimumPlan: p.minimumPlan,
    // No es una ruta de la web: se abre la dirección de Studio (ver `externalUrl`).
    demoUrl: urlDePlantillaStudio(p),
    externalUrl: urlDePlantillaStudio(p),
    featured: true,
    active: true,
  };
}

/**
 * Las plantillas principales (boda y 15 años), publicadas en Studio.
 *
 * Van APARTE de `getPublicDemos()` a propósito: aquel listado alimenta las rutas
 * de la web, el SEO y el mapa del sitio, y estas muestras no viven en la web.
 */
export function getStudioTemplates(): PublicDemo[] {
  return PLANTILLAS_STUDIO.map(plantillaStudioAPublicDemo);
}
