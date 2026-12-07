import { useState, FormEvent } from "react";
import {
  ArrowRight,
  Baby,
  Calendar,
  CalendarPlus,
  Car,
  Check,
  Copy,
  Gift,
  Heart,
  Info,
  MapPin,
  Music,
  Navigation,
  Send,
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

interface BabyShowerDemoProps {
  onBackToHome: () => void;
}

/* Terracota suave: nude, cacao y arena. */
const COCOA = "#3D302F";
const CREAM = "#FDFAF6";
const CREAM_SOFT = "#F5EDE4";
const TERRACOTTA = "#C88A72";
const TERRACOTTA_LIGHT = "#E8C5B0";

const PALETTE: DemoPalette = { accent: TERRACOTTA, onAccent: "#FFFFFF", bar: COCOA };

const HERO =
  "https://images.unsplash.com/photo-1555252333-9f8e92e65df9?auto=format&fit=crop&q=80&w=1600";

// Comprobadas una a una: aquí había un estetoscopio y una pagoda japonesa en
// la galería de un baby shower. Unsplash devuelve HTTP 200 con la foto que sea,
// así que un enlace «vivo» no garantiza que la imagen tenga sentido.
const GALLERY = [
  "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&q=80&w=900",
  "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=900",
  "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&q=80&w=900",
];

// Primer sábado a 75 días o más, a las 4:00 PM (hora dominicana): se mueve sola con el tiempo.
const FECHA = fechaDeMuestra({ minDias: 75, diaSemana: 6, hora: "16:00" });
const DURACION_HORAS = 3;
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
/** Hora (12 h) de un momento del programa: FECHA más `min` minutos. */
const horaMas = (min: number) => partesFecha(new Date(FECHA.getTime() + min * 60_000), "en").hora12;
/** «Sábado 10 de Octubre, 2026 · 4:00 PM» / «Saturday, October 10, 2026 · 4:00 PM». */
const fechaEs = (mesMayuscula: boolean) => {
  const p = partesFecha(FECHA, "es");
  return `${cap(p.diaSemana)} ${p.dia} de ${mesMayuscula ? cap(p.mes) : p.mes}, ${p.anio} · ${p.hora12}`;
};
const fechaEn = () => {
  const p = partesFecha(FECHA, "en");
  return `${p.diaSemana}, ${p.mes} ${p.dia}, ${p.anio} · ${p.hora12}`;
};
const EVENTO = {
  titulo: "Baby Shower de Mateo",
  detalle: "Baby Shower de Mateo",
  lugar: "Terraza Las Verandas, Casa de Campo, La Romana",
  inicio: FECHA,
  duracionHoras: DURACION_HORAS,
};

export default function BabyShowerDemo({ onBackToHome }: BabyShowerDemoProps) {
  const { language, setLanguage } = useLanguage();
  const isEs = language === "es";
  const lx = (es: string, en: string) => (isEs ? es : en);
  useSectionReveal();

  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [audioCtx, setAudioCtx] = useState<AudioContext | null>(null);
  const [copiedGift, setCopiedGift] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);

  const [rsvpData, setRsvpData] = useState<RsvpFormData>({
    fullName: "",
    attendance: "Confirmado",
    guestCount: 1,
    menuPreference: lx("Merienda dulce y salada", "Sweet and savoury tea"),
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
      osc.frequency.setValueAtTime(392, ctx.currentTime);
      gain.gain.setValueAtTime(0.012, ctx.currentTime);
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
    window.open(createRsvpWhatsAppUrl("Baby Shower Mateo", rsvpData), "_blank", "noopener,noreferrer");
    setRsvpSubmitted(true);
  };

  const copyGift = () => {
    navigator.clipboard?.writeText("Banco Popular · 655-73218-1 · Familia Guzmán Peña");
    setCopiedGift(true);
    setTimeout(() => setCopiedGift(false), 2500);
  };

  const copyAddress = () => {
    navigator.clipboard?.writeText("Terraza Las Verandas, Casa de Campo, La Romana");
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2500);
  };

  const googleCalendarUrl = enlaceGoogleCalendar(EVENTO);

  const scrollToSection = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  const addToCalendar = () => {
    const ics = construirIcs(EVENTO);
    const blob = new Blob([ics], { type: "text/calendar" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "baby-shower-mateo.ics";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const limiteEs = partesFecha(sumarDias(FECHA, -9), "es");
  const limiteEn = partesFecha(sumarDias(FECHA, -9), "en");

  const programme = [
    { time: horaMas(0), icon: Heart, es: "Recepción y merienda", en: "Reception & tea", d_es: "Bienvenida en la terraza, entre flores y globos.", d_en: "Welcome on the terrace, among flowers and balloons." },
    { time: horaMas(45), icon: Sparkles, es: "Juegos para invitados", en: "Guest games", d_es: "«Adivina el biberón» y el clásico de los pañales.", d_en: "'Guess the bottle' and the classic diaper game." },
    { time: horaMas(90), icon: Gift, es: "Apertura de regalos", en: "Gift opening", d_es: "Con la mamá en el sillón de honor.", d_en: "With mum in the seat of honour." },
    { time: horaMas(135), icon: Utensils, es: "Corte del pastel", en: "Cake cutting", d_es: "Pastel de dos pisos en tonos nude.", d_en: "Two-tier cake in nude tones." },
    { time: horaMas(180), icon: Music, es: "Brindis de despedida", en: "Farewell toast", d_es: "Con mocktails para todos.", d_en: "With mocktails for everyone." },
  ];

  const honorCourt = [
    { role: lx("Futuros papás", "Parents-to-be"), name: "Daniela Peña & Andrés Guzmán" },
    { role: lx("Abuela anfitriona", "Hostess grandmother"), name: "Beatriz de Guzmán" },
    { role: lx("Madrina de Mateo", "Mateo's godmother"), name: "Claudia Peña" },
    { role: lx("Padrino de Mateo", "Mateo's godfather"), name: "Rafael Guzmán" },
  ];

  const notices = [
    {
      icon: Car,
      es: "Parqueo",
      en: "Parking",
      d_es: "Hay estacionamiento gratuito dentro de Casa de Campo, junto a la terraza.",
      d_en: "Free parking inside Casa de Campo, next to the terrace.",
    },
    {
      icon: Baby,
      es: "Niños bienvenidos",
      en: "Children welcome",
      d_es: "Habrá un rincón de juegos con una persona a cargo para los más pequeños.",
      d_en: "There will be a play corner with a supervisor for the little ones.",
    },
    {
      icon: Gift,
      es: "Sobre los regalos",
      en: "About gifts",
      d_es: "Si prefieres entregar tu regalo en persona, tendremos una mesa en la entrada.",
      d_en: "If you'd rather hand over your gift in person, there will be a table at the entrance.",
    },
    {
      icon: Info,
      es: "Hospedaje cercano",
      en: "Nearby lodging",
      d_es: "Quienes viajen pueden preguntarnos por hoteles a pocos minutos del lugar.",
      d_en: "Guests travelling in can ask us about hotels a few minutes from the venue.",
    },
  ];

  const field = "w-full px-4 py-3 rounded-xl text-sm focus:outline-none focus-visible:ring-2 transition-colors min-h-[48px]";
  const fieldStyle = { background: CREAM, border: `1px solid ${TERRACOTTA}55`, color: COCOA };

  const navItems = [
    { id: "llegada", label: lx("Bienvenida", "Welcome") },
    { id: "cuenta", label: lx("Cuenta regresiva", "Countdown") },
    { id: "historia", label: lx("Mensaje", "Message") },
    { id: "detalles", label: lx("Ubicación", "Venue") },
    { id: "vestimenta", label: lx("Vestimenta", "Dress code") },
    { id: "programa", label: lx("Programa", "Programme") },
    { id: "padrinos", label: lx("Personas especiales", "Special people") },
    { id: "galeria", label: lx("Galería", "Gallery") },
    { id: "regalos", label: lx("Mesa de Regalos", "Registry") },
    { id: "avisos", label: lx("Avisos", "Notices") },
  ];

  return (
    <div className="min-h-screen font-sans relative" style={{ background: CREAM, color: COCOA }}>
      <div className="fixed bottom-6 right-5 z-40" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        <DemoMusicToggle
          isPlaying={isPlayingMusic}
          onToggle={toggleMusic}
          isEs={isEs}
          labelOn={lx("Nana sonando", "Lullaby playing")}
          labelOff={lx("Reproducir nana", "Play lullaby")}
          className={`p-3.5 rounded-full shadow-2xl flex items-center gap-2 text-xs font-semibold tracking-wider uppercase transition-all duration-300 border ${
            isPlayingMusic ? "text-white" : "hover:opacity-80"
          }`}
        />
      </div>

      <DemoTopBar onBackToHome={onBackToHome} sampleName="Baby Shower Mateo" isEs={isEs} setLanguage={setLanguage} palette={PALETTE} />
      <DemoSubNav
        items={navItems}
        ctaId="rsvp"
        ctaLabel="RSVP"
        onNavigate={scrollToSection}
        palette={PALETTE}
        background={`${CREAM}F2`}
        ariaLabel={lx("Secciones de la invitación", "Invitation sections")}
      />

      {/* ---------------------------------------------------------------- HERO */}
      <header id="llegada" data-seccion="portada" className="relative min-h-[92vh] flex items-center justify-center text-center px-5 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={HERO}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-center scale-105"
            style={{ opacity: 0.3 }}
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, ${CREAM}E6, ${CREAM}D9 45%, ${CREAM})` }} />
        </div>

        <div className="relative z-10 max-w-3xl py-20">
          <Reveal from="none">
            <div className="w-20 h-20 mx-auto mb-8 rounded-full border-2 flex items-center justify-center" style={{ borderColor: `${TERRACOTTA}80`, background: "#FFFFFFAA" }}>
              <Baby className="w-8 h-8" style={{ color: TERRACOTTA }} aria-hidden="true" />
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.3em] uppercase mb-7 border"
              style={{ color: TERRACOTTA, borderColor: `${TERRACOTTA}66`, background: "#FFFFFFCC" }}
            >
              {lx("Baby Shower especial", "Special Baby Shower")}
            </div>
          </Reveal>

          <Reveal delay={180}>
            <h1 className="font-serif text-5xl sm:text-7xl font-light mb-4 leading-[1.05]" style={{ color: COCOA }}>
              {lx("Bienvenido,", "Welcome,")}
              <span className="block italic" style={{ color: TERRACOTTA }}>
                Mateo
              </span>
            </h1>
          </Reveal>

          <Reveal delay={260}>
            <DemoDivider accent={TERRACOTTA} />
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.35em] font-semibold my-6" style={{ color: TERRACOTTA }}>
              {lx(fechaEs(true), fechaEn())}
              <span className="block mt-2 opacity-60 tracking-[0.2em]">Terraza Privada · Casa de Campo</span>
            </p>
          </Reveal>

          <Reveal delay={340}>
            <p className="font-serif text-lg sm:text-2xl font-light italic max-w-xl mx-auto mb-10 leading-relaxed opacity-80">
              {lx(
                "«Un pequeño gran milagro está en camino.»",
                "«A sweet little miracle is on his way.»"
              )}
            </p>
          </Reveal>

          <Reveal delay={500}>
            <div className="flex flex-col sm:flex-row gap-3 justify-center mt-10">
              <button
                onClick={() => scrollToSection("rsvp")}
                className="px-8 py-4 text-white font-bold text-[11px] uppercase tracking-[0.2em] rounded-xl shadow-lg transition-transform active:scale-95 min-h-[48px] inline-flex items-center justify-center gap-2"
                style={{ background: TERRACOTTA }}
              >
                {lx("Confirmar asistencia", "Confirm attendance")}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </Reveal>
        </div>
      </header>

      {/* ------------------------------------------------------ CUENTA REGRESIVA */}
      <section id="cuenta" data-seccion="cuenta_regresiva" className="py-24 px-5" style={{ background: CREAM_SOFT }}>
        <div className="max-w-3xl mx-auto text-center">
          <Reveal>
            <DemoSectionTitle eyebrow={lx("Falta poco", "Almost here")} title={lx("Cuenta regresiva", "Countdown")} accent={TERRACOTTA} titleColor={COCOA} />
          </Reveal>
          <Reveal delay={80}>
            <DemoCountdown
              target={FECHA.getTime()}
              accent={TERRACOTTA}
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
                style={{ background: TERRACOTTA }}
              >
                <Calendar className="w-4 h-4" aria-hidden="true" />
                {lx("Guardar la fecha · Google Calendar", "Save the date · Google Calendar")}
              </a>
              <button
                onClick={addToCalendar}
                className="px-7 py-3.5 border font-semibold text-[11px] uppercase tracking-[0.2em] rounded-xl transition-colors min-h-[48px] inline-flex items-center justify-center gap-2 hover:bg-white"
                style={{ borderColor: TERRACOTTA, color: TERRACOTTA }}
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
            <DemoSectionTitle eyebrow={lx("De los futuros papás", "From the parents-to-be")} title={lx("Nuestra pequeña gran historia", "Our little big story")} accent={TERRACOTTA} titleColor={COCOA} />
          </Reveal>
          <Reveal delay={100}>
            <div className="space-y-5 font-serif text-lg sm:text-xl font-light italic leading-relaxed opacity-85">
              <p>
                {lx(
                  "Hace unos meses nuestra vida cambió con una noticia: Mateo viene en camino. Desde entonces cada día es una ilusión nueva, una patadita, un nombre susurrado en voz baja.",
                  "A few months ago our lives changed with a piece of news: Mateo is on his way. Since then every day has been a new joy, a little kick, a name whispered softly."
                )}
              </p>
              <p>
                {lx(
                  "Queremos recibirlo rodeados de las personas que más queremos. Gracias por acompañarnos en esta tarde tan especial.",
                  "We want to welcome him surrounded by the people we love most. Thank you for joining us on this special afternoon."
                )}
              </p>
              <p className="not-italic text-sm uppercase tracking-[0.25em] font-sans font-semibold pt-2" style={{ color: TERRACOTTA }}>
                Daniela &amp; Andrés
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------------ DETALLES */}
      <section id="detalles" data-seccion="detalles" className="py-24 px-5" style={{ background: CREAM_SOFT }}>
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <DemoSectionTitle eyebrow={lx("Dónde y cuándo", "Where and when")} title={lx("Terraza Las Verandas", "Las Verandas Terrace")} accent={TERRACOTTA} titleColor={COCOA} />
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Reveal from="left">
              <div className="rounded-3xl overflow-hidden border h-full min-h-[320px]" style={{ borderColor: `${TERRACOTTA}33` }}>
                <iframe
                  title={lx("Mapa de Casa de Campo", "Map of Casa de Campo")}
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3776.5!2d-68.91!3d18.42!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sCasa%20de%20Campo%20La%20Romana!5e0!3m2!1ses!2sdo!4v1700000000000"
                  className="w-full h-full min-h-[320px] border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </Reveal>

            <Reveal from="right" delay={100}>
              <div className="p-7 rounded-3xl border bg-white" style={{ borderColor: `${TERRACOTTA}33` }}>
                <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] font-semibold mb-3" style={{ color: TERRACOTTA }}>
                  <MapPin className="w-4 h-4" aria-hidden="true" /> {lx("Lugar", "Venue")}
                </div>
                <h3 className="font-serif text-2xl mb-1.5" style={{ color: COCOA }}>
                  Terraza Las Verandas
                </h3>
                <p className="text-sm opacity-65 mb-1">{lx("Casa de Campo · La Romana", "Casa de Campo · La Romana")}</p>
                <p className="text-sm font-semibold mb-6" style={{ color: TERRACOTTA }}>
                  {lx(fechaEs(false), fechaEn())}
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=Casa+de+Campo+La+Romana"
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 px-5 py-3.5 text-white text-[11px] font-bold uppercase tracking-wider rounded-xl inline-flex items-center justify-center gap-2 min-h-[48px]"
                    style={{ background: TERRACOTTA }}
                  >
                    <Navigation className="w-4 h-4" aria-hidden="true" /> Google Maps
                  </a>
                  <a
                    href="https://waze.com/ul?q=Casa%20de%20Campo%20La%20Romana"
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 px-5 py-3.5 border text-[11px] font-bold uppercase tracking-wider rounded-xl inline-flex items-center justify-center gap-2 min-h-[48px] hover:bg-[#F5EDE4] transition-colors"
                    style={{ borderColor: TERRACOTTA, color: TERRACOTTA }}
                  >
                    <Navigation className="w-4 h-4" aria-hidden="true" /> Waze
                  </a>
                </div>
                <button
                  onClick={copyAddress}
                  className="mt-3 w-full px-5 py-3 text-[11px] font-semibold uppercase tracking-wider rounded-xl inline-flex items-center justify-center gap-2 min-h-[44px] hover:bg-[#F5EDE4] transition-colors"
                  style={{ color: copiedAddress ? TERRACOTTA_LIGHT : TERRACOTTA }}
                >
                  {copiedAddress ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
                  {copiedAddress ? lx("¡Copiado!", "Copied!") : lx("Copiar dirección", "Copy address")}
                </button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- DRESS CODE */}
      <section id="vestimenta" data-seccion="dress_code" className="py-24 px-5">
        <div className="max-w-2xl mx-auto text-center">
          <Reveal>
            <DemoSectionTitle eyebrow={lx("Cómo vestir", "What to wear")} title={lx("Código de vestimenta", "Dress code")} accent={TERRACOTTA} titleColor={COCOA} subtitle={lx("Tonos tierra y nude, cómodo y fresco para la terraza.", "Earth and nude tones, comfortable and light for the terrace.")} />
          </Reveal>
          <Reveal delay={100}>
            <div className="p-7 rounded-3xl border bg-white" style={{ borderColor: `${TERRACOTTA}33` }}>
              <div className="flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.25em] font-semibold mb-4" style={{ color: TERRACOTTA }}>
                <Sparkles className="w-4 h-4" aria-hidden="true" /> {lx("Paleta sugerida", "Suggested palette")}
              </div>
              <div className="flex items-center justify-center gap-4">
                {[
                  { n: lx("Nude", "Nude"), c: TERRACOTTA_LIGHT },
                  { n: lx("Terracota", "Terracotta"), c: TERRACOTTA },
                  { n: lx("Cacao", "Cocoa"), c: COCOA },
                  { n: lx("Arena", "Sand"), c: "#E5D7C6" },
                ].map((c) => (
                  <div key={c.n} className="text-center">
                    <span className="block w-12 h-12 rounded-full border mb-1.5" style={{ background: c.c, borderColor: `${TERRACOTTA}55` }} aria-hidden="true" />
                    <span className="text-[9px] opacity-60 uppercase tracking-wider">{c.n}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ----------------------------------------------------------- PROGRAMA */}
      <section id="programa" data-seccion="cronograma" className="py-24 px-5" style={{ background: CREAM_SOFT }}>
        <div className="max-w-3xl mx-auto">
          <Reveal>
            <DemoSectionTitle eyebrow={lx("La tarde", "The afternoon")} title={lx("Programa de la merienda", "Afternoon programme")} accent={TERRACOTTA} titleColor={COCOA} />
          </Reveal>

          <ol className="space-y-4">
            {programme.map((item, idx) => (
              <li key={item.time}>
                <Reveal delay={idx * 70}>
                  <div className="flex items-start gap-5 p-5 sm:p-6 rounded-2xl border bg-white" style={{ borderColor: `${TERRACOTTA}33` }}>
                    <div className="w-12 h-12 shrink-0 rounded-full border flex items-center justify-center" style={{ borderColor: `${TERRACOTTA}66`, background: `${TERRACOTTA}0F` }}>
                      <item.icon className="w-5 h-5" style={{ color: TERRACOTTA }} aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] uppercase tracking-[0.25em] font-bold block mb-1" style={{ color: TERRACOTTA }}>
                        {item.time}
                      </span>
                      <h3 className="font-serif text-xl mb-1" style={{ color: COCOA }}>
                        {lx(item.es, item.en)}
                      </h3>
                      <p className="text-xs opacity-65 leading-relaxed">{lx(item.d_es, item.d_en)}</p>
                    </div>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ------------------------------------------------------------ PADRINOS */}
      <section id="padrinos" data-seccion="padrinos" className="py-24 px-5">
        <div className="max-w-4xl mx-auto">
          <Reveal>
            <DemoSectionTitle
              eyebrow={lx("Quienes lo esperan", "Those waiting for him")}
              title={lx("Personas especiales", "Special people")}
              accent={TERRACOTTA}
              titleColor={COCOA}
              subtitle={lx("La familia que acompañará a Mateo desde el primer día.", "The family who will be by Mateo's side from day one.")}
            />
          </Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {honorCourt.map((p, idx) => (
              <Reveal key={p.name} delay={idx * 80}>
                <div className="p-8 rounded-3xl border bg-white text-center h-full" style={{ borderColor: `${TERRACOTTA}33` }}>
                  <Heart className="w-7 h-7 mx-auto mb-4" style={{ color: TERRACOTTA }} aria-hidden="true" />
                  <span className="block text-[10px] uppercase tracking-[0.25em] font-bold mb-2" style={{ color: TERRACOTTA }}>
                    {p.role}
                  </span>
                  <p className="font-serif text-xl" style={{ color: COCOA }}>
                    {p.name}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ GALERÍA */}
      <section id="galeria" data-seccion="galeria" className="py-24 px-5" style={{ background: CREAM_SOFT }}>
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <DemoSectionTitle eyebrow={lx("La espera", "The wait")} title={lx("Camino a conocerte", "On our way to meet you")} accent={TERRACOTTA} titleColor={COCOA} />
          </Reveal>
          <Reveal delay={80}>
            <DemoGallery images={GALLERY} accent={TERRACOTTA} isEs={isEs} columnsClassName="grid-cols-1 sm:grid-cols-3" heightClassName="h-56" />
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------------ REGALOS */}
      <section id="regalos" data-seccion="regalos" className="py-24 px-5">
        <div className="max-w-2xl mx-auto text-center">
          <Reveal>
            <DemoSectionTitle
              eyebrow={lx("Para Mateo", "For Mateo")}
              title={lx("Mesa de regalos", "Gift registry")}
              accent={TERRACOTTA}
              titleColor={COCOA}
              subtitle={lx(
                "Tu presencia es nuestro mayor regalo. Si deseas obsequiar algo, aquí tienes los datos.",
                "Your presence is our best gift. If you'd like to give something, here are the details."
              )}
            />
          </Reveal>

          <Reveal delay={100}>
            <div className="p-8 rounded-3xl border bg-white" style={{ borderColor: `${TERRACOTTA}33` }}>
              <Gift className="w-9 h-9 mx-auto mb-4" style={{ color: TERRACOTTA }} aria-hidden="true" />
              <p className="text-sm opacity-70 mb-6">{lx("Artículos preparados para el cuarto de Mateo", "Items prepared for Mateo's nursery")}</p>
              <button
                onClick={copyGift}
                className="px-7 py-3.5 border text-[11px] font-semibold uppercase tracking-wider rounded-xl inline-flex items-center justify-center gap-2 min-h-[48px] transition-colors hover:bg-[#F5EDE4]"
                style={{ borderColor: TERRACOTTA, color: copiedGift ? TERRACOTTA_LIGHT : TERRACOTTA }}
              >
                {copiedGift ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
                {copiedGift ? lx("¡Copiado!", "Copied!") : lx("Copiar datos bancarios", "Copy bank details")}
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* -------------------------------------------------------------- AVISOS */}
      <section id="avisos" data-seccion="notas" className="py-24 px-5" style={{ background: CREAM_SOFT }}>
        <div className="max-w-3xl mx-auto">
          <Reveal>
            <DemoSectionTitle eyebrow={lx("Para que todo salga bien", "To make it smooth")} title={lx("Avisos para los invitados", "Notices for guests")} accent={TERRACOTTA} titleColor={COCOA} />
          </Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {notices.map((n, idx) => (
              <Reveal key={n.es} delay={idx * 70}>
                <div className="p-6 rounded-2xl border bg-white h-full" style={{ borderColor: `${TERRACOTTA}33` }}>
                  <div className="w-11 h-11 mb-4 rounded-full border flex items-center justify-center" style={{ borderColor: `${TERRACOTTA}66`, background: `${TERRACOTTA}0F` }}>
                    <n.icon className="w-5 h-5" style={{ color: TERRACOTTA }} aria-hidden="true" />
                  </div>
                  <h3 className="font-serif text-lg mb-1" style={{ color: COCOA }}>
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
            <DemoSectionTitle eyebrow={lx("Te esperamos", "We're expecting you")} title={lx("Confirma tu asistencia", "Confirm your attendance")} accent={TERRACOTTA} titleColor={COCOA} />
          </Reveal>

          <Reveal delay={100}>
            <div className="p-7 sm:p-9 rounded-3xl border-2 shadow-xl bg-white" style={{ borderColor: TERRACOTTA }}>
              <p className="text-xs opacity-60 text-center mb-7">
                {lx(`Agradecemos confirmar antes del ${limiteEs.dia} de ${limiteEs.mes}`, `Please confirm before ${limiteEn.mes} ${limiteEn.dia}`)}
              </p>

              <form onSubmit={handleRsvpSubmit} className="space-y-5">
                <div>
                  <label htmlFor="baby-name" className="block text-[10px] uppercase tracking-[0.2em] font-semibold opacity-70 mb-2">
                    {lx("Nombre completo *", "Full name *")}
                  </label>
                  <input id="baby-name" type="text" required value={rsvpData.fullName} onChange={(e) => setRsvpData({ ...rsvpData, fullName: e.target.value })} placeholder={lx("Ej. Claudia Peña", "E.g. Claudia Peña")} className={field} style={fieldStyle} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="baby-attendance" className="block text-[10px] uppercase tracking-[0.2em] font-semibold opacity-70 mb-2">
                      {lx("Asistencia", "Attendance")}
                    </label>
                    <select id="baby-attendance" value={rsvpData.attendance} onChange={(e) => setRsvpData({ ...rsvpData, attendance: parseAttendance(e.target.value) })} className={field} style={fieldStyle}>
                      <option value="Confirmado">{lx("¡Ahí estaré!", "I'll be there!")}</option>
                      <option value="Declina">{lx("No podré asistir", "I can't make it")}</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="baby-guests" className="block text-[10px] uppercase tracking-[0.2em] font-semibold opacity-70 mb-2">
                      {lx("Nº de personas", "Number of guests")}
                    </label>
                    <select id="baby-guests" value={rsvpData.guestCount} onChange={(e) => setRsvpData({ ...rsvpData, guestCount: Number(e.target.value) })} className={field} style={fieldStyle}>
                      {[1, 2, 3].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="baby-menu" className="block text-[10px] uppercase tracking-[0.2em] font-semibold opacity-70 mb-2">
                    {lx("Preferencia de merienda", "Tea preference")}
                  </label>
                  <select id="baby-menu" value={rsvpData.menuPreference} onChange={(e) => setRsvpData({ ...rsvpData, menuPreference: e.target.value })} className={field} style={fieldStyle}>
                    <option>{lx("Merienda dulce y salada", "Sweet and savoury tea")}</option>
                    <option>{lx("Opción vegetariana", "Vegetarian option")}</option>
                    <option>{lx("Opción sin gluten", "Gluten-free option")}</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="baby-notes" className="block text-[10px] uppercase tracking-[0.2em] font-semibold opacity-70 mb-2">
                    {lx("Alergias o notas (opcional)", "Allergies or notes (optional)")}
                  </label>
                  <input id="baby-notes" type="text" value={rsvpData.dietaryNotes} onChange={(e) => setRsvpData({ ...rsvpData, dietaryNotes: e.target.value })} placeholder={lx("Ej. Sin lactosa", "E.g. Lactose free")} className={field} style={fieldStyle} />
                </div>

                <button
                  type="submit"
                  className="w-full py-4 text-white font-bold text-[11px] uppercase tracking-[0.2em] rounded-xl shadow-lg inline-flex items-center justify-center gap-2 min-h-[52px] transition-transform active:scale-95"
                  style={{ background: TERRACOTTA }}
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
      <section id="despedida" data-seccion="mensaje_final" className="py-24 px-5 pb-32" style={{ background: CREAM_SOFT }}>
        <div className="max-w-2xl mx-auto text-center">
          <Reveal>
            <Heart className="w-8 h-8 mx-auto mb-6" style={{ color: TERRACOTTA }} aria-hidden="true" />
            <p className="font-serif text-2xl sm:text-3xl font-light italic leading-relaxed mb-6" style={{ color: COCOA }}>
              {lx(
                "Gracias por ser parte de la llegada de Mateo. Te esperamos con el corazón lleno de ilusión.",
                "Thank you for being part of Mateo's arrival. We await you with hearts full of joy."
              )}
            </p>
            <DemoDivider accent={TERRACOTTA} />
            <p className="text-xs opacity-60 mt-6">{lx("Con amor, la familia Guzmán Peña", "With love, the Guzmán Peña family")}</p>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
