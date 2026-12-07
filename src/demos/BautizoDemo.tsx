import { useState, FormEvent } from "react";
import {
  ArrowRight,
  Baby,
  Calendar,
  CalendarPlus,
  Car,
  Check,
  Church,
  Copy,
  Heart,
  Info,
  Navigation,
  Send,
  Shirt,
  Sparkles,
  Utensils,
} from "lucide-react";
import DemoMusicToggle from "../components/common/DemoMusicToggle";
import DemoRsvpNotice from "../components/common/DemoRsvpNotice";
import Reveal from "../components/common/Reveal";
import {
  DemoCountdown,
  DemoDivider,
  DemoGallery,
  DemoPalette,
  DemoSectionTitle,
  DemoSubNav,
  DemoTopBar,
} from "../components/demo/DemoKit";
import { useLanguage } from "../context/LanguageContext";
import { useSectionReveal } from "../hooks/useSectionReveal";
import { RsvpFormData } from "../types";
import {
  construirIcs,
  enlaceGoogleCalendar,
  fechaDeMuestra,
  partesFecha,
  sumarDias,
} from "../utils/fechaMuestra";
import { parseAttendance } from "../utils/rsvp";
import { createRsvpWhatsAppUrl } from "../utils/whatsapp";

interface BautizoDemoProps {
  onBackToHome: () => void;
}

/* Sacro sereno: verde bosque, oro viejo y marfil. */
const FOREST = "#1C2621";
const FOREST_DEEP = "#141B17";
const IVORY = "#FDFCF7";
const IVORY_SOFT = "#F3EFE4";
const GOLD = "#B89635";
const GOLD_LIGHT = "#D4B75C";

const PALETTE: DemoPalette = { accent: GOLD, onAccent: FOREST_DEEP, bar: FOREST };

// Cada URL de esta demo se ha comprobado abriéndola: las de Unsplash devuelven
// HTTP 200 aunque la foto no tenga nada que ver, y aquí había un bote en una
// laguna de portada y un cartel de «SALE 50%» en la galería de un bautizo.
const HERO =
  "https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&q=80&w=1600";

const GALLERY = [
  "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&q=80&w=900",
  "https://images.unsplash.com/photo-1555252333-9f8e92e65df9?auto=format&fit=crop&q=80&w=900",
  "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&q=80&w=900",
  "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&q=80&w=900",
];

// Primer domingo a 50 días o más, a las 10:30 AM (hora dominicana): se mueve sola con el tiempo.
const FECHA = fechaDeMuestra({ minDias: 50, diaSemana: 0, hora: "10:30" });
const DURACION_HORAS = 4.5;
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
/** Hora (12 h) de un momento del día: FECHA más `min` minutos. */
const horaMas = (min: number) => partesFecha(new Date(FECHA.getTime() + min * 60_000), "en").hora12;
const fechaEs = () => {
  const p = partesFecha(FECHA, "es");
  return `${cap(p.diaSemana)} ${p.dia} de ${cap(p.mes)}, ${p.anio} · ${p.hora12}`;
};
const fechaEn = () => {
  const p = partesFecha(FECHA, "en");
  return `${p.diaSemana}, ${p.mes} ${p.dia}, ${p.anio} · ${p.hora12}`;
};
const EVENTO = {
  titulo: "Bautizo de Sofía María",
  detalle: "Bautizo de Sofía María",
  lugar: "Catedral Primada de América, Santo Domingo",
  inicio: FECHA,
  duracionHoras: DURACION_HORAS,
};

