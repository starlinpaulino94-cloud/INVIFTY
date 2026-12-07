import { useState, FormEvent } from "react";
import {
  ArrowRight,
  Baby,
  BedDouble,
  Calendar,
  CalendarPlus,
  Car,
  Check,
  Clock,
  Copy,
  MapPin,
  MessageCircle,
  Navigation,
  Shirt,
  ShieldCheck,
} from "lucide-react";
import DemoMusicToggle from "../components/common/DemoMusicToggle";
import DemoRsvpNotice from "../components/common/DemoRsvpNotice";
import Reveal from "../components/common/Reveal";
import {
  DemoCountdown,
  DemoGallery,
  DemoPalette,
  DemoSubNav,
  DemoTopBar,
} from "../components/demo/DemoKit";
import { useLanguage } from "../context/LanguageContext";
import { useSectionReveal } from "../hooks/useSectionReveal";
import { RsvpFormData } from "../types";
import {
  construirIcs,
  diaYMes,
  enlaceGoogleCalendar,
  fechaCompleta,
  fechaDeMuestra,
  partesFecha,
  sumarDias,
} from "../utils/fechaMuestra";
import { parseAttendance } from "../utils/rsvp";
import { createRsvpWhatsAppUrl } from "../utils/whatsapp";

interface NeonPartyDemoProps {
  onBackToHome: () => void;
}

/**
 * MUESTRA — CUMPLEAÑOS NEÓN "MARCOS 40"
 * =====================================
 * Estilo neón social: negro profundo, magenta y cian con brillo eléctrico.
 * Datos ficticios.
 *
 * El brillo (`textShadow`) es lo que da carácter a esta muestra, así que se
 * conserva tal cual y no se sustituye por los tokens del sitio comercial.
 */
const BLACK = "#050505";
const SURFACE = "#0E0E0E";
const MAGENTA = "#FF2D95";
const CYAN = "#22D3EE";

const PALETTE: DemoPalette = { accent: MAGENTA, onAccent: "#FFFFFF", bar: "#0A0A0A" };

const glowMagenta = { textShadow: `0 0 12px ${MAGENTA}99, 0 0 40px ${MAGENTA}55` };
const glowCyan = { textShadow: `0 0 12px ${CYAN}99, 0 0 40px ${CYAN}55` };

const VENUE_ADDRESS = "Sky Lounge 27, Torre Alto Naco, Piso 27, Santo Domingo";

/** El evento: primer sábado a 70 días o más desde hoy, 9:00 PM (hora de Santo Domingo). */
const FECHA = fechaDeMuestra({ minDias: 70, diaSemana: 6, hora: "21:00" });

/** Evento de calendario (9:00 PM, seis horas de fiesta). */
const EVENTO_CALENDARIO = {
  titulo: "Neon Party — Marcos 40",
  detalle: "Neon Party por los 40 de Marcos · Sky Lounge 27, Torre Alto Naco.",
  lugar: VENUE_ADDRESS,
  inicio: FECHA,
  duracionHoras: 6,
};
const GOOGLE_CALENDAR_URL = enlaceGoogleCalendar(EVENTO_CALENDARIO);

const mayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Fecha del evento: «Sábado 5 de Septiembre» (portada) o «Sábado 5 de septiembre» (lugar), con el año tras la coma. */
function fechaEs(mesCapital: boolean): string {
  const p = partesFecha(FECHA, "es");
  return `${mayuscula(p.diaSemana)} ${p.dia} de ${mesCapital ? mayuscula(p.mes) : p.mes}, ${p.anio}`;
}

const HERO =
  "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&q=80&w=1600";

const GALLERY = [
  "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&q=80&w=900",
  "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80&w=900",
  "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=900",
  "https://images.unsplash.com/photo-1505236858219-8359eb29e329?auto=format&fit=crop&q=80&w=900",
];

