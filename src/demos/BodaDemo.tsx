import { useDemoFonts } from "../hooks/useDemoFonts";
import { parseAttendance } from "../utils/rsvp";
import { useState, useEffect, FormEvent } from "react";
import { createDemoWatermarkWhatsAppUrl, createRsvpWhatsAppUrl } from "../utils/whatsapp";
import { RsvpFormData } from "../types";
import { MapPin, Calendar, Clock, Heart, Gift, CheckCircle2, Volume2, VolumeX, Copy, Check, Send, ExternalLink, ArrowLeft, Camera, X, Sparkles, Navigation, Church, Wine, Utensils, Globe, Music2, Car, Baby, BedDouble, Download } from "lucide-react";
import coupleImg from "../assets/images/wedding_couple_demo.webp";
import { useLanguage } from "../context/LanguageContext";
import { useSectionReveal } from "../hooks/useSectionReveal";
import { Rama, EsquinaBotanica, Brote, SeparadorBotanico } from "../components/demo/Botanica";
import SobreApertura from "../components/demo/SobreApertura";
import { fechaDeMuestra, partesFecha, fechaCompleta, fechaLarga, sumarDias, enlaceGoogleCalendar, construirIcs } from "../utils/fechaMuestra";

interface BodaDemoProps {
  onBackToHome: () => void;
}

/* -------------------------------------------------------------------------
 * SISTEMA VISUAL DE ESTA INVITACIÓN
 * =========================================================================
 * Papelería fina de boda: marfil, crema, verde muy oscuro y un dorado
 * apagado que funciona como acento, nunca como relleno. La serif editorial
 * (Cormorant) lleva los titulares; la sans (Montserrat) la información
 * funcional; la caligráfica se reserva para el "&" y pequeños gestos.
 *
 * ESTRUCTURA: las mismas secciones, en el mismo orden, que una invitación
 * real hecha en Invifty Studio (src/data/estructuraInvitacion.ts). Cada una
 * lleva `data-seccion` con su id.
 * ---------------------------------------------------------------------- */
const VERDE = "#101713";
const VERDE_2 = "#1B2620";
const MARFIL = "#FAF8F4";
const CREMA = "#F4EDE1";
const CREMA_2 = "#F8F3EA";
const ORO = "#B3924F";
const ORO_CLARO = "#CBB077";
const LINEA = "#E5DAC8";
const TINTA = "#2E2A24";
const TINTA_SUAVE = "#6F675A";

/** Botón principal: verde profundo con texto marfil. */
const BTN_VERDE =
  "inline-flex items-center justify-center gap-2 bg-[#101713] text-[#F5EFE3] font-sans-clean text-[11px] font-semibold uppercase tracking-[0.18em] py-3.5 px-6 rounded-lg min-h-[48px] transition-all duration-300 hover:bg-[#243128] active:scale-[0.99] touch-manipulation";

/** Botón secundario: línea dorada sobre fondo claro. */
const BTN_LINEA =
  "inline-flex items-center justify-center gap-2 bg-transparent text-[#101713] font-sans-clean text-[11px] font-semibold uppercase tracking-[0.18em] py-3.5 px-6 rounded-lg min-h-[48px] border border-[#B3924F]/50 transition-all duration-300 hover:border-[#B3924F] hover:bg-[#B3924F]/10 active:scale-[0.99] touch-manipulation";

/** Encabezado editorial de sección: antetítulo, título serif y separador. */
function Encabezado({
  eyebrow,
  titulo,
  variante = "diamante",
  claro = false,
}: {
  eyebrow: string;
  titulo: string;
  variante?: "rama" | "diamante" | "estrella";
  claro?: boolean;
}) {
  return (
    <div className="text-center mb-14">
      <span
        className="text-[10px] uppercase font-sans-clean tracking-[0.4em] font-semibold block mb-4"
        style={{ color: claro ? ORO_CLARO : ORO }}
      >
        {eyebrow}
      </span>
      <h2
        className="font-cormorant text-4xl sm:text-5xl font-medium leading-tight mb-5"
        style={{ color: claro ? MARFIL : VERDE }}
      >
        {titulo}
      </h2>
      <SeparadorBotanico variante={variante} className={claro ? "text-[#CBB077]" : "text-[#B3924F]"} />
    </div>
  );
}

/** Fecha de la boda: el primer sábado a 120 días o más, 4:30 PM hora de Santo Domingo. */
const FECHA = fechaDeMuestra({ minDias: 120, diaSemana: 6, hora: "16:30" });
/** Fecha límite para confirmar asistencia: 6 semanas antes. */
const LIMITE_RSVP = sumarDias(FECHA, -42);
/** Años de la línea del tiempo, relativos a la boda. */
const ANIO_BODA = partesFecha(FECHA, "es").anio;
const EMAIL_ZELLE = `camilaylucas${ANIO_BODA}@gmail.com`;

