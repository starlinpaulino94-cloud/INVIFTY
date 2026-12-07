import { useState, useEffect, FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Baby,
  BedDouble,
  Calendar,
  CalendarPlus,
  Car,
  Check,
  Clock,
  Copy,
  Footprints,
  Globe,
  MapPin,
  Navigation,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import DemoMusicToggle from "../components/common/DemoMusicToggle";
import DemoRsvpNotice from "../components/common/DemoRsvpNotice";
import Reveal from "../components/common/Reveal";
import { useLanguage } from "../context/LanguageContext";
import { RsvpFormData } from "../types";
import { parseAttendance } from "../utils/rsvp";
import {
  construirIcs,
  diaYMes,
  enlaceGoogleCalendar,
  fechaCompleta,
  fechaDeMuestra,
  partesFecha,
  sumarDias,
} from "../utils/fechaMuestra";
import { createDemoWatermarkWhatsAppUrl, createRsvpWhatsAppUrl } from "../utils/whatsapp";

interface AdultCumpleDemoProps {
  onBackToHome: () => void;
}

/* -------------------------------------------------------------------------
 * Paleta náutica de gala: azul marino profundo, oro y arena.
 * Se declara aquí para que toda la muestra beba del mismo sitio.
 * ---------------------------------------------------------------------- */
const NAVY_DEEP = "#060D1F";
const NAVY = "#0B132B";
const NAVY_SOFT = "#151E3D";
const GOLD = "#D4AF37";
const GOLD_LIGHT = "#F2D06B";
const SAND = "#E8DCC8";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1544148103-0773bf10d330?auto=format&fit=crop&q=80&w=1600";

const GALLERY = [
  "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&q=80&w=900",
  "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=900",
  "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&q=80&w=900",
  "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&q=80&w=900",
  "https://images.unsplash.com/photo-1541532713592-79a0317b6b77?auto=format&fit=crop&q=80&w=900",
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=900",
];

const VENUE_ADDRESS = "Plaza Portofino, Marina Casa de Campo, La Romana";

/** El evento: primer sábado a 90 días o más desde hoy, 8:00 PM (hora de Santo Domingo). */
const FECHA = fechaDeMuestra({ minDias: 90, diaSemana: 6, hora: "20:00" });

/** Evento de calendario (8:00 PM, seis horas de velada). */
const EVENTO_CALENDARIO = {
  titulo: "50 Años de Roberto Almánzar",
  detalle: "Celebración de los 50 años de Roberto Almánzar · Plaza Portofino, Marina Casa de Campo.",
  lugar: VENUE_ADDRESS,
  inicio: FECHA,
  duracionHoras: 6,
};
const GOOGLE_CALENDAR_URL = enlaceGoogleCalendar(EVENTO_CALENDARIO);

const mayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** «Sábado 5 de Diciembre, 2026» (portada) o «Sábado 5 de diciembre, 2026» (lugar) / «Saturday, December 5, 2026». */
function fechaEvento(lang: "es" | "en", mesCapital: boolean): string {
  if (lang === "en") return fechaCompleta(FECHA, "en");
  const p = partesFecha(FECHA, "es");
  return `${mayuscula(p.diaSemana)} ${p.dia} de ${mesCapital ? mayuscula(p.mes) : p.mes}, ${p.anio}`;
}

/** Separador editorial con rombo, para respirar entre secciones. */
function Divider() {
  return (
    <div className="flex items-center justify-center gap-4 py-2" aria-hidden="true">
      <span className="h-px w-16 sm:w-28" style={{ background: `linear-gradient(to right, transparent, ${GOLD}80)` }} />
      <span className="rotate-45 block w-2 h-2 border" style={{ borderColor: GOLD }} />
      <span className="h-px w-16 sm:w-28" style={{ background: `linear-gradient(to left, transparent, ${GOLD}80)` }} />
    </div>
  );
}

/** Encabezado de sección: antetítulo, título serif y separador. */
function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="text-center mb-12">
      <span className="text-[10px] uppercase tracking-[0.45em] font-semibold block mb-3" style={{ color: GOLD }}>
        {eyebrow}
      </span>
      <h2 className="font-serif text-3xl sm:text-5xl font-light text-white mb-4">{title}</h2>
      <Divider />
    </div>
  );
}