/** Título de sección con el brillo de neón característico. */
function NeonTitle({ children, color }: { children: string; color: string }) {
  return (
    <h2
      className="font-sans text-3xl sm:text-5xl font-black uppercase tracking-tight text-center mb-10"
      style={{ color, ...(color === MAGENTA ? glowMagenta : glowCyan) }}
    >
      {children}
    </h2>
  );
}

export default function NeonPartyDemo({ onBackToHome }: NeonPartyDemoProps) {
  const { language, setLanguage } = useLanguage();
  const isEs = language === "es";
  const lx = (es: string, en: string) => (isEs ? es : en);
  useSectionReveal();

  const targetDate = FECHA.getTime();
  const limiteRsvp = sumarDias(FECHA, -11);

  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [audioCtx, setAudioCtx] = useState<AudioContext | null>(null);

  const [copiedAddress, setCopiedAddress] = useState(false);

  const [rsvpData, setRsvpData] = useState<RsvpFormData>({
    fullName: "",
    attendance: "Confirmado",
    guestCount: 1,
    menuPreference: lx("Open bar y picadera", "Open bar & finger food"),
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
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(110, ctx.currentTime);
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
    window.open(createRsvpWhatsAppUrl("Neon Party Marcos 40", rsvpData), "_blank", "noopener,noreferrer");
    setRsvpSubmitted(true);
  };

  const copyAddress = () => {
    navigator.clipboard?.writeText(VENUE_ADDRESS);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2500);
  };

  const scrollToSection = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  // Apple Calendar / Outlook: un archivo .ics con el evento.
  const addToCalendar = () => {
    const ics = construirIcs(EVENTO_CALENDARIO);
    const blob = new Blob([ics], { type: "text/calendar" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "neon-party-marcos-40.ics";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const crew = [
    { initials: "SC", name: "Sofía Castillo", es: "Mejor amiga y co-anfitriona", en: "Best friend and co-host" },
    { initials: "AP", name: "Andrés Peña", es: "Hermano · brindis oficial", en: "Brother · official toast" },
    { initials: "DR", name: "Daniela Reyes", es: "Cerebro de la sorpresa", en: "Mastermind of the surprise" },
    { initials: "LB", name: "Luis «Lucho» Báez", es: "Amigo desde el colegio", en: "Friend since school" },
  ];

  const notices = [
    { icon: Car, es: "Parqueo", en: "Parking", d_es: "Valet en la entrada de la torre desde las 8:30 PM. También hay parqueo en el sótano 2.", d_en: "Valet at the tower entrance from 8:30 PM. Basement level 2 parking is also available." },
    { icon: BedDouble, es: "Hospedaje", en: "Lodging", d_es: "Si vienes de fuera, Naco Suites queda a cinco minutos a pie: pide la tarifa «Marcos 40».", d_en: "If you're coming from out of town, Naco Suites is a five-minute walk: ask for the “Marcos 40” rate." },
    { icon: Baby, es: "Solo adultos", en: "Adults only", d_es: "La fiesta es para mayores de 18 años.", d_en: "The party is for guests aged 18 and over." },
    { icon: ShieldCheck, es: "Llega seguro", en: "Get home safe", d_es: "Habrá taxis y conductores designados en la puerta hasta que se apague la última luz.", d_en: "Taxis and designated drivers will wait at the door until the last light goes out." },
  ];

  const field =
    "w-full px-4 py-3 rounded-xl text-sm text-white placeholder-white/35 focus:outline-none focus-visible:ring-2 transition-colors min-h-[48px]";
  const fieldStyle = { background: BLACK, border: `1px solid ${MAGENTA}44` };

  const navItems = [
    { id: "fiesta", label: lx("La Fiesta", "The Party") },
    { id: "cuenta", label: lx("Cuenta regresiva", "Countdown") },
    { id: "historia", label: lx("Historia", "Story") },
    { id: "lugar", label: lx("El Lugar", "The Venue") },
    { id: "codigo", label: lx("Dress Code", "Dress Code") },
    { id: "crew", label: lx("El Crew", "The Crew") },
    { id: "galeria", label: lx("Galería", "Gallery") },
    { id: "avisos", label: lx("Avisos", "Notices") },
  ];

  return (
    <div className="min-h-screen font-sans relative" style={{ background: BLACK, color: "#EAEAEA" }}>
      <div className="fixed bottom-6 right-5 z-40" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        <DemoMusicToggle
          isPlaying={isPlayingMusic}
          onToggle={toggleMusic}
          isEs={isEs}
          labelOn={lx("Sonando", "Playing")}
          labelOff={lx("Poner música", "Play music")}
          className="p-3.5 rounded-full shadow-2xl flex items-center gap-2 text-xs font-bold tracking-wider uppercase transition-all duration-300 border"
        />
      </div>

      <DemoTopBar onBackToHome={onBackToHome} sampleName="Neon Party Marcos 40" isEs={isEs} setLanguage={setLanguage} palette={PALETTE} />
      <DemoSubNav
        items={navItems}
        ctaId="rsvp"
        ctaLabel="RSVP"
        onNavigate={scrollToSection}
        palette={PALETTE}
        background={`${SURFACE}E6`}
        ariaLabel={lx("Secciones de la invitación", "Invitation sections")}
      />

      {/* ---------------------------------------------------------------- HERO */}
      <header id="fiesta" data-seccion="portada" className="relative min-h-[94vh] flex items-center justify-center text-center px-5 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={HERO}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-center scale-105"
            style={{ opacity: 0.3 }}
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, ${BLACK}E6, ${BLACK}B3 45%, ${BLACK})` }} />
          <div className="absolute top-1/4 left-1/4 w-[420px] h-[420px] rounded-full blur-3xl pointer-events-none" style={{ background: `${MAGENTA}26` }} />
          <div className="absolute bottom-1/4 right-1/4 w-[380px] h-[380px] rounded-full blur-3xl pointer-events-none" style={{ background: `${CYAN}1F` }} />
        </div>

        <div className="relative z-10 max-w-3xl py-20">
          <Reveal from="none">
            <p className="text-[10px] uppercase tracking-[0.4em] font-bold mb-6" style={{ color: CYAN, ...glowCyan }}>
              {lx("No es una fiesta más", "Not just another party")}
            </p>
          </Reveal>

          <Reveal delay={120}>
            <h1 className="font-sans text-7xl sm:text-9xl font-black leading-none mb-2" style={{ color: MAGENTA, ...glowMagenta }}>
              40
            </h1>
            <p className="font-sans text-3xl sm:text-5xl font-black uppercase tracking-[0.15em] text-white mb-6">Marcos</p>
          </Reveal>

          <Reveal delay={220}>
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.3em] font-bold mb-8" style={{ color: CYAN }}>
              {lx(`${fechaEs(true)} · 9:00 PM`, `${fechaCompleta(FECHA, "en")} · 9:00 PM`)}
              <span className="block mt-2 text-white/45 tracking-[0.2em] font-medium">Sky Lounge 27 · Naco</span>
            </p>
          </Reveal>

          <Reveal delay={300}>
            <p className="text-base sm:text-lg text-white/70 max-w-xl mx-auto mb-10 leading-relaxed">
              {lx(
                "Cuatro décadas se celebran con luces, música alta y la gente correcta. Trae los tenis cómodos.",
                "Four decades deserve lights, loud music and the right people. Bring comfortable shoes."
              )}
            </p>
          </Reveal>

          <Reveal delay={380}>
            <div className="flex flex-col sm:flex-row gap-3 justify-center mt-10">
              <button
                onClick={() => scrollToSection("rsvp")}
                className="px-8 py-4 text-white font-black text-[11px] uppercase tracking-[0.2em] rounded-xl transition-transform active:scale-95 min-h-[48px] inline-flex items-center justify-center gap-2"
                style={{ background: MAGENTA, boxShadow: `0 0 30px ${MAGENTA}66` }}
              >
                {lx("Confirmar asistencia", "Confirm attendance")}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </Reveal>
        </div>
      </header>

      {/* ------------------------------------------------- CUENTA REGRESIVA */}
      <section id="cuenta" data-seccion="cuenta_regresiva" className="py-20 px-5" style={{ background: SURFACE }}>
        <div className="max-w-2xl mx-auto text-center">
          <Reveal>
            <NeonTitle color={CYAN}>{lx("Falta muy poco", "Not long now")}</NeonTitle>
          </Reveal>

          <Reveal delay={80}>
            <DemoCountdown
              target={targetDate}
              accent={MAGENTA}
              cell={`${BLACK}CC`}
              numberClassName="font-sans text-3xl sm:text-4xl font-black"
              labels={{ days: lx("Días", "Days"), hours: lx("Horas", "Hours"), minutes: lx("Min", "Min"), seconds: lx("Seg", "Sec") }}
            />
          </Reveal>

          <Reveal delay={160}>
            <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-white/50 mt-10 mb-4">
              {lx("Guardar la fecha", "Save the date")}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href={GOOGLE_CALENDAR_URL}
                target="_blank"
                rel="noreferrer"
                className="px-7 py-3.5 text-white font-black text-[11px] uppercase tracking-[0.18em] rounded-xl min-h-[48px] inline-flex items-center justify-center gap-2"
                style={{ background: MAGENTA, boxShadow: `0 0 24px ${MAGENTA}55` }}
              >
                <CalendarPlus className="w-4 h-4" aria-hidden="true" />
                Google Calendar
              </a>
              <button
                type="button"
                onClick={addToCalendar}
                className="px-7 py-3.5 border font-bold text-[11px] uppercase tracking-[0.18em] rounded-xl transition-colors min-h-[48px] inline-flex items-center justify-center gap-2 hover:bg-white/5"
                style={{ borderColor: CYAN, color: CYAN }}
              >
                <Calendar className="w-4 h-4" aria-hidden="true" />
                Apple / Outlook (.ics)
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------------ HISTORIA */}
      <section id="historia" data-seccion="historia" className="py-24 px-5">
        <div className="max-w-2xl mx-auto text-center">
          <Reveal>
            <NeonTitle color={MAGENTA}>{lx("Cuarenta vueltas al sol", "Forty laps around the sun")}</NeonTitle>
          </Reveal>

          <Reveal delay={100}>
            <div className="p-7 sm:p-9 rounded-3xl border" style={{ background: SURFACE, borderColor: `${CYAN}33` }}>
              <p className="text-base sm:text-lg text-white/80 leading-relaxed mb-5">
                {lx(
                  "Empecé a salir de noche con veinte años y una radio prestada. Veinte años después sigo buscando la misma sensación: una pista llena, la canción justa y las personas que me han acompañado en todo el camino.",
                  "I started going out at night at twenty with a borrowed radio. Twenty years later I'm still chasing the same feeling: a packed dance floor, the right song and the people who've been with me all along."
                )}
              </p>
              <p className="text-base sm:text-lg text-white/80 leading-relaxed mb-6">
                {lx(
                  "Cumplo cuarenta y quiero celebrarlo con ustedes, arriba y con las luces encendidas.",
                  "I'm turning forty and I want to celebrate with you, up high and with the lights on."
                )}
              </p>
              <p className="font-black uppercase tracking-[0.25em] text-xs" style={{ color: CYAN, ...glowCyan }}>
                — Marcos
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* --------------------------------------------------------------- LUGAR */}
      <section id="lugar" data-seccion="detalles" className="py-24 px-5" style={{ background: SURFACE }}>
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <NeonTitle color={CYAN}>{lx("Dónde y cuándo", "Where and when")}</NeonTitle>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Reveal from="left">
              <div className="rounded-3xl overflow-hidden border h-full min-h-[320px]" style={{ borderColor: `${MAGENTA}33` }}>
                <iframe
                  title={lx("Mapa de Sky Lounge 27", "Map of Sky Lounge 27")}
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3783.6!2d-69.93!3d18.47!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sNaco%2C%20Santo%20Domingo!5e0!3m2!1ses!2sdo!4v1700000000000"
                  className="w-full h-full min-h-[320px] border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </Reveal>

            <Reveal from="right" delay={100}>
              <div className="p-8 rounded-3xl border h-full flex flex-col justify-center" style={{ background: BLACK, borderColor: `${CYAN}33` }}>
                <h3 className="font-sans text-2xl font-black uppercase text-white mb-2">Sky Lounge 27</h3>
                <p className="text-sm text-white/55 mb-5 flex items-start gap-2">
                  <MapPin className="w-4 h-4 shrink-0 mt-0.5" style={{ color: MAGENTA }} aria-hidden="true" />
                  {lx("Torre Alto Naco, Piso 27 · Santo Domingo", "Torre Alto Naco, 27th Floor · Santo Domingo")}
                </p>
                <ul className="space-y-2.5 mb-8 text-sm text-white/80">
                  <li className="flex items-center gap-3">
                    <Calendar className="w-4 h-4 shrink-0" style={{ color: CYAN }} aria-hidden="true" />
                    {lx(fechaEs(false), fechaCompleta(FECHA, "en"))}
                  </li>
                  <li className="flex items-center gap-3">
                    <Clock className="w-4 h-4 shrink-0" style={{ color: CYAN }} aria-hidden="true" />
                    {lx("9:00 PM · open bar y bienvenida", "9:00 PM · open bar & welcome")}
                  </li>
                </ul>

                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=Naco+Santo+Domingo"
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 px-5 py-3.5 text-white text-[11px] font-black uppercase tracking-wider rounded-xl inline-flex items-center justify-center gap-2 min-h-[48px]"
                    style={{ background: MAGENTA }}
                  >
                    <Navigation className="w-4 h-4" aria-hidden="true" /> Maps
                  </a>
                  <a
                    href="https://waze.com/ul?q=Naco%20Santo%20Domingo"
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 px-5 py-3.5 border text-[11px] font-black uppercase tracking-wider rounded-xl inline-flex items-center justify-center gap-2 min-h-[48px] hover:bg-white/5 transition-colors"
                    style={{ borderColor: CYAN, color: CYAN }}
                  >
                    <Navigation className="w-4 h-4" aria-hidden="true" /> Waze
                  </a>
                </div>
                <button
                  type="button"
                  onClick={copyAddress}
                  className="mt-3 w-full px-5 py-3.5 border text-[11px] font-bold uppercase tracking-wider rounded-xl inline-flex items-center justify-center gap-2 min-h-[48px] hover:bg-white/5 transition-colors"
                  style={{ borderColor: `${MAGENTA}66`, color: copiedAddress ? CYAN : "#EAEAEA" }}
                >
                  {copiedAddress ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
                  {copiedAddress ? lx("¡Copiada!", "Copied!") : lx("Copiar dirección", "Copy address")}
                </button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------- CÓDIGO */}
      <section id="codigo" data-seccion="dress_code" className="py-24 px-5">
        <div className="max-w-3xl mx-auto text-center">
          <Reveal>
            <NeonTitle color={MAGENTA}>{lx("Negro total + un toque neón", "All black + a neon touch")}</NeonTitle>
          </Reveal>

          <Reveal delay={100}>
            <Shirt className="w-10 h-10 mx-auto mb-6" style={{ color: CYAN }} aria-hidden="true" />
            <p className="text-base text-white/70 max-w-xl mx-auto mb-10 leading-relaxed">
              {lx(
                "Vístete de negro de pies a cabeza y añade un accesorio en magenta o cian. Las luces harán el resto.",
                "Dress head to toe in black and add one magenta or cyan accessory. The lights will do the rest."
              )}
            </p>

            <div className="flex items-center justify-center gap-5">
              {[
                { n: lx("Negro", "Black"), c: "#000000" },
                { n: "Magenta", c: MAGENTA },
                { n: lx("Cian", "Cyan"), c: CYAN },
                { n: lx("Plata", "Silver"), c: "#C8C8C8" },
              ].map((c) => (
                <div key={c.n} className="text-center">
                  <span
                    className="block w-14 h-14 rounded-full border-2 mb-2"
                    style={{ background: c.c, borderColor: "rgba(255,255,255,0.25)", boxShadow: c.c === MAGENTA || c.c === CYAN ? `0 0 20px ${c.c}77` : undefined }}
                    aria-hidden="true"
                  />
                  <span className="text-[9px] uppercase tracking-wider text-white/50">{c.n}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------------------------------------------------------- CREW */}
      <section id="crew" data-seccion="padrinos" className="py-24 px-5" style={{ background: SURFACE }}>
        <div className="max-w-4xl mx-auto">
          <Reveal>
            <NeonTitle color={CYAN}>{lx("El crew de honor", "The honor crew")}</NeonTitle>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {crew.map((person, idx) => (
              <Reveal key={person.name} delay={idx * 70}>
                <div className="flex items-center gap-5 p-5 sm:p-6 rounded-2xl border h-full" style={{ background: BLACK, borderColor: `${MAGENTA}33` }}>
                  <span
                    className="w-14 h-14 shrink-0 rounded-xl border flex items-center justify-center font-sans font-black text-base tracking-wider"
                    style={{ borderColor: `${CYAN}66`, background: `${CYAN}0F`, color: CYAN, ...glowCyan }}
                    aria-hidden="true"
                  >
                    {person.initials}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-sans text-lg font-bold uppercase text-white leading-snug">{person.name}</h3>
                    <p className="text-[10px] uppercase tracking-[0.2em] font-black mt-1" style={{ color: MAGENTA }}>
                      {lx(person.es, person.en)}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- GALERÍA */}
      <section id="galeria" data-seccion="galeria" className="py-24 px-5">
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <NeonTitle color={MAGENTA}>{lx("Marcos en imágenes", "Marcos in pictures")}</NeonTitle>
          </Reveal>
          <Reveal delay={80}>
            <DemoGallery images={GALLERY} accent={MAGENTA} isEs={isEs} columnsClassName="grid-cols-2 md:grid-cols-4" />
          </Reveal>
        </div>
      </section>

      {/* -------------------------------------------------------------- AVISOS */}
      <section id="avisos" data-seccion="notas" className="py-24 px-5" style={{ background: SURFACE }}>
        <div className="max-w-3xl mx-auto">
          <Reveal>
            <NeonTitle color={CYAN}>{lx("Avisos importantes", "Good to know")}</NeonTitle>
          </Reveal>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {notices.map((item, idx) => (
              <li key={item.es}>
                <Reveal delay={idx * 70}>
                  <div className="flex items-start gap-4 p-5 rounded-2xl border h-full" style={{ background: BLACK, borderColor: `${MAGENTA}33` }}>
                    <div className="w-11 h-11 shrink-0 rounded-xl border flex items-center justify-center" style={{ borderColor: `${CYAN}55`, background: `${CYAN}0F` }}>
                      <item.icon className="w-5 h-5" style={{ color: CYAN }} aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-sans text-base font-bold uppercase text-white mb-1">{lx(item.es, item.en)}</h3>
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
            <NeonTitle color={MAGENTA}>{lx("Confirma tu entrada", "Confirm your spot")}</NeonTitle>
          </Reveal>

          <Reveal delay={100}>
            <div className="p-7 sm:p-9 rounded-3xl border-2" style={{ background: SURFACE, borderColor: MAGENTA, boxShadow: `0 0 40px ${MAGENTA}22` }}>
              <p className="text-xs text-white/55 text-center mb-7">
                {lx(`Cupo limitado. Confirma antes del ${diaYMes(limiteRsvp, "es")}.`, `Limited capacity. Confirm before ${diaYMes(limiteRsvp, "en")}.`)}
              </p>

              <form onSubmit={handleRsvpSubmit} className="space-y-5">
                <div>
                  <label htmlFor="neon-name" className="block text-[10px] uppercase tracking-[0.2em] font-bold text-white/70 mb-2">
                    {lx("Nombre completo *", "Full name *")}
                  </label>
                  <input id="neon-name" type="text" required value={rsvpData.fullName} onChange={(e) => setRsvpData({ ...rsvpData, fullName: e.target.value })} placeholder={lx("Ej. Karla Méndez", "E.g. Karla Méndez")} className={field} style={fieldStyle} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="neon-attendance" className="block text-[10px] uppercase tracking-[0.2em] font-bold text-white/70 mb-2">
                      {lx("Asistencia", "Attendance")}
                    </label>
                    <select id="neon-attendance" value={rsvpData.attendance} onChange={(e) => setRsvpData({ ...rsvpData, attendance: parseAttendance(e.target.value) })} className={field} style={fieldStyle}>
                      <option value="Confirmado">{lx("¡Ahí estaré!", "I'll be there!")}</option>
                      <option value="Declina">{lx("No podré ir", "I can't make it")}</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="neon-guests" className="block text-[10px] uppercase tracking-[0.2em] font-bold text-white/70 mb-2">
                      {lx("Nº de personas", "Number of guests")}
                    </label>
                    <select id="neon-guests" value={rsvpData.guestCount} onChange={(e) => setRsvpData({ ...rsvpData, guestCount: Number(e.target.value) })} className={field} style={fieldStyle}>
                      {[1, 2, 3].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="neon-menu" className="block text-[10px] uppercase tracking-[0.2em] font-bold text-white/70 mb-2">
                    {lx("Preferencia de barra", "Bar preference")}
                  </label>
                  <select id="neon-menu" value={rsvpData.menuPreference} onChange={(e) => setRsvpData({ ...rsvpData, menuPreference: e.target.value })} className={field} style={fieldStyle}>
                    <option>{lx("Open bar y picadera", "Open bar & finger food")}</option>
                    <option>{lx("Sin alcohol", "Alcohol-free")}</option>
                    <option>{lx("Opción vegetariana", "Vegetarian option")}</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="neon-song" className="block text-[10px] uppercase tracking-[0.2em] font-bold text-white/70 mb-2">
                    {lx("¿Qué canción no puede faltar?", "Which song is a must?")}
                  </label>
                  <input id="neon-song" type="text" value={rsvpData.songRequest} onChange={(e) => setRsvpData({ ...rsvpData, songRequest: e.target.value })} placeholder={lx("Ej. Daddy Yankee — Gasolina", "E.g. Daddy Yankee — Gasolina")} className={field} style={fieldStyle} />
                </div>

                <button
                  type="submit"
                  className="w-full py-4 text-white font-black text-[11px] uppercase tracking-[0.2em] rounded-xl inline-flex items-center justify-center gap-2 min-h-[52px] transition-transform active:scale-95"
                  style={{ background: MAGENTA, boxShadow: `0 0 30px ${MAGENTA}55` }}
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  {lx("Enviar confirmación por WhatsApp", "Send confirmation via WhatsApp")}
                </button>
              </form>

              {rsvpSubmitted && <DemoRsvpNotice isEs={isEs} tone="dark" />}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------- MENSAJE FINAL */}
      <section id="despedida" data-seccion="mensaje_final" className="pt-8 pb-32 px-5 text-center" style={{ background: SURFACE }}>
        <div className="max-w-xl mx-auto py-16">
          <Reveal>
            <p className="font-sans text-6xl sm:text-7xl font-black leading-none mb-6" style={{ color: MAGENTA, ...glowMagenta }}>
              40
            </p>
            <p className="text-lg sm:text-xl text-white/85 leading-relaxed mb-4">
              {lx(
                "Gracias por ser parte de esta noche. Sin ustedes, las luces no brillan igual.",
                "Thank you for being part of this night. Without you, the lights don't shine the same."
              )}
            </p>
            <p className="text-[11px] uppercase tracking-[0.3em] font-black" style={{ color: CYAN, ...glowCyan }}>
              {lx("Nos vemos arriba — Marcos", "See you up there — Marcos")}
            </p>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