export default function BodaDemo({ onBackToHome }: BodaDemoProps) {
  const { language, setLanguage } = useLanguage();
  const isEs = language === "es";
  const lx = (es: string, en: string) => (isEs ? es : en);
  useSectionReveal();
  useDemoFonts();

  // Fecha objetivo de la cuenta regresiva (calculada a partir de hoy)
  const targetDate = FECHA.getTime();
  const lang = isEs ? "es" : "en";
  const pf = partesFecha(FECHA, lang);

  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  // La invitación llega dentro de un sobre lacrado: hasta que el invitado lo
  // abre con un toque, no se muestra el contenido.
  const [sobreAbierto, setSobreAbierto] = useState(false);
  // La barra de secciones solo aparece al dejar atrás la portada: sobre el
  // hero no aporta nada y le quitaba elegancia a la primera impresión.
  const [showSectionNav, setShowSectionNav] = useState(false);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [audioCtx, setAudioCtx] = useState<AudioContext | null>(null);
  const [copiado, setCopiado] = useState<string | null>(null);
  const [activePhoto, setActivePhoto] = useState<string | null>(null);

  // RSVP Form State
  const [rsvpData, setRsvpData] = useState<RsvpFormData>({
    fullName: "",
    attendance: "Confirmado",
    guestCount: 2,
    menuPreference: "Corte de Res Angus a las Tres Pimientas",
    dietaryNotes: "",
  });
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);

  // Mostrar la barra de secciones al pasar la portada
  useEffect(() => {
    const onScroll = () => setShowSectionNav(window.scrollY > window.innerHeight * 0.55);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Countdown timer effect
  useEffect(() => {
    const updateTimer = () => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((difference % (1000 * 60)) / 1000)
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  // Gentle audio synthesizer for demo background music
  const toggleAudio = () => {
    if (!isPlayingMusic) {
      try {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        setAudioCtx(ctx);
        setIsPlayingMusic(true);
      } catch (e) {
        setIsPlayingMusic(true);
      }
    } else {
      if (audioCtx) {
        audioCtx.close();
        setAudioCtx(null);
      }
      setIsPlayingMusic(false);
    }
  };

  const copiar = (text: string, clave: string) => {
    try {
      void navigator.clipboard?.writeText(text);
    } catch {
      /* sin portapapeles: el aviso de copiado igual se muestra */
    }
    setCopiado(clave);
    setTimeout(() => setCopiado(null), 3000);
  };

  const handleRsvpSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!rsvpData.fullName.trim()) return;

    const url = createRsvpWhatsAppUrl("Boda Camila & Lucas", rsvpData);
    window.open(url, "_blank", "noopener,noreferrer");
    setRsvpSubmitted(true);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const eventoCalendario = {
    titulo: "Boda Camila & Lucas — Enlace Matrimonial",
    detalle: "Celebración del enlace matrimonial de Camila & Lucas en Altos de Chavón, La Romana.",
    lugar: "Altos de Chavón, La Romana",
    inicio: FECHA,
    duracionHoras: 7.5,
  };
  const createGoogleCalendarUrl = () => enlaceGoogleCalendar(eventoCalendario);

  /** Descarga un .ics para Apple Calendar / Outlook. */
  const descargarIcs = () => {
    const ics = construirIcs(eventoCalendario, "boda-camila-lucas@invifty.muestra");
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "boda-camila-lucas.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const galleryImages = [
    coupleImg,
    "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&q=80&w=800"
  ];

  /** Alturas alternadas de la galería, para un mosaico editorial y no un catálogo. */
  const alturasGaleria = ["h-72 sm:h-96", "h-56 sm:h-72", "h-72 sm:h-80", "h-56 sm:h-80", "h-72 sm:h-72", "h-56 sm:h-96"];

  const cuenta = [
    { v: timeLeft.days, l: lx("Días", "Days") },
    { v: timeLeft.hours, l: lx("Horas", "Hours") },
    { v: timeLeft.minutes, l: lx("Min", "Min") },
    { v: timeLeft.seconds, l: lx("Seg", "Sec") },
  ];

  const lugares = [
    {
      clave: "ceremonia",
      icono: <Church className="w-6 h-6" style={{ color: ORO }} />,
      etiqueta: lx("1. SAGRADO MATRIMONIO", "1. HOLY MATRIMONY"),
      titulo: lx("Ceremonia Religiosa", "Religious Ceremony"),
      hora: lx("04:30 PM (Puntualidad solicitada)", "4:30 PM (Punctuality kindly requested)"),
      nombre: "Iglesia San Estanislao de Kotska",
      direccion: lx("Altos de Chavón, La Romana", "Altos de Chavón, La Romana"),
      descripcion: lx(
        "Nos uniremos ante el altar en la emblemática iglesia construida en piedra en el corazón de Altos de Chavón.",
        "We will unite before the altar in the iconic stone church at the heart of Altos de Chavón."
      ),
      extra: lx("Música sacra interpretada por cuarteto de cuerdas en vivo.", "Sacred music performed live by a string quartet."),
      extraIcono: <Music2 className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: ORO }} />,
      maps: "https://maps.google.com/?q=Iglesia+San+Estanislao+Altos+de+Chavon",
      waze: "https://waze.com/ul?q=Iglesia%20San%20Estanislao%20Altos%20de%20Chavon",
    },
    {
      clave: "recepcion",
      icono: <Wine className="w-6 h-6" style={{ color: ORO }} />,
      etiqueta: lx("2. CELEBRACIÓN & FIESTA", "2. CELEBRATION & PARTY"),
      titulo: lx("Gran Recepción & Gala", "Grand Reception & Gala"),
      hora: lx("06:00 PM (Inmediatamente después)", "6:00 PM (Right after the ceremony)"),
      nombre: lx("Salón Principal & Terrazas del Anfiteatro", "Main Hall & Amphitheater Terraces"),
      direccion: lx("Altos de Chavón, La Romana", "Altos de Chavón, La Romana"),
      descripcion: lx(
        "Celebraremos nuestro banquete disfrutando de brisas tropicales y una vista espectacular al Río Chavón.",
        "We will celebrate with a banquet, tropical breezes and a spectacular view of the Chavón River."
      ),
      extra: lx("Banquete gourmet de 3 tiempos, orquesta en vivo y Hora Loca.", "Three-course gourmet banquet, live orchestra and Crazy Hour."),
      extraIcono: <Utensils className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: ORO }} />,
      maps: "https://maps.google.com/?q=Altos+de+Chavon+La+Romana",
      waze: "https://waze.com/ul?q=Altos%20de%20Chavon%20La%20Romana",
    },
  ];

  const itinerario = [
    { time: "04:30 PM", title: lx("Ceremonia Religiosa", "Religious Ceremony"), detail: lx("Iglesia San Estanislao, Altos de Chavón", "San Estanislao Church, Altos de Chavón") },
    { time: "05:45 PM", title: lx("Cóctel de Bienvenida & Fotografía", "Welcome Cocktail & Photography"), detail: lx("Terraza del Anfiteatro con vista al Río Chavón", "Amphitheater terrace overlooking the Chavón River") },
    { time: "07:30 PM", title: lx("Entrada Triunfal & Primer Baile", "Grand Entrance & First Dance"), detail: lx("Primer baile de esposos y brindis de honor", "The couple's first dance and a toast of honor") },
    { time: "08:15 PM", title: lx("Cena de Gala 3 Tiempos", "Three-Course Gala Dinner"), detail: lx("Salón Principal Altos de Chavón", "Altos de Chavón Main Hall") },
    { time: "09:30 PM", title: lx("Apertura de Pista & Orquesta", "Dance Floor Opening & Orchestra"), detail: lx("Música en vivo con orquesta bailable", "Live music with a dance orchestra") },
    { time: "11:30 PM", title: lx("Hora Loca & Fiesta", "Crazy Hour & Party"), detail: lx("Sorpresas, cotillón y fiesta hasta la madrugada", "Surprises, party favors and dancing until dawn") },
  ];

  const avisos = [
    {
      icono: <Car className="w-5 h-5" style={{ color: ORO }} />,
      titulo: lx("Parqueo", "Parking"),
      texto: lx(
        "Habrá parqueo con valet parking sin costo en la entrada de Altos de Chavón. Llega con 20 minutos de margen.",
        "Complimentary valet parking at the entrance of Altos de Chavón. Please arrive 20 minutes early."
      ),
    },
    {
      icono: <Baby className="w-5 h-5" style={{ color: ORO }} />,
      titulo: lx("Niños", "Children"),
      texto: lx(
        "Amamos a los más pequeños, pero esta será una celebración para adultos. Gracias por entender.",
        "We love the little ones, but this will be an adults-only celebration. Thank you for understanding."
      ),
    },
    {
      icono: <BedDouble className="w-5 h-5" style={{ color: ORO }} />,
      titulo: lx("Hospedaje", "Lodging"),
      texto: lx(
        "Reservamos un bloque de habitaciones en el Hotel Río Chavón Suites con tarifa preferencial. Menciona «Boda C&L» al reservar: +1 (809) 555-0142.",
        "We reserved a room block at Hotel Río Chavón Suites at a special rate. Mention “Boda C&L” when booking: +1 (809) 555-0142."
      ),
    },
    {
      icono: <Clock className="w-5 h-5" style={{ color: ORO }} />,
      titulo: lx("Puntualidad y clima", "Punctuality & weather"),
      texto: lx(
        "La ceremonia es al aire libre y empieza a las 4:30 PM en punto. Las noches son frescas: lleva un chal o saco ligero.",
        "The ceremony is outdoors and starts sharp at 4:30 PM. Evenings are cool: bring a light shawl or jacket."
      ),
    },
  ];

  return (
    <div className="min-h-screen font-sans-clean selection:bg-[#B3924F]/25 relative pb-20" style={{ background: MARFIL, color: TINTA }}>

      {/* Sobre lacrado: portada de la invitación */}
      {!sobreAbierto && (
        <SobreApertura
          sello={
            <span className="flex items-center leading-none whitespace-nowrap">
              <span className="font-serif-display text-xl tracking-wide">C</span>
              <span className="font-script text-xl mx-0.5 translate-y-[2px]">&</span>
              <span className="font-serif-display text-xl tracking-wide">L</span>
            </span>
          }
          etiqueta={lx("Invitación — Boda Camila & Lucas", "Invitation — Camila & Lucas Wedding")}
          indicacion={lx("Toca el sello para abrir la invitación", "Tap the seal to open the invitation")}
          onAbierto={() => setSobreAbierto(true)}
        />
      )}

      {/* Top Floating Watermark Bar */}
      <div className="py-2.5 px-4 sticky top-0 z-50 shadow-md border-b flex items-center justify-between gap-3 text-xs" style={{ background: VERDE, borderColor: `${ORO}4D`, color: "#F5EFE3" }}>
        <button
          onClick={onBackToHome}
          className="flex items-center gap-1.5 text-[#F5EFE3]/75 hover:text-[#CBB077] font-sans-clean font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> {lx("Volver a Invifty", "Back to Invifty")}
        </button>

        {/* Language selector pill in demo watermark bar */}
        <div className="flex items-center gap-1 bg-white/10 border rounded-full p-1 text-[10px] font-semibold font-sans-clean" style={{ borderColor: `${ORO}66` }}>
          <Globe className="w-3.5 h-3.5 ml-1 mr-0.5" style={{ color: ORO_CLARO }} />
          <button
            onClick={() => setLanguage("es")}
            aria-pressed={isEs}
            className={`px-2 py-0.5 rounded-full transition-all ${
              isEs ? "font-bold" : "text-[#F5EFE3]/70 hover:text-white"
            }`}
            style={isEs ? { background: ORO_CLARO, color: VERDE } : undefined}
          >
            ES
          </button>
          <span className="text-[#F5EFE3]/30 text-[9px]">|</span>
          <button
            onClick={() => setLanguage("en")}
            aria-pressed={!isEs}
            className={`px-2 py-0.5 rounded-full transition-all ${
              !isEs ? "font-bold" : "text-[#F5EFE3]/70 hover:text-white"
            }`}
            style={!isEs ? { background: ORO_CLARO, color: VERDE } : undefined}
          >
            EN
          </button>
        </div>

        <a
          href={createDemoWatermarkWhatsAppUrl("Boda Camila & Lucas")}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden sm:flex font-semibold px-4 py-1.5 text-[10px] uppercase tracking-widest items-center gap-1.5 transition-colors rounded-full"
          style={{ background: ORO_CLARO, color: VERDE }}
        >
          {lx("◆ Muestra de Exhibición — Cotizar este diseño", "◆ Live Showcase Sample — Request Quote")}
        </a>
      </div>

      {/* Barra de secciones: aparece al dejar la portada, oscura y sin ruido */}
      <nav
        aria-label={lx("Secciones de la invitación", "Invitation sections")}
        className={`fixed top-10 inset-x-0 z-40 backdrop-blur-md border-b py-2.5 overflow-x-auto no-scrollbar transition-all duration-300 ${
          showSectionNav ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-3 pointer-events-none"
        }`}
        style={{ background: `${VERDE}F2`, borderColor: `${ORO}40` }}
      >
        <div className="w-max mx-auto px-4 flex items-center gap-1.5 sm:gap-3 text-[11px] font-sans-clean uppercase tracking-wider font-semibold whitespace-nowrap text-[#F5EFE3]/70">
          {[
            { id: "historia", label: lx("Historia", "Our Story") },
            { id: "detalles", label: lx("Lugares", "Venues") },
            { id: "dress_code", label: lx("Vestimenta", "Dress Code") },
            { id: "cronograma", label: lx("Itinerario", "Schedule") },
            { id: "padrinos", label: lx("Corte de Honor", "Honor Court") },
            { id: "galeria", label: lx("Galería", "Gallery") },
            { id: "regalos", label: lx("Regalos", "Gifts") },
            { id: "notas", label: lx("Avisos", "Notices") },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => scrollToSection(item.id)}
              className="hover:text-[#CBB077] transition-colors px-2 py-1.5"
            >
              {item.label}
            </button>
          ))}
          <button
            onClick={() => scrollToSection("rsvp")}
            className="px-3.5 py-1.5 rounded-full text-[10px] font-bold ml-1"
            style={{ background: ORO_CLARO, color: VERDE }}
          >
            {lx("Confirmar", "RSVP")}
          </button>
        </div>
      </nav>

      {/* Music Audio Toggle Floating Widget */}
      <div className="fixed bottom-6 right-5 z-40">
        <button
          onClick={toggleAudio}
          className={`px-4 py-3 rounded-full shadow-xl flex items-center gap-2.5 transition-all duration-300 border backdrop-blur-sm ${
            isPlayingMusic ? "font-bold" : ""
          }`}
          style={
            isPlayingMusic
              ? { background: ORO_CLARO, color: VERDE, borderColor: ORO_CLARO }
              : { background: `${VERDE}F0`, color: ORO_CLARO, borderColor: `${ORO}66` }
          }
          title={isPlayingMusic ? lx("Pausar música de fondo", "Pause background music") : lx("Activar música de fondo", "Play background music")}
        >
          {isPlayingMusic ? <Volume2 className="w-5 h-5 animate-pulse" /> : <VolumeX className="w-5 h-5" />}
          <div className="hidden sm:flex flex-col text-left">
            <span className="text-[9px] uppercase tracking-widest font-semibold leading-none">
              {isPlayingMusic ? lx("Sinfonía Romántica", "Romantic Symphony") : lx("Música de Fondo", "Background Music")}
            </span>
            <span className="text-[8px] opacity-80 leading-tight">
              {isPlayingMusic ? "Canon in D (Violin & Cello)" : lx("Haz clic para escuchar", "Click to listen")}
            </span>
          </div>
        </button>
      </div>

      {/* PORTADA */}
      <header data-seccion="portada" className="relative min-h-[92vh] flex items-center justify-center text-center px-6 pt-12 pb-36 overflow-hidden" style={{ background: VERDE }}>
        <div className="absolute inset-0">
          <img
            src={coupleImg}
            alt="Camila & Lucas"
            className="w-full h-full object-cover object-center filter scale-105"
            style={{ opacity: 0.55 }}
            referrerPolicy="no-referrer"
          />
          {/* Velo oscuro degradado: garantiza contraste sin apagar la fotografía */}
          <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, ${VERDE}B3, ${VERDE}59 38%, ${VERDE}8C 62%, ${MARFIL})` }}></div>
        </div>

        {/* Ornamentación botánica de esquina, muy sutil sobre la foto */}
        <EsquinaBotanica className="absolute top-16 left-4 w-24 h-24 sm:w-32 sm:h-32 text-[#F5EFE3]" style={{ opacity: 0.35 }} />
        <EsquinaBotanica className="absolute top-16 right-4 w-24 h-24 sm:w-32 sm:h-32 text-[#F5EFE3] -scale-x-100" style={{ opacity: 0.35 }} />

        <div className="relative z-10 max-w-2xl mx-auto">
          {/* Monograma: sello de doble anillo */}
          <div className="relative w-24 h-24 mx-auto mb-9">
            <div className="absolute inset-0 rounded-full border" style={{ borderColor: `${ORO_CLARO}99` }}></div>
            <div className="absolute inset-1.5 rounded-full border flex items-center justify-center backdrop-blur-[2px]" style={{ borderColor: `${ORO_CLARO}55`, background: `${VERDE}66` }}>
              <span className="flex items-center leading-none whitespace-nowrap" aria-label={lx("Camila y Lucas", "Camila and Lucas")} style={{ color: ORO_CLARO }}>
                <span className="font-serif-display text-2xl tracking-wide">C</span>
                <span className="font-script text-2xl mx-1 translate-y-[2px]" aria-hidden="true">&</span>
                <span className="font-serif-display text-2xl tracking-wide">L</span>
              </span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4 mb-7" aria-hidden="true">
            <span className="h-px w-10 sm:w-16" style={{ background: `linear-gradient(to right, transparent, ${ORO_CLARO}B3)` }}></span>
            <span className="text-[10px] sm:text-xs font-sans-clean uppercase tracking-[0.4em] font-semibold whitespace-nowrap" style={{ color: ORO_CLARO }}>
              {lx("NUESTRA BODA DE GALA", "OUR GALA WEDDING")}
            </span>
            <span className="h-px w-10 sm:w-16" style={{ background: `linear-gradient(to left, transparent, ${ORO_CLARO}B3)` }}></span>
          </div>

          <h1 className="font-cormorant text-6xl sm:text-8xl font-medium tracking-wide text-white leading-none mb-8">
            Camila <span className="font-script text-6xl sm:text-8xl font-normal align-middle" style={{ color: ORO_CLARO }}>&</span> Lucas
          </h1>

          <p className="font-cormorant italic text-xl sm:text-2xl text-[#F3EFE6] font-light max-w-lg mx-auto leading-relaxed mb-10">
            {lx(
              "“Hay momentos en la vida que son inolvidables, pero compartirlos con quienes más amamos los hace eternos.”",
              "“Some moments in life are unforgettable, but sharing them with those we love most makes them eternal.”"
            )}
          </p>

          <div className="font-sans-clean text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#F5EFE3] font-semibold flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 sm:gap-8">
            <span className="flex items-center gap-2"><Calendar className="w-4 h-4" style={{ color: ORO_CLARO }} /> {`${isEs ? pf.diaSemana.charAt(0).toUpperCase() + pf.diaSemana.slice(1) : pf.diaSemana}, ${pf.dia}.${pf.mesCorto.toUpperCase()}.${pf.anio} · ${pf.hora12}`}</span>
            <span className="hidden sm:block w-1 h-1 rotate-45" style={{ background: ORO_CLARO }} aria-hidden="true"></span>
            <span className="flex items-center gap-2"><MapPin className="w-4 h-4" style={{ color: ORO_CLARO }} /> Altos de Chavón, La Romana</span>
          </div>
        </div>
      </header>

      {/* CUENTA REGRESIVA + GUARDAR LA FECHA */}
      <section id="cuenta" data-seccion="cuenta_regresiva" className="max-w-2xl mx-auto -mt-16 relative z-20 px-5">
        <div className="rounded-2xl px-6 py-9 sm:px-10 sm:py-10 shadow-[0_18px_50px_-20px_rgba(16,23,19,0.25)] text-center border" style={{ background: "#FCFAF5", borderColor: LINEA }}>
          <Brote className="w-5 h-8 mx-auto mb-3 text-[#B3924F]" />
          <span className="text-[10px] uppercase font-sans-clean tracking-[0.35em] font-semibold block mb-7" style={{ color: ORO }}>
            {lx("CUÁNTO FALTA PARA EL GRAN DÍA", "COUNTDOWN TO THE BIG DAY")}
          </span>

          <div className="flex items-stretch justify-center mb-9">
            {cuenta.map((u, idx) => (
              <div key={u.l} className={`flex-1 max-w-[96px] ${idx > 0 ? "border-l" : ""}`} style={{ borderColor: `${LINEA}` }}>
                <span className="block font-cormorant text-4xl sm:text-5xl font-medium" style={{ color: VERDE }}>{u.v}</span>
                <span className="text-[9px] sm:text-[10px] font-sans-clean uppercase tracking-[0.25em] mt-1 block" style={{ color: TINTA_SUAVE }}>{u.l}</span>
              </div>
            ))}
          </div>

          <p className="text-[10px] uppercase font-sans-clean tracking-[0.3em] font-semibold mb-4" style={{ color: TINTA_SUAVE }}>
            {lx("Guardar la fecha", "Save the date")}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href={createGoogleCalendarUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className={`${BTN_VERDE} w-full sm:w-auto`}
            >
              <Calendar className="w-4 h-4" style={{ color: ORO_CLARO }} /> Google Calendar
            </a>

            <button
              type="button"
              onClick={descargarIcs}
              className={`${BTN_LINEA} w-full sm:w-auto`}
            >
              <Download className="w-4 h-4" style={{ color: ORO }} /> Apple / Outlook (.ics)
            </button>
          </div>
        </div>
      </section>

      {/* NUESTRA HISTORIA */}
      <section id="historia" data-seccion="historia" className="py-24 sm:py-32 px-5 max-w-3xl mx-auto text-center scroll-mt-24">
        <Encabezado eyebrow={lx("NUESTRO CAMINO", "OUR JOURNEY")} titulo={lx("Nuestra Historia de Amor", "Our Love Story")} variante="rama" />

        <p className="text-sm sm:text-base leading-relaxed max-w-xl mx-auto mb-16 font-light" style={{ color: TINTA_SUAVE }}>
          {lx(
            `Nos conocimos en Santo Domingo hace 5 años. Entre viajes a las playas de las Terrenas y tazas de café por las mañanas, supimos que queríamos caminar juntos para siempre. En diciembre de ${ANIO_BODA - 1}, bajo las estrellas de Altos de Chavón, dijimos ¡SÍ! al compromiso.`,
            `We met in Santo Domingo 5 years ago. Between trips to the beaches of Las Terrenas and morning cups of coffee, we knew we wanted to walk together forever. In December ${ANIO_BODA - 1}, under the stars of Altos de Chavón, we said YES to the engagement.`
          )}
        </p>

        {/* Línea del tiempo narrativa: hilo fino, rombos dorados, sin tarjetas */}
        <div className="relative">
          <span className="absolute left-1/2 -translate-x-1/2 top-2 bottom-2 w-px" style={{ background: `linear-gradient(to bottom, transparent, ${ORO}66, ${ORO}66, transparent)` }} aria-hidden="true"></span>

          <div className="space-y-16">
            {[
              { year: String(ANIO_BODA - 5), title: lx("Nos Conocimos", "We Met"), text: lx("Un primer café en la Zona Colonial que se convirtió en horas de conversación inolvidables.", "A first coffee in the Colonial Zone that turned into hours of unforgettable conversation.") },
              { year: String(ANIO_BODA - 1), title: lx("El Compromiso", "The Engagement"), text: lx("Una noche mágica en Altos de Chavón con la respuesta más esperada de nuestras vidas.", "A magical night in Altos de Chavón with the most awaited answer of our lives.") },
              { year: String(ANIO_BODA), title: lx("¡Nuestra Boda!", "Our Wedding!"), text: lx("Celebraremos el inicio de nuestro nuevo capítulo rodeados de todos ustedes.", "We will celebrate the start of our new chapter surrounded by all of you.") },
            ].map((hito) => (
              <div key={hito.year} className="relative z-10 px-4">
                <span className="block w-2.5 h-2.5 rotate-45 mx-auto mb-5 border" style={{ background: MARFIL, borderColor: ORO }} aria-hidden="true"></span>
                <span className="text-[11px] font-sans-clean font-bold tracking-[0.35em] block mb-2" style={{ color: ORO }}>{hito.year}</span>
                <h4 className="font-cormorant text-2xl sm:text-3xl font-medium mb-3" style={{ color: VERDE }}>{hito.title}</h4>
                <p className="text-xs sm:text-sm font-light leading-relaxed max-w-sm mx-auto" style={{ color: TINTA_SUAVE }}>
                  {hito.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LUGAR, FECHA Y HORA: CEREMONIA & RECEPCIÓN */}
      <section id="detalles" data-seccion="detalles" className="py-24 sm:py-32 px-5 scroll-mt-24 border-y" style={{ background: CREMA, borderColor: `${LINEA}99` }}>
        <div className="max-w-4xl mx-auto text-center">
          <Encabezado
            eyebrow={lx("PUNTOS DE ENCUENTRO", "MEETING POINTS")}
            titulo={lx("Ceremonia Religiosa & Gran Recepción", "Religious Ceremony & Grand Reception")}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 md:gap-0 md:divide-x" style={{ borderColor: LINEA }}>
            {lugares.map((l, i) => (
              <div key={l.clave} className="md:px-10 flex flex-col items-center">
                <span className="w-14 h-14 rounded-full border flex items-center justify-center mb-6" style={{ borderColor: `${ORO}66` }}>
                  {l.icono}
                </span>
                <span className="text-[10px] font-sans-clean uppercase font-bold tracking-[0.3em] block mb-2" style={{ color: ORO }}>
                  {l.etiqueta}
                </span>
                <h3 className="font-cormorant text-3xl font-medium mb-2" style={{ color: VERDE }}>{l.titulo}</h3>
                <p className="text-[11px] font-sans-clean font-semibold mb-1 flex items-center gap-2 uppercase tracking-wider" style={{ color: TINTA_SUAVE }}>
                  <Calendar className="w-4 h-4" style={{ color: ORO }} /> {(() => { const t = fechaCompleta(FECHA, lang); return isEs ? t.charAt(0).toUpperCase() + t.slice(1) : t; })()}
                </p>
                <p className="text-[11px] font-sans-clean font-semibold mb-5 flex items-center gap-2 uppercase tracking-wider" style={{ color: TINTA_SUAVE }}>
                  <Clock className="w-4 h-4" style={{ color: ORO }} /> {l.hora}
                </p>

                <p className="text-xs sm:text-sm font-light leading-relaxed mb-6 max-w-xs" style={{ color: TINTA_SUAVE }}>
                  {l.descripcion}
                </p>

                <div className="text-left border-l pl-4 space-y-2 mb-8" style={{ borderColor: `${ORO}59` }}>
                  <p className="text-[11px] font-sans-clean flex items-start gap-2" style={{ color: TINTA }}>
                    <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: ORO }} />
                    <span><strong>{lx("Lugar", "Place")}:</strong> {l.nombre}, {l.direccion}.</span>
                  </p>
                  <p className="text-[11px] font-sans-clean flex items-start gap-2" style={{ color: TINTA_SUAVE }}>
                    {l.extraIcono}
                    <span>{l.extra}</span>
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 w-full max-w-xs">
                  <a href={l.maps} target="_blank" rel="noopener noreferrer" className={`${i === 0 ? BTN_VERDE : BTN_LINEA} !px-3`}>
                    Google Maps <ExternalLink className="w-3.5 h-3.5" style={{ color: i === 0 ? ORO_CLARO : ORO }} />
                  </a>
                  <a href={l.waze} target="_blank" rel="noopener noreferrer" className={`${i === 0 ? BTN_LINEA : BTN_VERDE} !px-3`}>
                    Waze <Navigation className="w-3.5 h-3.5" style={{ color: i === 0 ? ORO : ORO_CLARO }} />
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => copiar(`${l.nombre}, ${l.direccion}`, `dir-${l.clave}`)}
                  className="mt-4 inline-flex items-center gap-2 text-[11px] font-sans-clean font-semibold uppercase tracking-[0.15em] min-h-[44px] hover:opacity-70 transition-opacity"
                  style={{ color: TINTA_SUAVE }}
                >
                  {copiado === `dir-${l.clave}` ? <Check className="w-3.5 h-3.5" style={{ color: ORO }} /> : <Copy className="w-3.5 h-3.5" style={{ color: ORO }} />}
                  {copiado === `dir-${l.clave}` ? lx("¡Dirección copiada!", "Address copied!") : lx("Copiar dirección", "Copy address")}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CÓDIGO DE VESTIMENTA */}
      <section id="dress_code" data-seccion="dress_code" className="py-24 sm:py-32 px-5 max-w-2xl mx-auto text-center scroll-mt-24">
        <Brote className="w-5 h-9 mx-auto mb-4 text-[#B3924F]" />
        <h2 className="font-cormorant text-4xl sm:text-5xl font-medium mb-2" style={{ color: VERDE }}>{lx("Código de Vestimenta", "Dress Code")}</h2>
        <p className="text-[11px] font-sans-clean font-bold uppercase tracking-[0.3em] mb-5" style={{ color: ORO }}>
          {lx("Rigurosa Etiqueta / Black Tie", "Strict Black Tie")}
        </p>
        <p className="text-xs sm:text-sm font-light leading-relaxed mb-8 max-w-md mx-auto" style={{ color: TINTA_SUAVE }}>
          {lx(
            "Queremos que todos lucen espectaculares. Damas con vestido largo formal y caballeros en smoking o traje oscuro elegante.",
            "We want everyone to look spectacular. Ladies in a formal long gown and gentlemen in a tuxedo or elegant dark suit."
          )}
        </p>

        <span className="text-[10px] font-sans-clean uppercase font-bold tracking-[0.25em] block mb-4" style={{ color: TINTA_SUAVE }}>
          {lx("Paleta de colores inspiradora", "Inspiring color palette")}
        </span>
        <div className="flex items-center justify-center gap-4 mb-5">
          {[
            { c: "#1A2521", n: lx("Negro / Esmoquin", "Black / Tuxedo") },
            { c: "#C5A059", n: lx("Dorado / Champagne", "Gold / Champagne") },
            { c: "#4A0E17", n: lx("Vino Tinto", "Burgundy") },
            { c: "#1B2A4A", n: lx("Azul Noche", "Midnight Blue") },
          ].map((s) => (
            <span key={s.c} className="w-11 h-11 rounded-full border p-[3px] inline-flex" style={{ borderColor: `${ORO}59` }} title={s.n}>
              <span className="w-full h-full rounded-full block" style={{ background: s.c }}></span>
            </span>
          ))}
        </div>
        <p className="text-[11px] italic font-light mb-10" style={{ color: TINTA_SUAVE }}>
          {lx(
            "El color blanco y los tonos crema están reservados exclusivamente para la novia.",
            "White and cream tones are reserved exclusively for the bride."
          )}
        </p>

        <SeparadorBotanico variante="diamante" className="text-[#B3924F]" />
        <p className="text-xs font-cormorant italic mt-4" style={{ color: TINTA_SUAVE }}>
          {lx("Agradecemos su comprensión y elegancia para este día tan especial.", "Thank you for your understanding and elegance on this special day.")}
        </p>
      </section>

      {/* ITINERARIO DEL DÍA */}
      <section id="cronograma" data-seccion="cronograma" className="py-24 sm:py-32 px-5 max-w-2xl mx-auto text-center scroll-mt-24">
        <Encabezado eyebrow={lx("CRONOGRAMA OFICIAL", "OFFICIAL SCHEDULE")} titulo={lx("Itinerario de la Celebración", "Celebration Itinerary")} variante="estrella" />

        {/* Línea temporal real: hilo central, rombos y aire entre momentos */}
        <div className="relative mt-4">
          <span className="absolute left-1/2 -translate-x-1/2 top-2 bottom-2 w-px" style={{ background: `${ORO}4D` }} aria-hidden="true"></span>

          <div className="space-y-14">
            {itinerario.map((item, idx) => (
              <div key={idx} className="relative z-10 px-6">
                <span className="block w-2 h-2 rotate-45 mx-auto mb-4 border" style={{ background: MARFIL, borderColor: ORO }} aria-hidden="true"></span>
                <span className="block text-[11px] font-sans-clean font-bold tracking-[0.3em]" style={{ color: ORO }}>
                  {item.time}
                </span>
                <h3 className="font-cormorant text-2xl sm:text-[1.7rem] font-medium mt-1.5" style={{ color: VERDE }}>{item.title}</h3>
                <p className="text-xs font-light mt-1.5" style={{ color: TINTA_SUAVE }}>{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CORTE DE HONOR & PADRINOS */}
      <section id="padrinos" data-seccion="padrinos" className="py-24 sm:py-32 px-5 scroll-mt-24 border-y" style={{ background: CREMA_2, borderColor: `${LINEA}99` }}>
        <div className="max-w-3xl mx-auto text-center">
          <Encabezado eyebrow={lx("ACOMPAÑANTES ESPECIALES", "SPECIAL COMPANIONS")} titulo={lx("Corte de Honor & Padrinos", "Honor Court & Godparents")} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-14 md:gap-0 md:divide-x" style={{ borderColor: LINEA }}>
            {/* Padrinos */}
            <div className="md:px-10">
              <h3 className="font-cormorant text-2xl font-medium mb-6 flex items-center justify-center gap-2" style={{ color: VERDE }}>
                <Sparkles className="w-4 h-4" style={{ color: ORO }} /> {lx("Padrinos de Boda", "Wedding Godparents")}
              </h3>
              <div className="space-y-6">
                <div>
                  <span className="text-[10px] font-sans-clean font-bold uppercase tracking-[0.3em] block mb-1" style={{ color: ORO }}>{lx("Padrino de Honor", "Godfather of Honor")}</span>
                  <p className="font-cormorant text-xl" style={{ color: TINTA }}>D. Manuel Rodríguez</p>
                </div>
                <div>
                  <span className="text-[10px] font-sans-clean font-bold uppercase tracking-[0.3em] block mb-1" style={{ color: ORO }}>{lx("Madrina de Honor", "Godmother of Honor")}</span>
                  <p className="font-cormorant text-xl" style={{ color: TINTA }}>Dña. Carmen Almanzar</p>
                </div>
              </div>
            </div>

            {/* Damas de Honor & Best Men */}
            <div className="md:px-10 pt-2 md:pt-0">
              <h3 className="font-cormorant text-2xl font-medium mb-6 flex items-center justify-center gap-2" style={{ color: VERDE }}>
                <Heart className="w-4 h-4" style={{ color: ORO }} /> {lx("Damas de Honor & Caballeros", "Bridesmaids & Groomsmen")}
              </h3>
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <span className="text-[10px] font-sans-clean font-bold uppercase tracking-[0.3em] block mb-3" style={{ color: ORO }}>{lx("Damas de Honor", "Bridesmaids")}</span>
                  <ul className="font-cormorant text-lg space-y-2" style={{ color: TINTA }}>
                    <li>Valeria Rodríguez</li>
                    <li>Sofía Almanzar</li>
                    <li>Mariana Gómez</li>
                  </ul>
                </div>
                <div>
                  <span className="text-[10px] font-sans-clean font-bold uppercase tracking-[0.3em] block mb-3" style={{ color: ORO }}>Best Men</span>
                  <ul className="font-cormorant text-lg space-y-2" style={{ color: TINTA }}>
                    <li>Gabriel Martínez</li>
                    <li>Fernando De la Rosa</li>
                    <li>Carlos Henríquez</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* GALERÍA DE FOTOS */}
      <section id="galeria" data-seccion="galeria" className="py-24 sm:py-32 px-5 max-w-5xl mx-auto text-center scroll-mt-24">
        <div className="flex items-center justify-center gap-4 mb-4" aria-hidden="true">
          <Rama className="w-16 h-4 text-[#B3924F] -scale-x-100 opacity-70" />
          <Camera className="w-6 h-6" style={{ color: ORO }} />
          <Rama className="w-16 h-4 text-[#B3924F] opacity-70" />
        </div>
        <span className="text-[10px] uppercase font-sans-clean tracking-[0.4em] font-semibold block mb-4" style={{ color: ORO }}>
          {lx("ÁLBUM DE RECUERDOS", "ALBUM OF MEMORIES")}
        </span>
        <h2 className="font-cormorant text-4xl sm:text-5xl font-medium mb-12" style={{ color: VERDE }}>{lx("Nuestros Momentos", "Our Moments")}</h2>

        {/* Mosaico editorial: alturas variadas, como un álbum, no un catálogo */}
        <div className="columns-2 md:columns-3 gap-4 sm:gap-5 [column-fill:_balance]">
          {galleryImages.map((img, idx) => (
            <button
              type="button"
              key={idx}
              onClick={() => setActivePhoto(img)}
              aria-label={lx(`Ampliar fotografía ${idx + 1}`, `Enlarge photo ${idx + 1}`)}
              className={`relative w-full ${alturasGaleria[idx % alturasGaleria.length]} rounded-xl overflow-hidden cursor-pointer group border mb-4 sm:mb-5 block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3924F]`}
              style={{ borderColor: LINEA }}
            >
              <img
                src={img}
                alt={lx(`Galería ${idx + 1}`, `Gallery ${idx + 1}`)}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
              />
              <span className="absolute inset-0 bg-[#101713]/45 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
                <span className="text-[10px] font-sans-clean uppercase tracking-[0.25em] text-white border border-white/60 rounded-full px-5 py-2">
                  {lx("Ampliar", "Enlarge")}
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* LIGHTBOX MODAL */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={lx("Fotografía ampliada", "Enlarged photo")}
          onClick={() => setActivePhoto(null)}
        >
          <button
            onClick={() => setActivePhoto(null)}
            aria-label={lx("Cerrar", "Close")}
            className="absolute top-6 right-6 text-white hover:text-[#CBB077] p-2"
          >
            <X className="w-8 h-8" />
          </button>
          <img
            src={activePhoto}
            alt={lx("Foto ampliada", "Enlarged photo")}
            className="max-w-full max-h-[85vh] rounded-2xl object-contain shadow-2xl"
            referrerPolicy="no-referrer"
          />
        </div>
      )}

      {/* MESA DE REGALOS */}
      <section id="regalos" data-seccion="regalos" className="py-24 sm:py-32 px-5 scroll-mt-24 border-y" style={{ background: CREMA, borderColor: `${LINEA}99` }}>
        <div className="max-w-3xl mx-auto text-center">
          <span className="w-12 h-12 rounded-full border inline-flex items-center justify-center mb-5" style={{ borderColor: `${ORO}66` }}>
            <Gift className="w-5 h-5" style={{ color: ORO }} />
          </span>
          <h2 className="font-cormorant text-4xl sm:text-5xl font-medium mb-4" style={{ color: VERDE }}>{lx("Mesa de Regalos & Luna de Miel", "Gift Registry & Honeymoon")}</h2>
          <p className="text-xs sm:text-sm font-light max-w-lg mx-auto mb-12 leading-relaxed" style={{ color: TINTA_SUAVE }}>
            {lx(
              "Su presencia es nuestro mejor regalo. Sin embargo, si desean hacernos un obsequio, agradeceremos enormemente una contribución para nuestro fondo de luna de miel.",
              "Your presence is our best gift. However, if you wish to give us a present, we would be deeply grateful for a contribution to our honeymoon fund."
            )}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-center max-w-2xl mx-auto">
            {/* Banco Popular */}
            <div className="rounded-xl border px-7 py-8" style={{ background: "#FCFAF5", borderColor: LINEA }}>
              <span className="text-[10px] font-sans-clean font-bold tracking-[0.25em] block mb-2" style={{ color: ORO }}>BANCO POPULAR (RD$)</span>
              <p className="font-cormorant text-xl" style={{ color: VERDE }}>{lx("Cuenta de Ahorros", "Savings Account")}</p>
              <p className="text-sm font-mono my-2" style={{ color: TINTA }}>No. 823-492019-3</p>
              <p className="text-[11px] mb-6" style={{ color: TINTA_SUAVE }}>{lx("Titular", "Holder")}: Camila Rodríguez</p>

              <button
                onClick={() => copiar("8234920193", "popular")}
                className={`${BTN_VERDE} w-full !py-3`}
              >
                {copiado === "popular" ? <Check className="w-4 h-4" style={{ color: ORO_CLARO }} /> : <Copy className="w-4 h-4" style={{ color: ORO_CLARO }} />}
                {copiado === "popular" ? lx("¡Número Copiado!", "Number Copied!") : lx("Copiar Cuenta Bancaria", "Copy Bank Account")}
              </button>
            </div>

            {/* Zelle */}
            <div className="rounded-xl border px-7 py-8" style={{ background: "#FCFAF5", borderColor: LINEA }}>
              <span className="text-[10px] font-sans-clean font-bold tracking-[0.25em] block mb-2" style={{ color: ORO }}>{lx("ZELLE / DÓLARES (US$)", "ZELLE / DOLLARS (US$)")}</span>
              <p className="font-cormorant text-xl" style={{ color: VERDE }}>{lx("Transferencia Zelle", "Zelle Transfer")}</p>
              <p className="text-sm font-mono my-2 break-all" style={{ color: TINTA }}>{EMAIL_ZELLE}</p>
              <p className="text-[11px] mb-6" style={{ color: TINTA_SUAVE }}>{lx("Titular", "Holder")}: Lucas Almanzar</p>

              <button
                onClick={() => copiar(EMAIL_ZELLE, "zelle")}
                className={`${BTN_LINEA} w-full !py-3`}
              >
                {copiado === "zelle" ? <Check className="w-4 h-4" style={{ color: ORO }} /> : <Copy className="w-4 h-4" style={{ color: ORO }} />}
                {copiado === "zelle" ? lx("¡Correo Copiado!", "Email Copied!") : lx("Copiar Correo Zelle", "Copy Zelle Email")}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* AVISOS PARA LOS INVITADOS */}
      <section id="notas" data-seccion="notas" className="py-24 sm:py-32 px-5 max-w-4xl mx-auto text-center scroll-mt-24">
        <Encabezado eyebrow={lx("PARA DISFRUTAR SIN PREOCUPACIONES", "TO ENJOY WITHOUT WORRIES")} titulo={lx("Avisos para los Invitados", "Notices for Guests")} variante="rama" />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-12 text-left">
          {avisos.map((a) => (
            <div key={a.titulo} className="flex gap-4">
              <span className="w-11 h-11 shrink-0 rounded-full border flex items-center justify-center" style={{ borderColor: `${ORO}66` }}>
                {a.icono}
              </span>
              <div>
                <h3 className="font-cormorant text-2xl font-medium mb-1.5" style={{ color: VERDE }}>{a.titulo}</h3>
                <p className="text-xs sm:text-sm font-light leading-relaxed" style={{ color: TINTA_SUAVE }}>{a.texto}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* RSVP FORM */}
      <section id="rsvp" data-seccion="rsvp" className="py-24 sm:py-32 px-5 scroll-mt-24 relative overflow-hidden" style={{ background: VERDE, color: "#F5EFE3" }}>
        <EsquinaBotanica className="absolute top-6 left-2 w-24 h-24 text-[#CBB077]" style={{ opacity: 0.18 }} />
        <EsquinaBotanica className="absolute bottom-6 right-2 w-24 h-24 text-[#CBB077] rotate-180" style={{ opacity: 0.18 }} />

        <div className="max-w-xl mx-auto text-center relative z-10">
          <span className="text-[10px] uppercase font-sans-clean tracking-[0.4em] font-semibold block mb-4" style={{ color: ORO_CLARO }}>
            {lx("POR FAVOR CONFIRMA TU ASISTENCIA", "PLEASE CONFIRM YOUR ATTENDANCE")}
          </span>
          <h2 className="font-cormorant text-5xl sm:text-6xl font-medium text-white mb-4">
            {lx("¿Nos Acompañas?", "Will You Join Us?")}
          </h2>
          <SeparadorBotanico variante="rama" className="text-[#CBB077]" />
          <p className="text-xs font-light mt-5 mb-12" style={{ color: "#F5EFE3B3" }}>
            {lx(`Agradecemos confirmar antes del ${fechaLarga(LIMITE_RSVP, "es")}.`, `Please confirm before ${fechaLarga(LIMITE_RSVP, "en")}.`)}
          </p>

          {rsvpSubmitted ? (
            <div className="border p-9 rounded-2xl text-center" style={{ background: VERDE_2, borderColor: `${ORO_CLARO}80` }}>
              <CheckCircle2 className="w-11 h-11 mx-auto mb-4" style={{ color: ORO_CLARO }} />
              <h3 className="font-cormorant text-3xl font-medium mb-3 text-white">{lx("Se abrió WhatsApp", "WhatsApp opened")}</h3>
              {/* El mensaje queda redactado, pero lo envía el invitado. */}
              <p className="text-xs font-light mb-2" style={{ color: "#F5EFE3CC" }}>
                {lx(
                  "Tu confirmación quedó redactada en WhatsApp. Envía el mensaje para completarla.",
                  "Your confirmation was drafted in WhatsApp. Send the message to complete it."
                )}
              </p>
              <p className="text-[10px] font-light mb-7" style={{ color: "#F5EFE380" }}>
                {lx(
                  "Es una muestra: los datos no se guardan en ningún sistema.",
                  "This is a sample: nothing is stored in any system."
                )}
              </p>
              <button
                onClick={() => setRsvpSubmitted(false)}
                className="inline-flex items-center justify-center font-sans-clean font-bold text-[11px] uppercase tracking-[0.18em] px-7 py-3.5 rounded-lg min-h-[48px] transition-colors"
                style={{ background: ORO_CLARO, color: VERDE }}
              >
                {lx("Editar Respuesta", "Edit Response")}
              </button>
            </div>
          ) : (
            <form onSubmit={handleRsvpSubmit} className="text-left space-y-7">
              <div>
                <label htmlFor="boda-nombre" className="block text-[10px] font-sans-clean uppercase font-bold tracking-[0.25em] mb-2" style={{ color: ORO_CLARO }}>
                  {lx("Nombre Completo del Invitado Principal *", "Full Name of the Main Guest *")}
                </label>
                <input
                  id="boda-nombre"
                  type="text"
                  required
                  value={rsvpData.fullName}
                  onChange={(e) => setRsvpData({ ...rsvpData, fullName: e.target.value })}
                  placeholder={lx("Ej. Juan Pérez", "E.g. John Smith")}
                  className="w-full bg-white/[0.05] border rounded-lg p-3.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#CBB077] transition-colors min-h-[48px]"
                  style={{ borderColor: "#FFFFFF26" }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="boda-asistencia" className="block text-[10px] font-sans-clean uppercase font-bold tracking-[0.25em] mb-2" style={{ color: ORO_CLARO }}>
                    {lx("¿Asistirás?", "Will you attend?")}
                  </label>
                  <select
                    id="boda-asistencia"
                    value={rsvpData.attendance}
                    onChange={(e) => setRsvpData({ ...rsvpData, attendance: parseAttendance(e.target.value) })}
                    className="w-full bg-white/[0.05] border rounded-lg p-3.5 text-sm text-white focus:outline-none focus:border-[#CBB077] transition-colors min-h-[48px]"
                    style={{ borderColor: "#FFFFFF26", background: VERDE_2 }}
                  >
                    <option value="Confirmado">{lx("✅ Sí, asistiré", "✅ Yes, I'll attend")}</option>
                    <option value="Declina">{lx("❌ No podré asistir", "❌ I can't make it")}</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="boda-pases" className="block text-[10px] font-sans-clean uppercase font-bold tracking-[0.25em] mb-2" style={{ color: ORO_CLARO }}>
                    {lx("Número de Pases Asignados", "Number of Assigned Seats")}
                  </label>
                  <select
                    id="boda-pases"
                    value={rsvpData.guestCount}
                    onChange={(e) => setRsvpData({ ...rsvpData, guestCount: Number(e.target.value) })}
                    className="w-full bg-white/[0.05] border rounded-lg p-3.5 text-sm text-white focus:outline-none focus:border-[#CBB077] transition-colors min-h-[48px]"
                    style={{ borderColor: "#FFFFFF26", background: VERDE_2 }}
                  >
                    <option value={1}>{lx("Solo yo (1 pase)", "Just me (1 seat)")}</option>
                    <option value={2}>{lx("2 Pases (Acompañante)", "2 Seats (Plus one)")}</option>
                    <option value={3}>{lx("3 Pases", "3 Seats")}</option>
                    <option value={4}>{lx("4 Pases (Familia)", "4 Seats (Family)")}</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="boda-menu" className="block text-[10px] font-sans-clean uppercase font-bold tracking-[0.25em] mb-2" style={{ color: ORO_CLARO }}>
                  {lx("Preferencia de Menú de Gala", "Gala Menu Preference")}
                </label>
                <select
                  id="boda-menu"
                  value={rsvpData.menuPreference}
                  onChange={(e) => setRsvpData({ ...rsvpData, menuPreference: e.target.value })}
                  className="w-full bg-white/[0.05] border rounded-lg p-3.5 text-sm text-white focus:outline-none focus:border-[#CBB077] transition-colors min-h-[48px]"
                  style={{ borderColor: "#FFFFFF26", background: VERDE_2 }}
                >
                  <option value="Corte de Res Angus a las Tres Pimientas">{lx("🥩 Corte de Res Angus a las Tres Pimientas", "🥩 Angus Beef with Three Peppercorns")}</option>
                  <option value="Filete de Dorado en Salsa de Maracuyá">{lx("🐟 Filete de Dorado en Salsa de Maracuyá", "🐟 Mahi-Mahi Fillet in Passion Fruit Sauce")}</option>
                  <option value="Risotto de Hongos Silvestres (Vegetariano)">{lx("🍄 Risotto de Hongos Silvestres (Vegetariano)", "🍄 Wild Mushroom Risotto (Vegetarian)")}</option>
                </select>
              </div>

              <div>
                <label htmlFor="boda-notas" className="block text-[10px] font-sans-clean uppercase font-bold tracking-[0.25em] mb-2" style={{ color: ORO_CLARO }}>
                  {lx("Alergias o Restricciones Alimentarias", "Allergies or Dietary Restrictions")}
                </label>
                <input
                  id="boda-notas"
                  type="text"
                  value={rsvpData.dietaryNotes}
                  onChange={(e) => setRsvpData({ ...rsvpData, dietaryNotes: e.target.value })}
                  placeholder={lx("Ej. Alergia a mariscos / Intolerante al gluten", "E.g. Shellfish allergy / Gluten intolerant")}
                  className="w-full bg-white/[0.05] border rounded-lg p-3.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#CBB077] transition-colors min-h-[48px]"
                  style={{ borderColor: "#FFFFFF26" }}
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 font-sans-clean font-bold text-[11px] uppercase tracking-[0.22em] py-4 rounded-lg min-h-[52px] transition-colors duration-300 hover:brightness-105"
                style={{ background: ORO_CLARO, color: VERDE }}
              >
                <Send className="w-4 h-4" />
                {lx("Confirmar Asistencia por WhatsApp", "Confirm Attendance via WhatsApp")}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* MENSAJE FINAL */}
      <section id="despedida" data-seccion="mensaje_final" className="py-24 sm:py-32 px-5 text-center scroll-mt-24" style={{ background: CREMA_2 }}>
        <div className="max-w-xl mx-auto">
          <Brote className="w-5 h-9 mx-auto mb-5 text-[#B3924F]" />
          <p className="font-cormorant italic text-2xl sm:text-3xl leading-relaxed mb-8" style={{ color: VERDE }}>
            {lx(
              "Gracias por ser parte de nuestra historia. Será un honor compartir este día con ustedes.",
              "Thank you for being part of our story. It will be an honor to share this day with you."
            )}
          </p>
          <SeparadorBotanico variante="diamante" className="text-[#B3924F]" />
          <p className="flex items-center justify-center leading-none whitespace-nowrap mt-8" style={{ color: ORO }} aria-label={lx("Con amor, Camila y Lucas", "With love, Camila and Lucas")}>
            <span className="font-serif-display text-3xl tracking-wide">Camila</span>
            <span className="font-script text-3xl mx-2 translate-y-[2px]" aria-hidden="true">&</span>
            <span className="font-serif-display text-3xl tracking-wide">Lucas</span>
          </p>
        </div>
      </section>

      {/* DISCRETE BOTTOM WATERMARK */}
      <footer className="py-10 text-center border-t" style={{ background: "#0B0E0D", borderColor: "#2A3631" }}>
        <a
          href={createDemoWatermarkWhatsAppUrl("Boda Camila & Lucas")}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-xs font-sans-clean hover:underline font-semibold"
          style={{ color: ORO_CLARO }}
        >
          {lx("◆ Diseñado por Invifty — Solicitud de invitaciones digitales para eventos", "◆ Designed by Invifty — Digital invitations for events")}
        </a>
      </footer>

    </div>
  );
}