export default function BautizoDemo({ onBackToHome }: BautizoDemoProps) {
  const { language, setLanguage } = useLanguage();
  const isEs = language === "es";
  const lx = (es: string, en: string) => (isEs ? es : en);
  useSectionReveal();

  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [audioCtx, setAudioCtx] = useState<AudioContext | null>(null);
  const [copiedAddress, setCopiedAddress] = useState<string | null>(null);

  const [rsvpData, setRsvpData] = useState<RsvpFormData>({
    fullName: "",
    attendance: "Confirmado",
    guestCount: 2,
    menuPreference: lx("Almuerzo familiar", "Family lunch"),
    dietaryNotes: "",
    songRequest: "",
  });
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);

  const toggleMusic = () => {
    if (isPlayingMusic) {
      audioCtx?.close();
      setAudioCtx(null);
      setIsPlayingMusic(false);
      return;
    }
    try {
      const ctx = new (window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(261.63, ctx.currentTime);
      gain.gain.setValueAtTime(0.015, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      setAudioCtx(ctx);
      setIsPlayingMusic(true);
    } catch (err) {
      console.error("Audio error", err);
    }
  };

  const handleRsvpSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!rsvpData.fullName.trim()) return;
    window.open(createRsvpWhatsAppUrl("Bautizo Sofía María", rsvpData), "_blank", "noopener,noreferrer");
    setRsvpSubmitted(true);
  };

  const copyAddress = (key: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedAddress(key);
    setTimeout(() => setCopiedAddress(null), 2500);
  };

  const googleCalendarUrl = enlaceGoogleCalendar(EVENTO);

  const scrollToSection = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  const addToCalendar = () => {
    const ics = construirIcs(EVENTO);
    const blob = new Blob([ics], { type: "text/calendar" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "bautizo-sofia-maria.ics";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const limiteEs = partesFecha(sumarDias(FECHA, -12), "es");
  const limiteEn = partesFecha(sumarDias(FECHA, -12), "en");

  const godparents = [
    { role: lx("Padre", "Father"), name: "Miguel Almanzar" },
    { role: lx("Madre", "Mother"), name: "Lucía Santos de Almanzar" },
    { role: lx("Padrino", "Godfather"), name: "Carlos Manuel Rivas" },
    { role: lx("Madrina", "Godmother"), name: "Isabella Santos Gómez" },
  ];

  const notices = [
    {
      icon: Car,
      es: "Parqueo",
      en: "Parking",
      d_es: "El parqueo público más cercano a la Catedral está en la calle Las Damas; llega con 20 minutos de margen.",
      d_en: "The nearest public parking to the Cathedral is on Las Damas street; arrive 20 minutes early.",
    },
    {
      icon: Baby,
      es: "Niños bienvenidos",
      en: "Children welcome",
      d_es: "Los pequeños son bienvenidos en la misa y en el almuerzo; habrá menú infantil.",
      d_en: "Little ones are welcome at mass and at lunch; a children's menu will be served.",
    },
    {
      icon: Shirt,
      es: "Respeto al templo",
      en: "Respect for the church",
      d_es: "Pedimos hombros cubiertos y silenciar el teléfono durante la ceremonia.",
      d_en: "Please keep shoulders covered and silence your phone during the ceremony.",
    },
    {
      icon: Info,
      es: "Hospedaje cercano",
      en: "Nearby lodging",
      d_es: "Para quienes viajan, hay hoteles en la Zona Colonial a pocos minutos a pie de la Catedral.",
      d_en: "For those travelling in, there are hotels in the Colonial Zone a few minutes' walk from the Cathedral.",
    },
  ];

  const field = "w-full px-4 py-3 rounded-xl text-sm focus:outline-none focus-visible:ring-2 transition-colors min-h-[48px]";
  const fieldStyle = { background: IVORY, border: `1px solid ${GOLD}55`, color: FOREST };

  const navItems = [
    { id: "sacramento", label: lx("El Sacramento", "The Sacrament") },
    { id: "cuenta", label: lx("Cuenta regresiva", "Countdown") },
    { id: "historia", label: lx("Mensaje", "Message") },
    { id: "lugares", label: lx("Ubicación", "Venues") },
    { id: "vestimenta", label: lx("Vestimenta", "Dress code") },
    { id: "padrinos", label: lx("Padrinos", "Godparents") },
    { id: "galeria", label: lx("Galería", "Gallery") },
    { id: "avisos", label: lx("Avisos", "Notices") },
  ];

  return (
    <div className="min-h-screen font-sans relative" style={{ background: IVORY, color: FOREST }}>
      <div className="fixed bottom-6 right-5 z-40" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        <DemoMusicToggle
          isPlaying={isPlayingMusic}
          onToggle={toggleMusic}
          isEs={isEs}
          labelOn={lx("Música sacra", "Sacred music")}
          labelOff={lx("Reproducir melodía", "Play melody")}
          className={`p-3.5 rounded-full shadow-2xl flex items-center gap-2 text-xs font-semibold tracking-wider uppercase transition-all duration-300 border ${
            isPlayingMusic ? "text-white" : "hover:opacity-80"
          }`}
        />
      </div>

      <DemoTopBar onBackToHome={onBackToHome} sampleName="Bautizo Sofía María" isEs={isEs} setLanguage={setLanguage} palette={PALETTE} />
      <DemoSubNav
        items={navItems}
        ctaId="rsvp"
        ctaLabel="RSVP"
        onNavigate={scrollToSection}
        palette={PALETTE}
        background={`${IVORY}F2`}
        ariaLabel={lx("Secciones de la invitación", "Invitation sections")}
      />

      {/* ---------------------------------------------------------------- HERO */}
      <header id="sacramento" data-seccion="portada" className="relative min-h-[92vh] flex items-center justify-center text-center px-5 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={HERO}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-center scale-105"
            style={{ opacity: 0.28 }}
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, ${IVORY}E6, ${IVORY}D9 45%, ${IVORY})` }} />
        </div>

        <div className="relative z-10 max-w-3xl py-20">
          <Reveal from="none">
            <div className="w-20 h-20 mx-auto mb-8 rounded-full border-2 flex items-center justify-center" style={{ borderColor: `${GOLD}80` }}>
              <Church className="w-8 h-8" style={{ color: GOLD }} aria-hidden="true" />
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.3em] uppercase mb-7 border"
              style={{ color: GOLD, borderColor: `${GOLD}66`, background: "#FFFFFFCC" }}
            >
              {lx("Santo Sacramento del Bautismo", "Holy Sacrament of Baptism")}
            </div>
          </Reveal>

          <Reveal delay={180}>
            <h1 className="font-serif text-5xl sm:text-7xl font-light mb-4 leading-[1.05]" style={{ color: FOREST }}>
              Sofía
              <span className="block italic" style={{ color: GOLD }}>
                María
              </span>
            </h1>
          </Reveal>

          <Reveal delay={260}>
            <DemoDivider accent={GOLD} />
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.35em] font-semibold my-6" style={{ color: GOLD }}>
              {lx(fechaEs(), fechaEn())}
              <span className="block mt-2 opacity-60 tracking-[0.2em]">Catedral Primada de América</span>
            </p>
          </Reveal>

          <Reveal delay={340}>
            <p className="font-serif text-lg sm:text-2xl font-light italic max-w-xl mx-auto mb-10 leading-relaxed opacity-80">
              {lx(
                "«Dejen que los niños vengan a mí, porque de ellos es el Reino de los Cielos.»",
                "«Let the little children come to me, for the kingdom of heaven belongs to such as these.»"
              )}
            </p>
          </Reveal>

          <Reveal delay={500}>
            <div className="flex flex-col sm:flex-row gap-3 justify-center mt-10">
              <button
                onClick={() => scrollToSection("rsvp")}
                className="px-8 py-4 text-white font-bold text-[11px] uppercase tracking-[0.2em] rounded-xl shadow-lg transition-transform active:scale-95 min-h-[48px] inline-flex items-center justify-center gap-2"
                style={{ background: FOREST }}
              >
                {lx("Confirmar asistencia", "Confirm attendance")}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </Reveal>
        </div>
      </header>

      {/* ------------------------------------------------------ CUENTA REGRESIVA */}
      <section id="cuenta" data-seccion="cuenta_regresiva" className="py-24 px-5" style={{ background: IVORY_SOFT }}>
        <div className="max-w-3xl mx-auto text-center">
          <Reveal>
            <DemoSectionTitle eyebrow={lx("Falta poco", "Almost here")} title={lx("Cuenta regresiva", "Countdown")} accent={GOLD} titleColor={FOREST} />
          </Reveal>
          <Reveal delay={80}>
            <DemoCountdown
              target={FECHA.getTime()}
              accent={GOLD}
              cell="#FFFFFFCC"
              labels={{ days: lx("Días", "Days"), hours: lx("Horas", "Hours"), minutes: lx("Min", "Min"), seconds: lx("Seg", "Sec") }}
            />
          </Reveal>
          <Reveal delay={160}>
            <div className="flex flex-col sm:flex-row gap-3 justify-center mt-10">
              <a
                href={googleCalendarUrl}
                target="_blank"
                rel="noreferrer"
                className="px-7 py-3.5 text-white font-bold text-[11px] uppercase tracking-[0.2em] rounded-xl shadow-lg transition-transform active:scale-95 min-h-[48px] inline-flex items-center justify-center gap-2"
                style={{ background: FOREST }}
              >
                <Calendar className="w-4 h-4" aria-hidden="true" />
                {lx("Guardar la fecha · Google Calendar", "Save the date · Google Calendar")}
              </a>
              <button
                onClick={addToCalendar}
                className="px-7 py-3.5 border font-semibold text-[11px] uppercase tracking-[0.2em] rounded-xl transition-colors min-h-[48px] inline-flex items-center justify-center gap-2 hover:bg-white"
                style={{ borderColor: GOLD, color: GOLD }}
              >
                <CalendarPlus className="w-4 h-4" aria-hidden="true" />
                {lx("Apple / Outlook (.ics)", "Apple / Outlook (.ics)")}
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------------ HISTORIA */}
      <section id="historia" data-seccion="historia" className="py-24 px-5">
        <div className="max-w-2xl mx-auto text-center">
          <Reveal>
            <DemoSectionTitle eyebrow={lx("De sus padres", "From her parents")} title={lx("Un regalo de Dios", "A gift from God")} accent={GOLD} titleColor={FOREST} />
          </Reveal>
          <Reveal delay={100}>
            <div className="space-y-5 font-serif text-lg sm:text-xl font-light italic leading-relaxed opacity-85">
              <p>
                {lx(
                  "Sofía María llegó a nuestras vidas llenándolo todo de luz. Hoy queremos presentarla ante Dios y su Iglesia, y pedir su bendición para que crezca en fe, amor y esperanza.",
                  "Sofía María came into our lives and filled everything with light. Today we want to present her before God and His Church, and ask His blessing so she may grow in faith, love and hope."
                )}
              </p>
              <p>
                {lx(
                  "Nos haría muy felices compartir este día tan importante con quienes han caminado a nuestro lado.",
                  "It would make us very happy to share this important day with those who have walked beside us."
                )}
              </p>
              <p className="not-italic text-sm uppercase tracking-[0.25em] font-sans font-semibold pt-2" style={{ color: GOLD }}>
                Miguel &amp; Lucía
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ----------------------------------------------------------- LUGARES */}
      <section id="lugares" data-seccion="detalles" className="py-24 px-5" style={{ background: IVORY_SOFT }}>
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <DemoSectionTitle eyebrow={lx("Dónde", "Where")} title={lx("Ceremonia y almuerzo", "Ceremony and lunch")} accent={GOLD} titleColor={FOREST} />
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Reveal from="left">
              <div className="rounded-3xl overflow-hidden border h-full min-h-[320px]" style={{ borderColor: `${GOLD}33` }}>
                <iframe
                  title={lx("Mapa de la Catedral Primada de América", "Map of Catedral Primada de América")}
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3784.5!2d-69.88!3d18.47!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sCatedral%20Primada%20de%20America!5e0!3m2!1ses!2sdo!4v1700000000000"
                  className="w-full h-full min-h-[320px] border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </Reveal>

            <Reveal from="right" delay={100}>
              <div className="space-y-5">
                {[
                  {
                    icon: Church,
                    tag: lx(`Ceremonia · ${horaMas(0)}`, `Ceremony · ${horaMas(0)}`),
                    name: "Catedral Primada de América",
                    detail: lx("Calle Isabel la Católica, Zona Colonial", "Isabel la Católica St., Colonial Zone"),
                    query: "Catedral+Primada+de+America+Santo+Domingo",
                    address: "Catedral Primada de América, Calle Isabel la Católica, Zona Colonial, Santo Domingo",
                  },
                  {
                    icon: Utensils,
                    tag: lx(`Almuerzo · ${horaMas(120)}`, `Lunch · ${horaMas(120)}`),
                    name: "Restaurante Pepperoni",
                    detail: lx("Salón privado · Santo Domingo", "Private room · Santo Domingo"),
                    query: "Pepperoni+Santo+Domingo",
                    address: "Restaurante Pepperoni, salón privado, Santo Domingo",
                  },
                ].map((place) => (
                  <div key={place.name} className="p-7 rounded-3xl border bg-white" style={{ borderColor: `${GOLD}33` }}>
                    <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] font-semibold mb-3" style={{ color: GOLD }}>
                      <place.icon className="w-4 h-4" aria-hidden="true" /> {place.tag}
                    </div>
                    <h3 className="font-serif text-xl mb-1.5" style={{ color: FOREST }}>
                      {place.name}
                    </h3>
                    <p className="text-sm opacity-65 mb-5">{place.detail}</p>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${place.query}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 px-5 py-3 text-white text-[11px] font-bold uppercase tracking-wider rounded-xl inline-flex items-center justify-center gap-2 min-h-[44px]"
                        style={{ background: FOREST }}
                      >
                        <Navigation className="w-4 h-4" aria-hidden="true" /> Maps
                      </a>
                      <a
                        href={`https://waze.com/ul?q=${place.query}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 px-5 py-3 border text-[11px] font-bold uppercase tracking-wider rounded-xl inline-flex items-center justify-center gap-2 min-h-[44px] hover:bg-[#F3EFE4] transition-colors"
                        style={{ borderColor: GOLD, color: GOLD }}
                      >
                        <Navigation className="w-4 h-4" aria-hidden="true" /> Waze
                      </a>
                    </div>
                    <button
                      onClick={() => copyAddress(place.name, place.address)}
                      className="mt-3 w-full px-5 py-2.5 text-[11px] font-semibold uppercase tracking-wider rounded-xl inline-flex items-center justify-center gap-2 min-h-[44px] hover:bg-[#F3EFE4] transition-colors"
                      style={{ color: copiedAddress === place.name ? GOLD_LIGHT : GOLD }}
                    >
                      {copiedAddress === place.name ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
                      {copiedAddress === place.name ? lx("¡Copiado!", "Copied!") : lx("Copiar dirección", "Copy address")}
                    </button>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- DRESS CODE */}
      <section id="vestimenta" data-seccion="dress_code" className="py-24 px-5">
        <div className="max-w-2xl mx-auto text-center">
          <Reveal>
            <DemoSectionTitle eyebrow={lx("Cómo vestir", "What to wear")} title={lx("Código de vestimenta", "Dress code")} accent={GOLD} titleColor={FOREST} subtitle={lx("Formal claro, sobrio y apropiado para el templo.", "Light formal, understated and suited to the church.")} />
          </Reveal>
          <Reveal delay={100}>
            <div className="p-7 rounded-3xl border bg-white" style={{ borderColor: `${GOLD}33` }}>
              <div className="flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.25em] font-semibold mb-4" style={{ color: GOLD }}>
                <Sparkles className="w-4 h-4" aria-hidden="true" /> {lx("Paleta sugerida", "Suggested palette")}
              </div>
              <div className="flex items-center justify-center gap-4">
                {[
                  { n: lx("Marfil", "Ivory"), c: IVORY_SOFT },
                  { n: lx("Verde", "Green"), c: FOREST },
                  { n: lx("Oro", "Gold"), c: GOLD },
                  { n: lx("Beige", "Beige"), c: "#DCCDB4" },
                ].map((c) => (
                  <div key={c.n} className="text-center">
                    <span className="block w-12 h-12 rounded-full border mb-1.5" style={{ background: c.c, borderColor: `${GOLD}55` }} aria-hidden="true" />
                    <span className="text-[9px] opacity-60 uppercase tracking-wider">{c.n}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ----------------------------------------------------------- PADRINOS */}
      <section id="padrinos" data-seccion="padrinos" className="py-24 px-5" style={{ background: IVORY_SOFT }}>
        <div className="max-w-4xl mx-auto">
          <Reveal>
            <DemoSectionTitle
              eyebrow={lx("Sus guías", "Her guides")}
              title={lx("Padres y padrinos", "Parents and godparents")}
              accent={GOLD}
              titleColor={FOREST}
              subtitle={lx(
                "Quienes acompañarán a Sofía María en su camino de fe.",
                "Those who will walk with Sofía María on her path of faith."
              )}
            />
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {godparents.map((p, idx) => (
              <Reveal key={p.name} delay={idx * 80}>
                <div className="p-8 rounded-3xl border bg-white text-center h-full" style={{ borderColor: `${GOLD}33` }}>
                  <Heart className="w-7 h-7 mx-auto mb-4" style={{ color: GOLD }} aria-hidden="true" />
                  <span className="block text-[10px] uppercase tracking-[0.25em] font-bold mb-2" style={{ color: GOLD }}>
                    {p.role}
                  </span>
                  <p className="font-serif text-xl" style={{ color: FOREST }}>
                    {p.name}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ GALERÍA */}
      <section id="galeria" data-seccion="galeria" className="py-24 px-5">
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <DemoSectionTitle eyebrow={lx("Sus primeros meses", "Her first months")} title={lx("Galería de Sofía", "Sofía's gallery")} accent={GOLD} titleColor={FOREST} />
          </Reveal>
          <Reveal delay={80}>
            <DemoGallery images={GALLERY} accent={GOLD} isEs={isEs} columnsClassName="grid-cols-2 md:grid-cols-4" />
          </Reveal>
        </div>
      </section>

      {/* -------------------------------------------------------------- AVISOS */}
      <section id="avisos" data-seccion="notas" className="py-24 px-5" style={{ background: IVORY_SOFT }}>
        <div className="max-w-3xl mx-auto">
          <Reveal>
            <DemoSectionTitle eyebrow={lx("Para que todo salga bien", "To make it smooth")} title={lx("Avisos para los invitados", "Notices for guests")} accent={GOLD} titleColor={FOREST} />
          </Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {notices.map((n, idx) => (
              <Reveal key={n.es} delay={idx * 70}>
                <div className="p-6 rounded-2xl border bg-white h-full" style={{ borderColor: `${GOLD}33` }}>
                  <div className="w-11 h-11 mb-4 rounded-full border flex items-center justify-center" style={{ borderColor: `${GOLD}66`, background: `${GOLD}0F` }}>
                    <n.icon className="w-5 h-5" style={{ color: GOLD }} aria-hidden="true" />
                  </div>
                  <h3 className="font-serif text-lg mb-1" style={{ color: FOREST }}>
                    {lx(n.es, n.en)}
                  </h3>
                  <p className="text-xs opacity-65 leading-relaxed">{lx(n.d_es, n.d_en)}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------------- RSVP */}
      <section id="rsvp" data-seccion="rsvp" className="py-24 px-5">
        <div className="max-w-xl mx-auto">
          <Reveal>
            <DemoSectionTitle eyebrow={lx("Te esperamos", "We're expecting you")} title={lx("Confirma tu asistencia", "Confirm your attendance")} accent={GOLD} titleColor={FOREST} />
          </Reveal>

          <Reveal delay={100}>
            <div className="p-7 sm:p-9 rounded-3xl border-2 shadow-xl bg-white" style={{ borderColor: FOREST }}>
              <p className="text-xs opacity-60 text-center mb-7">
                {lx(`Agradecemos confirmar antes del ${limiteEs.dia} de ${limiteEs.mes}`, `Please confirm before ${limiteEn.mes} ${limiteEn.dia}`)}
              </p>

              <form onSubmit={handleRsvpSubmit} className="space-y-5">
                <div>
                  <label htmlFor="bautizo-name" className="block text-[10px] uppercase tracking-[0.2em] font-semibold opacity-70 mb-2">
                    {lx("Nombre completo *", "Full name *")}
                  </label>
                  <input id="bautizo-name" type="text" required value={rsvpData.fullName} onChange={(e) => setRsvpData({ ...rsvpData, fullName: e.target.value })} placeholder={lx("Ej. Familia Almanzar Santos", "E.g. The Almanzar Santos family")} className={field} style={fieldStyle} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="bautizo-attendance" className="block text-[10px] uppercase tracking-[0.2em] font-semibold opacity-70 mb-2">
                      {lx("Asistencia", "Attendance")}
                    </label>
                    <select id="bautizo-attendance" value={rsvpData.attendance} onChange={(e) => setRsvpData({ ...rsvpData, attendance: parseAttendance(e.target.value) })} className={field} style={fieldStyle}>
                      <option value="Confirmado">{lx("Ahí estaremos", "We'll be there")}</option>
                      <option value="Declina">{lx("No podremos asistir", "We can't make it")}</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="bautizo-guests" className="block text-[10px] uppercase tracking-[0.2em] font-semibold opacity-70 mb-2">
                      {lx("Nº de personas", "Number of guests")}
                    </label>
                    <select id="bautizo-guests" value={rsvpData.guestCount} onChange={(e) => setRsvpData({ ...rsvpData, guestCount: Number(e.target.value) })} className={field} style={fieldStyle}>
                      {[1, 2, 3, 4].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="bautizo-menu" className="block text-[10px] uppercase tracking-[0.2em] font-semibold opacity-70 mb-2">
                    {lx("Preferencia de menú", "Menu preference")}
                  </label>
                  <select id="bautizo-menu" value={rsvpData.menuPreference} onChange={(e) => setRsvpData({ ...rsvpData, menuPreference: e.target.value })} className={field} style={fieldStyle}>
                    <option>{lx("Almuerzo familiar", "Family lunch")}</option>
                    <option>{lx("Opción vegetariana", "Vegetarian option")}</option>
                    <option>{lx("Menú infantil", "Children's menu")}</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="bautizo-notes" className="block text-[10px] uppercase tracking-[0.2em] font-semibold opacity-70 mb-2">
                    {lx("Alergias o notas (opcional)", "Allergies or notes (optional)")}
                  </label>
                  <input id="bautizo-notes" type="text" value={rsvpData.dietaryNotes} onChange={(e) => setRsvpData({ ...rsvpData, dietaryNotes: e.target.value })} placeholder={lx("Ej. Sin lactosa", "E.g. Lactose free")} className={field} style={fieldStyle} />
                </div>

                <button
                  type="submit"
                  className="w-full py-4 text-white font-bold text-[11px] uppercase tracking-[0.2em] rounded-xl shadow-lg inline-flex items-center justify-center gap-2 min-h-[52px] transition-transform active:scale-95"
                  style={{ background: FOREST }}
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  {lx("Enviar confirmación por WhatsApp", "Send confirmation via WhatsApp")}
                </button>
              </form>

              {rsvpSubmitted && <DemoRsvpNotice isEs={isEs} tone="light" />}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------- MENSAJE FINAL */}
      <section id="despedida" data-seccion="mensaje_final" className="py-24 px-5 pb-32" style={{ background: IVORY_SOFT }}>
        <div className="max-w-2xl mx-auto text-center">
          <Reveal>
            <Church className="w-8 h-8 mx-auto mb-6" style={{ color: GOLD }} aria-hidden="true" />
            <p className="font-serif text-2xl sm:text-3xl font-light italic leading-relaxed mb-6" style={{ color: FOREST }}>
              {lx(
                "Gracias por acompañarnos en este día de bendición. Que Dios los guarde siempre.",
                "Thank you for joining us on this day of blessing. May God keep you always."
              )}
            </p>
            <DemoDivider accent={GOLD} />
            <p className="text-xs opacity-60 mt-6">{lx("Con amor, la familia Almanzar Santos", "With love, the Almanzar Santos family")}</p>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