export default function AdultCumpleDemo({ onBackToHome }: AdultCumpleDemoProps) {
  const { language, setLanguage, t } = useLanguage();
  const isEs = language === "es";

  const targetDate = FECHA.getTime();

  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  // La barra de secciones aparece al dejar atrás la portada.
  const [showSectionNav, setShowSectionNav] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowSectionNav(window.scrollY > window.innerHeight * 0.55);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [audioCtx, setAudioCtx] = useState<AudioContext | null>(null);
  const [activePhoto, setActivePhoto] = useState<string | null>(null);
  const [copiedAddress, setCopiedAddress] = useState(false);

  const [rsvpData, setRsvpData] = useState<RsvpFormData>({
    fullName: "",
    attendance: "Confirmado",
    guestCount: 2,
    menuPreference: isEs ? "Cena de gala" : "Gala dinner",
    dietaryNotes: "",
    songRequest: "",
  });
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);

  useEffect(() => {
    const updateTimer = () => {
      const difference = targetDate - Date.now();
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((difference % (1000 * 60)) / 1000),
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  // Cierra la foto ampliada con Escape.
  useEffect(() => {
    if (!activePhoto) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setActivePhoto(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [activePhoto]);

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
      osc.frequency.setValueAtTime(196, ctx.currentTime);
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
    const url = createRsvpWhatsAppUrl("50 Años Roberto Almánzar", rsvpData);
    setRsvpSubmitted(true);
    window.open(url, "_blank");
  };

  const copyAddress = () => {
    navigator.clipboard?.writeText(VENUE_ADDRESS);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2500);
  };

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  // Apple Calendar / Outlook: un archivo .ics con el evento.
  const addToCalendar = () => {
    const ics = construirIcs(EVENTO_CALENDARIO);
    const blob = new Blob([ics], { type: "text/calendar" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "roberto-50.ics";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const timeline = [
    { year: String(partesFecha(FECHA, "es").anio - 50), es: "Nace en Santiago, el mayor de cuatro hermanos.", en: "Born in Santiago, eldest of four siblings." },
    { year: "1998", es: "Se gradúa de Ingeniería Industrial y funda su primer taller.", en: "Graduates in Industrial Engineering and opens his first workshop." },
    { year: "2004", es: "Se casa con Isabel, cómplice de todos los proyectos que vinieron.", en: "Marries Isabel, partner in every project that followed." },
    { year: "2011", es: "Nacen los mellizos. La casa nunca volvió a estar en silencio.", en: "The twins are born. The house was never quiet again." },
    { year: "2019", es: "Cruza el Atlántico a vela: un sueño de treinta años cumplido.", en: "Sails across the Atlantic: a thirty-year dream fulfilled." },
    { year: String(partesFecha(FECHA, "es").anio), es: "Medio siglo. Y la mejor parte apenas empieza.", en: "Half a century. And the best part is just beginning." },
  ];

  const honorCourt = [
    { initials: "IR", name: "Isabel Reyes", es: "Esposa y compañera de ruta", en: "Wife and partner in every project" },
    { initials: "VA", name: "Valentina y Mateo Almánzar", es: "Hijos · los mellizos", en: "Children · the twins" },
    { initials: "AS", name: "Ing. Alejandro Sterling", es: "Amigo de toda la vida y padrino de boda", en: "Lifelong friend and best man" },
    { initials: "CB", name: "Carmen Almánzar de Bermúdez", es: "Hermana menor y anfitriona del brindis", en: "Younger sister and toast host" },
  ];

  const notices = [
    { icon: Car, es: "Parqueo", en: "Parking", d_es: "Valet parking gratuito en la entrada de la marina desde las 7:30 PM.", d_en: "Free valet parking at the marina entrance from 7:30 PM." },
    { icon: BedDouble, es: "Hospedaje", en: "Lodging", d_es: "Tarifa preferencial en el hotel de la marina: pide el código ALMANZAR50 al reservar.", d_en: "Preferential rate at the marina hotel: use the code ALMANZAR50 when booking." },
    { icon: Baby, es: "Solo adultos", en: "Adults only", d_es: "La velada es para mayores de 18 años. Gracias por entender.", d_en: "The evening is for guests aged 18 and over. Thank you for understanding." },
    { icon: Footprints, es: "Calzado", en: "Footwear", d_es: "El muelle es de madera: mejor tacón ancho o zapato plano.", d_en: "The dock is wooden: choose block heels or flats." },
  ];

  const palette = [
    { name: isEs ? "Azul marino" : "Navy", hex: "#0B132B" },
    { name: isEs ? "Oro viejo" : "Antique gold", hex: GOLD },
    { name: isEs ? "Arena" : "Sand", hex: SAND },
    { name: isEs ? "Blanco hueso" : "Off white", hex: "#F7F4EF" },
  ];

  const lx = (es: string, en: string) => (isEs ? es : en);
  const limiteRsvp = sumarDias(FECHA, -15);

  const inputClass =
    "w-full px-4 py-3 rounded-xl text-sm text-white placeholder-white/35 focus:outline-none focus-visible:ring-2 transition-colors min-h-[48px]";
  const inputStyle = { background: NAVY_DEEP, border: `1px solid ${GOLD}33` };

  return (
    <div className="min-h-screen font-sans selection:bg-[#D4AF37]/30 relative" style={{ background: NAVY, color: SAND }}>
      {/* Control de audio persistente */}
      <div className="fixed bottom-6 right-5 z-40" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        <DemoMusicToggle
          isPlaying={isPlayingMusic}
          onToggle={toggleMusic}
          isEs={isEs}
          labelOn={lx("Sonando", "Playing")}
          labelOff={lx("Reproducir música", "Play music")}
          className={`p-3.5 rounded-full shadow-2xl flex items-center gap-2 text-xs font-semibold tracking-wider uppercase transition-all duration-300 border ${
            isPlayingMusic ? "text-[#0B132B]" : "text-white/90 hover:bg-white/10"
          }`}
        />
      </div>

      {/* Barra de demostración */}
      <div
        className="text-white py-2 px-4 flex items-center justify-between text-xs font-medium sticky top-0 z-50 shadow-md"
        style={{ background: NAVY_SOFT }}
      >
        <button onClick={onBackToHome} className="flex items-center gap-1.5 text-white/70 hover:text-[#D4AF37] transition-colors">
          <ArrowLeft className="w-4 h-4" /> {t("boda.back")}
        </button>

        <div className="flex items-center gap-1 bg-white/10 border rounded-full p-1 text-[10px] font-semibold" style={{ borderColor: `${GOLD}66` }}>
          <Globe className="w-3.5 h-3.5 ml-1 mr-0.5" style={{ color: GOLD }} aria-hidden="true" />
          <button
            onClick={() => setLanguage("es")}
            aria-pressed={isEs}
            className={`px-2 py-0.5 rounded-full transition-all ${isEs ? "text-black font-bold" : "text-white/70 hover:text-white"}`}
            style={isEs ? { background: GOLD } : undefined}
          >
            ES
          </button>
          <span className="text-white/30 text-[9px]" aria-hidden="true">|</span>
          <button
            onClick={() => setLanguage("en")}
            aria-pressed={!isEs}
            className={`px-2 py-0.5 rounded-full transition-all ${!isEs ? "text-black font-bold" : "text-white/70 hover:text-white"}`}
            style={!isEs ? { background: GOLD } : undefined}
          >
            EN
          </button>
        </div>

        <a
          href={createDemoWatermarkWhatsAppUrl("50 Años Roberto")}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden sm:flex text-black font-semibold px-4 py-1.5 text-[10px] uppercase tracking-widest items-center gap-1.5 transition-colors rounded-full"
          style={{ background: GOLD }}
        >
          {t("boda.watermark")}
        </a>
      </div>

      {/* Navegación interna: aparece al dejar atrás la portada */}
      <nav
        className={`backdrop-blur-md border-b fixed top-10 inset-x-0 z-40 py-2.5 overflow-x-auto no-scrollbar transition-all duration-300 ${
          showSectionNav ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-3 pointer-events-none"
        }`}
        style={{ background: `${NAVY}F2`, borderColor: `${GOLD}4D` }}
        aria-label={lx("Secciones de la invitación", "Invitation sections")}
      >
        <div className="w-max mx-auto px-4 flex items-center gap-4 text-[11px] uppercase tracking-wider font-semibold whitespace-nowrap">
          {[
            { id: "evento", es: "Celebración", en: "Celebration" },
            { id: "cuenta", es: "Cuenta regresiva", en: "Countdown" },
            { id: "homenaje", es: "Medio Siglo", en: "Half a Century" },
            { id: "lugar", es: "Ubicación", en: "Venue" },
            { id: "vestimenta", es: "Vestimenta", en: "Dress code" },
            { id: "honor", es: "Corte de Honor", en: "Honor Court" },
            { id: "galeria", es: "Galería", en: "Gallery" },
            { id: "avisos", es: "Avisos", en: "Notices" },
          ].map((item) => (
            <button key={item.id} onClick={() => scrollToSection(item.id)} className="hover:text-[#D4AF37] transition-colors">
              {lx(item.es, item.en)}
            </button>
          ))}
          <button
            onClick={() => scrollToSection("rsvp")}
            className="text-black px-3.5 py-1 rounded-full text-[10px] font-bold shadow-sm"
            style={{ background: GOLD }}
          >
            RSVP
          </button>
        </div>
      </nav>

      {/* ---------------------------------------------------------------- HERO */}
      <header id="evento" data-seccion="portada" className="relative min-h-[92vh] flex items-center justify-center text-center px-5 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={HERO_IMAGE}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-center scale-105"
            style={{ opacity: 0.28 }}
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, ${NAVY_DEEP}D9, ${NAVY}B3 45%, ${NAVY})` }} />
          {/* Brillo dorado que da profundidad a la escena */}
          <div
            className="absolute -top-32 left-1/2 -translate-x-1/2 w-[680px] h-[420px] rounded-full blur-3xl pointer-events-none"
            style={{ background: `${GOLD}1F` }}
          />
        </div>

        <div className="relative z-10 max-w-3xl py-20">
          <Reveal from="none">
            {/* Monograma */}
            <div
              className="w-20 h-20 mx-auto mb-8 rounded-full border flex items-center justify-center"
              style={{ borderColor: `${GOLD}80` }}
            >
              <span className="font-serif text-2xl tracking-[0.1em]" style={{ color: GOLD }}>
                RA
              </span>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.3em] uppercase mb-7 border"
              style={{ color: GOLD, borderColor: `${GOLD}66`, background: `${GOLD}14` }}
            >
              <Award className="w-3.5 h-3.5" aria-hidden="true" />
              {lx("50 Años de Elegancia", "50 Years of Elegance")}
            </div>
          </Reveal>

          <Reveal delay={180}>
            <h1 className="font-serif text-5xl sm:text-7xl lg:text-8xl font-light text-white mb-5 leading-[1.05]">
              Roberto
              <span className="block italic" style={{ color: GOLD }}>
                Almánzar
              </span>
            </h1>
          </Reveal>

          <Reveal delay={260}>
            <Divider />
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.35em] font-semibold my-6" style={{ color: SAND }}>
              {fechaEvento(language, true)}
              <span className="block mt-2 text-white/50 tracking-[0.2em]">8:00 PM · Marina Casa de Campo</span>
            </p>
          </Reveal>

          <Reveal delay={340}>
            <p className="font-serif text-lg sm:text-2xl text-white/85 font-light italic max-w-xl mx-auto mb-10 leading-relaxed">
              {lx(
                "«Medio siglo celebrando la vida, la familia y la verdadera amistad.»",
                "«Half a century celebrating life, family and true friendship.»"
              )}
            </p>
          </Reveal>

          <Reveal delay={420}>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => scrollToSection("rsvp")}
                className="px-8 py-4 text-black font-bold text-[11px] uppercase tracking-[0.2em] rounded-xl shadow-lg transition-transform active:scale-95 min-h-[48px] inline-flex items-center justify-center gap-2"
                style={{ background: GOLD }}
              >
                {lx("Confirmar asistencia", "Confirm attendance")}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </Reveal>
        </div>
      </header>


      {/* ---------------------------------------------- CUENTA REGRESIVA */}
      <section id="cuenta" data-seccion="cuenta_regresiva" className="py-20 px-5">
        <div className="max-w-2xl mx-auto text-center">
          <Reveal>
            <SectionTitle eyebrow={lx("Guarda la fecha", "Save the date")} title={lx("Falta muy poco", "Not long now")} />
          </Reveal>

          <Reveal delay={100}>
            <div className="grid grid-cols-4 gap-2 sm:gap-3 max-w-md mx-auto mb-10">
              {[
                { v: timeLeft.days, l: t("boda.days") },
                { v: timeLeft.hours, l: t("boda.hours") },
                { v: timeLeft.minutes, l: t("boda.minutes") },
                { v: timeLeft.seconds, l: t("boda.seconds") },
              ].map((unit) => (
                <div
                  key={unit.l}
                  className="py-4 rounded-2xl border backdrop-blur-sm"
                  style={{ background: `${NAVY_SOFT}CC`, borderColor: `${GOLD}33` }}
                >
                  <span className="font-serif text-3xl sm:text-4xl block" style={{ color: GOLD }}>
                    {String(unit.v).padStart(2, "0")}
                  </span>
                  <span className="text-[9px] uppercase tracking-[0.2em] text-white/60">{unit.l}</span>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={180}>
            <p className="text-[10px] uppercase tracking-[0.3em] font-semibold text-white/50 mb-4">
              {lx("Guardar la fecha", "Save the date")}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href={GOOGLE_CALENDAR_URL}
                target="_blank"
                rel="noreferrer"
                className="px-7 py-3.5 text-black font-bold text-[11px] uppercase tracking-[0.18em] rounded-xl min-h-[48px] inline-flex items-center justify-center gap-2"
                style={{ background: GOLD }}
              >
                <CalendarPlus className="w-4 h-4" aria-hidden="true" />
                Google Calendar
              </a>
              <button
                type="button"
                onClick={addToCalendar}
                className="px-7 py-3.5 border font-semibold text-[11px] uppercase tracking-[0.18em] rounded-xl transition-colors min-h-[48px] inline-flex items-center justify-center gap-2 hover:bg-white/5"
                style={{ borderColor: `${GOLD}80`, color: GOLD }}
              >
                <Calendar className="w-4 h-4" aria-hidden="true" />
                Apple / Outlook (.ics)
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ----------------------------------------------------------- HOMENAJE */}
      <section id="homenaje" data-seccion="historia" className="py-24 px-5" style={{ background: NAVY_DEEP }}>
        <div className="max-w-3xl mx-auto">
          <Reveal>
            <SectionTitle eyebrow={lx("Homenaje", "Tribute")} title={lx("Medio siglo en seis momentos", "Half a century in six moments")} />
          </Reveal>

          <div className="relative">
            {/* Línea vertical de la cronología */}
            <span
              className="absolute left-[15px] sm:left-1/2 top-2 bottom-2 w-px sm:-translate-x-1/2"
              style={{ background: `linear-gradient(to bottom, transparent, ${GOLD}66, transparent)` }}
              aria-hidden="true"
            />
            <ol className="space-y-10">
              {timeline.map((item, idx) => (
                <li key={item.year}>
                  <Reveal delay={idx * 80} from={idx % 2 === 0 ? "left" : "right"}>
                    <div className={`relative pl-12 sm:pl-0 sm:w-1/2 ${idx % 2 === 0 ? "sm:pr-12 sm:text-right" : "sm:ml-auto sm:pl-12"}`}>
                      <span
                        className={`absolute left-2 sm:left-auto top-2 w-3 h-3 rotate-45 border-2 ${
                          idx % 2 === 0 ? "sm:-right-1.5" : "sm:-left-1.5"
                        }`}
                        style={{ borderColor: GOLD, background: NAVY_DEEP }}
                        aria-hidden="true"
                      />
                      <span className="font-serif text-2xl block mb-1" style={{ color: GOLD }}>
                        {item.year}
                      </span>
                      <p className="text-sm text-white/75 leading-relaxed">{lx(item.es, item.en)}</p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------- LUGAR */}
      <section id="lugar" data-seccion="detalles" className="py-24 px-5" style={{ background: NAVY_DEEP }}>
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <SectionTitle eyebrow={lx("Dónde y cuándo", "Where and when")} title={lx("Marina Casa de Campo", "Marina Casa de Campo")} />
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Reveal from="left">
              <div className="rounded-3xl overflow-hidden border h-full min-h-[320px]" style={{ borderColor: `${GOLD}33` }}>
                <iframe
                  title={lx("Mapa de Marina Casa de Campo", "Map of Marina Casa de Campo")}
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3776.0!2d-68.9!3d18.41!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sMarina%20Casa%20de%20Campo!5e0!3m2!1ses!2sdo!4v1700000000000"
                  className="w-full h-full min-h-[320px] border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </Reveal>

            <Reveal from="right" delay={100}>
              <div className="p-7 rounded-3xl border h-full flex flex-col justify-center" style={{ background: NAVY_SOFT, borderColor: `${GOLD}33` }}>
                <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] font-semibold mb-3" style={{ color: GOLD }}>
                  <MapPin className="w-4 h-4" aria-hidden="true" /> {lx("Lugar", "Venue")}
                </div>
                <h3 className="font-serif text-2xl text-white mb-1.5">Plaza Portofino</h3>
                <p className="text-sm text-white/60 mb-5">
                  {lx("Lounge privado frente al muelle · La Romana", "Private dockside lounge · La Romana")}
                </p>

                <ul className="space-y-2.5 mb-6 text-sm text-white/80">
                  <li className="flex items-center gap-3">
                    <Calendar className="w-4 h-4 shrink-0" style={{ color: GOLD }} aria-hidden="true" />
                    {fechaEvento(language, false)}
                  </li>
                  <li className="flex items-center gap-3">
                    <Clock className="w-4 h-4 shrink-0" style={{ color: GOLD }} aria-hidden="true" />
                    {lx("8:00 PM · recepción en el muelle", "8:00 PM · dockside reception")}
                  </li>
                </ul>

                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=Marina+Casa+de+Campo+La+Romana"
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 px-5 py-3.5 text-black text-[11px] font-bold uppercase tracking-wider rounded-xl inline-flex items-center justify-center gap-2 min-h-[48px]"
                    style={{ background: GOLD }}
                  >
                    <Navigation className="w-4 h-4" aria-hidden="true" /> Google Maps
                  </a>
                  <a
                    href="https://waze.com/ul?q=Marina%20Casa%20de%20Campo"
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 px-5 py-3.5 border text-[11px] font-bold uppercase tracking-wider rounded-xl inline-flex items-center justify-center gap-2 min-h-[48px] hover:bg-white/5 transition-colors"
                    style={{ borderColor: `${GOLD}80`, color: GOLD }}
                  >
                    <Navigation className="w-4 h-4" aria-hidden="true" /> Waze
                  </a>
                </div>
                <button
                  type="button"
                  onClick={copyAddress}
                  className="mt-3 w-full px-5 py-3.5 border text-[11px] font-semibold uppercase tracking-wider rounded-xl inline-flex items-center justify-center gap-2 min-h-[48px] hover:bg-white/5 transition-colors"
                  style={{ borderColor: `${GOLD}40`, color: copiedAddress ? GOLD_LIGHT : SAND }}
                >
                  {copiedAddress ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
                  {copiedAddress ? lx("¡Copiada!", "Copied!") : lx("Copiar dirección", "Copy address")}
                </button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------ DRESS CODE */}
      <section id="vestimenta" data-seccion="dress_code" className="py-24 px-5">
        <div className="max-w-2xl mx-auto">
          <Reveal>
            <SectionTitle eyebrow={lx("Cómo vestir", "What to wear")} title={lx("Código de vestimenta", "Dress code")} />
          </Reveal>

          <Reveal delay={100}>
            <div className="p-7 sm:p-9 rounded-3xl border text-center" style={{ background: NAVY_SOFT, borderColor: `${GOLD}33` }}>
              <Sparkles className="w-7 h-7 mx-auto mb-4" style={{ color: GOLD }} aria-hidden="true" />
              <h3 className="font-serif text-2xl text-white mb-2">{lx("Cocktail elegante", "Elegant cocktail")}</h3>
              <p className="text-sm text-white/60 mb-7 max-w-md mx-auto leading-relaxed">
                {lx(
                  "Traje oscuro o guayabera de lino. Vestido largo o midi.",
                  "Dark suit or linen guayabera. Long or midi dress."
                )}
              </p>
              <div className="flex items-center justify-center gap-4">
                {palette.map((color) => (
                  <div key={color.hex} className="text-center">
                    <span
                      className="block w-11 h-11 rounded-full border mx-auto mb-1.5"
                      style={{ background: color.hex, borderColor: "rgba(255,255,255,0.25)" }}
                      aria-hidden="true"
                    />
                    <span className="text-[9px] text-white/50 uppercase tracking-wider">{color.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ----------------------------------------------------- CORTE DE HONOR */}
      <section id="honor" data-seccion="padrinos" className="py-24 px-5" style={{ background: NAVY_DEEP }}>
        <div className="max-w-4xl mx-auto">
          <Reveal>
            <SectionTitle eyebrow={lx("Con él, esa noche", "With him, that night")} title={lx("Corte de honor", "Honor court")} />
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {honorCourt.map((person, idx) => (
              <Reveal key={person.name} delay={idx * 70}>
                <div className="flex items-center gap-5 p-5 sm:p-6 rounded-2xl border h-full" style={{ background: NAVY_SOFT, borderColor: `${GOLD}26` }}>
                  <span
                    className="w-14 h-14 shrink-0 rounded-full border flex items-center justify-center font-serif text-lg tracking-wider"
                    style={{ borderColor: `${GOLD}66`, background: `${GOLD}0F`, color: GOLD }}
                    aria-hidden="true"
                  >
                    {person.initials}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-serif text-lg text-white leading-snug">{person.name}</h3>
                    <p className="text-[10px] uppercase tracking-[0.2em] font-semibold mt-1" style={{ color: GOLD }}>
                      {lx(person.es, person.en)}
                    </p>
                  </div>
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
            <SectionTitle eyebrow={lx("Recuerdos", "Memories")} title={lx("Cincuenta años en imágenes", "Fifty years in pictures")} />
          </Reveal>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
            {GALLERY.map((img, idx) => (
              <Reveal key={img} delay={idx * 60}>
                <button
                  type="button"
                  onClick={() => setActivePhoto(img)}
                  aria-label={lx(`Ampliar fotografía ${idx + 1}`, `Enlarge photo ${idx + 1}`)}
                  className="group relative block w-full h-44 sm:h-60 rounded-2xl overflow-hidden border focus-visible:outline-none focus-visible:ring-2"
                  style={{ borderColor: `${GOLD}33` }}
                >
                  <img
                    src={img}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <span className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-white border border-white/50 rounded-full px-4 py-1.5">
                      {lx("Ampliar", "Enlarge")}
                    </span>
                  </span>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------- AVISOS */}
      <section id="avisos" data-seccion="notas" className="py-24 px-5" style={{ background: NAVY_DEEP }}>
        <div className="max-w-3xl mx-auto">
          <Reveal>
            <SectionTitle eyebrow={lx("Para tu comodidad", "For your comfort")} title={lx("Avisos para los invitados", "Notices for guests")} />
          </Reveal>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {notices.map((item, idx) => (
              <li key={item.es}>
                <Reveal delay={idx * 70}>
                  <div className="flex items-start gap-4 p-5 rounded-2xl border h-full" style={{ background: NAVY_SOFT, borderColor: `${GOLD}26` }}>
                    <div
                      className="w-11 h-11 shrink-0 rounded-full border flex items-center justify-center"
                      style={{ borderColor: `${GOLD}66`, background: `${GOLD}0F` }}
                    >
                      <item.icon className="w-5 h-5" style={{ color: GOLD }} aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-serif text-lg text-white mb-1">{lx(item.es, item.en)}</h3>
                      <p className="text-xs text-white/60 leading-relaxed">{lx(item.d_es, item.d_en)}</p>
                    </div>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* --------------------------------------------------------------- RSVP */}
      <section id="rsvp" data-seccion="rsvp" className="py-24 px-5">
        <div className="max-w-xl mx-auto">
          <Reveal>
            <SectionTitle eyebrow={lx("Te esperamos", "We're expecting you")} title={lx("Confirma tu asistencia", "Confirm your attendance")} />
          </Reveal>

          <Reveal delay={100}>
            <div className="p-7 sm:p-9 rounded-3xl border-2 shadow-2xl" style={{ background: NAVY_SOFT, borderColor: GOLD }}>
              <p className="text-xs text-white/60 text-center mb-7">
                {lx(`Agradecemos confirmar antes del ${diaYMes(limiteRsvp, "es")}`, `Please confirm before ${diaYMes(limiteRsvp, "en")}`)}
              </p>

              <form onSubmit={handleRsvpSubmit} className="space-y-5">
                <div>
                  <label htmlFor="rsvp-name" className="block text-[10px] uppercase tracking-[0.2em] font-semibold text-white/70 mb-2">
                    {lx("Nombre completo *", "Full name *")}
                  </label>
                  <input
                    id="rsvp-name"
                    type="text"
                    required
                    value={rsvpData.fullName}
                    onChange={(e) => setRsvpData({ ...rsvpData, fullName: e.target.value })}
                    placeholder={lx("Ej. Roberto & Isabel", "E.g. Roberto & Isabel")}
                    className={inputClass}
                    style={inputStyle}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="rsvp-attendance" className="block text-[10px] uppercase tracking-[0.2em] font-semibold text-white/70 mb-2">
                      {lx("Asistencia", "Attendance")}
                    </label>
                    <select
                      id="rsvp-attendance"
                      value={rsvpData.attendance}
                      onChange={(e) => setRsvpData({ ...rsvpData, attendance: parseAttendance(e.target.value) })}
                      className={inputClass}
                      style={inputStyle}
                    >
                      <option value="Confirmado">{lx("¡Ahí estaré para brindar!", "I'll be there to toast!")}</option>
                      <option value="Declina">{lx("No podré asistir", "I can't make it")}</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="rsvp-guests" className="block text-[10px] uppercase tracking-[0.2em] font-semibold text-white/70 mb-2">
                      {lx("Nº de personas", "Number of guests")}
                    </label>
                    <select
                      id="rsvp-guests"
                      value={rsvpData.guestCount}
                      onChange={(e) => setRsvpData({ ...rsvpData, guestCount: Number(e.target.value) })}
                      className={inputClass}
                      style={inputStyle}
                    >
                      {[1, 2, 3, 4].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="rsvp-menu" className="block text-[10px] uppercase tracking-[0.2em] font-semibold text-white/70 mb-2">
                    {lx("Preferencia de menú", "Menu preference")}
                  </label>
                  <select
                    id="rsvp-menu"
                    value={rsvpData.menuPreference}
                    onChange={(e) => setRsvpData({ ...rsvpData, menuPreference: e.target.value })}
                    className={inputClass}
                    style={inputStyle}
                  >
                    <option>{lx("Cena de gala", "Gala dinner")}</option>
                    <option>{lx("Opción vegetariana", "Vegetarian option")}</option>
                    <option>{lx("Opción sin gluten", "Gluten-free option")}</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="rsvp-notes" className="block text-[10px] uppercase tracking-[0.2em] font-semibold text-white/70 mb-2">
                    {lx("Alergias o notas (opcional)", "Allergies or notes (optional)")}
                  </label>
                  <input
                    id="rsvp-notes"
                    type="text"
                    value={rsvpData.dietaryNotes}
                    onChange={(e) => setRsvpData({ ...rsvpData, dietaryNotes: e.target.value })}
                    placeholder={lx("Ej. Alérgico a los mariscos", "E.g. Allergic to shellfish")}
                    className={inputClass}
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label htmlFor="rsvp-song" className="block text-[10px] uppercase tracking-[0.2em] font-semibold text-white/70 mb-2">
                    {lx("Pide una canción (opcional)", "Request a song (optional)")}
                  </label>
                  <input
                    id="rsvp-song"
                    type="text"
                    value={rsvpData.songRequest}
                    onChange={(e) => setRsvpData({ ...rsvpData, songRequest: e.target.value })}
                    placeholder={lx("Ej. Juan Luis Guerra — Bachata Rosa", "E.g. Juan Luis Guerra — Bachata Rosa")}
                    className={inputClass}
                    style={inputStyle}
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-4 text-black font-bold text-[11px] uppercase tracking-[0.2em] rounded-xl shadow-lg inline-flex items-center justify-center gap-2 min-h-[52px] transition-transform active:scale-95"
                  style={{ background: GOLD }}
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  {lx("Enviar confirmación por WhatsApp", "Send confirmation via WhatsApp")}
                </button>
              </form>

              {rsvpSubmitted && <DemoRsvpNotice isEs={isEs} tone="dark" />}
            </div>
          </Reveal>

        </div>
      </section>

      {/* ----------------------------------------------------- MENSAJE FINAL */}
      <section id="despedida" data-seccion="mensaje_final" className="pt-8 pb-32 px-5 text-center" style={{ background: NAVY_DEEP }}>
        <div className="max-w-xl mx-auto py-16">
          <Reveal>
            <div
              className="w-16 h-16 mx-auto mb-6 rounded-full border flex items-center justify-center"
              style={{ borderColor: `${GOLD}80` }}
            >
              <span className="font-serif text-xl tracking-[0.1em]" style={{ color: GOLD }}>
                RA
              </span>
            </div>
            <p className="font-serif text-2xl sm:text-3xl text-white/90 font-light italic leading-relaxed mb-5">
              {lx(
                "Gracias por ser parte de estos cincuenta años. Brindemos por los que vienen.",
                "Thank you for being part of these fifty years. Let's toast to the ones ahead."
              )}
            </p>
            <Divider />
            <p className="text-xs text-white/50 mt-5 leading-relaxed">
              {lx("Con cariño, la familia Almánzar Reyes", "With love, the Almánzar Reyes family")}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Foto ampliada */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm flex items-center justify-center p-5"
          onClick={() => setActivePhoto(null)}
          role="dialog"
          aria-modal="true"
          aria-label={lx("Fotografía ampliada", "Enlarged photo")}
        >
          <button
            onClick={() => setActivePhoto(null)}
            aria-label={lx("Cerrar", "Close")}
            className="absolute top-5 right-5 w-11 h-11 rounded-full border border-white/30 text-white flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
          <img
            src={activePhoto}
            alt=""
            className="max-w-full max-h-[85vh] rounded-2xl object-contain shadow-2xl"
            referrerPolicy="no-referrer"
          />
        </div>
      )}
    </div>
  );
}
