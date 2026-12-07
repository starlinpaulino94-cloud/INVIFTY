import { useState, FormEvent } from "react";
import {
  Accessibility,
  ArrowRight,
  BedDouble,
  Calendar,
  CalendarPlus,
  Car,
  Check,
  Clock,
  Coffee,
  Copy,
  MapPin,
  Mic,
  Navigation,
  Phone,
  Presentation,
  Send,
  Sparkles,
  Users,
  Utensils,
} from "lucide-react";
import Reveal from "../components/common/Reveal";
import {
  DemoCountdown,
  DemoGallery,
  DemoPalette,
  DemoSectionTitle,
  DemoSubNav,
  DemoTopBar,
} from "../components/demo/DemoKit";
import { useLanguage } from "../context/LanguageContext";
import { useSectionReveal } from "../hooks/useSectionReveal";
import { RsvpFormData } from "../types";
import { parseAttendance } from "../utils/rsvp";
import { construirIcs, enlaceGoogleCalendar, fechaCompleta, fechaDeMuestra, fechaLarga, partesFecha, sumarDias } from "../utils/fechaMuestra";
import { createRsvpWhatsAppUrl } from "../utils/whatsapp";

interface AuroraSummitDemoProps {
  onBackToHome: () => void;
}

/**
 * MUESTRA — SUMMIT CORPORATIVO "AURORA SUMMIT"
 * ============================================
 * Minimal corporativo claro: fondo casi blanco, tinta oscura y acento de marca.
 * Es la muestra que enseña que Invifty también sirve para un evento
 * profesional, no sólo para celebraciones. Datos ficticios.
 */
const PAPER = "#FAFAFA";
const PAPER_SOFT = "#F1F3F9";
const INK = "#101828";
const GREY = "#475467";
const BRAND = "#3B4FE0";
const TEAL = "#2BB3A3";

const PALETTE: DemoPalette = { accent: BRAND, onAccent: "#FFFFFF", bar: INK };

const HERO =
  "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=1600";

const GALLERY = [
  "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&q=80&w=900",
  "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&q=80&w=900",
  "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&q=80&w=900",
];

/* La fecha del evento se calcula a partir de hoy: la muestra nunca caduca. */
const FECHA = fechaDeMuestra({ minDias: 180, diaSemana: 4, hora: "09:00" });
const TITULO_EVENTO = "Aurora Summit";
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export default function AuroraSummitDemo({ onBackToHome }: AuroraSummitDemoProps) {
  const { language, setLanguage } = useLanguage();
  const isEs = language === "es";
  const lx = (es: string, en: string) => (isEs ? es : en);
  useSectionReveal();

  const targetDate = FECHA.getTime();
  const lang = isEs ? "es" : "en";
  const pf = partesFecha(FECHA, lang);

  const [addressCopied, setAddressCopied] = useState(false);
  const [rsvpData, setRsvpData] = useState<RsvpFormData>({
    fullName: "",
    attendance: "Confirmado",
    guestCount: 1,
    menuPreference: lx("Almuerzo estándar", "Standard lunch"),
    dietaryNotes: "",
    songRequest: "",
  });
  const [companyName, setCompanyName] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [track, setTrack] = useState(lx("Innovación", "Innovation"));
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);

  const handleRsvpSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!rsvpData.fullName.trim()) return;

    const payload: RsvpFormData = {
      ...rsvpData,
      dietaryNotes: [
        `${lx("Empresa", "Company")}: ${companyName || "—"}`,
        `${lx("Cargo", "Role")}: ${roleTitle || "—"}`,
        `${lx("Track", "Track")}: ${track}`,
        rsvpData.dietaryNotes ? `${lx("Notas", "Notes")}: ${rsvpData.dietaryNotes}` : "",
      ]
        .filter(Boolean)
        .join(" | "),
    };

    window.open(createRsvpWhatsAppUrl(TITULO_EVENTO, payload), "_blank", "noopener,noreferrer");
    setRsvpSubmitted(true);
  };

  const scrollToSection = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  const eventoCalendario = {
    titulo: TITULO_EVENTO,
    detalle: `${TITULO_EVENTO} — Innovación, tecnología y networking.`,
    lugar: "Centro de Convenciones, Santo Domingo",
    inicio: FECHA,
    duracionHoras: 9,
  };
  const calendarUrl = () => enlaceGoogleCalendar(eventoCalendario);

  // Archivo .ics para Apple Calendar y Outlook (la muestra no guarda nada).
  const downloadIcs = () => {
    const ics = construirIcs(eventoCalendario, "aurora-summit@invifty.demo");
    const blob = new Blob([ics], { type: "text/calendar" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "aurora-summit.ics";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const VENUE_ADDRESS = "Av. George Washington 500, Santo Domingo";
  const copyAddress = async () => {
    try {
      await navigator.clipboard?.writeText(VENUE_ADDRESS);
    } catch {
      /* sin portapapeles: el aviso igual confirma que la dirección está a la vista */
    }
    setAddressCopied(true);
    setTimeout(() => setAddressCopied(false), 3000);
  };

  const agenda = [
    { time: "9:00", icon: Coffee, es: "Registro y café de bienvenida", en: "Registration & welcome coffee", d_es: "Acreditación y entrega de materiales en la entrada.", d_en: "Check-in and welcome kit at the entrance." },
    { time: "9:45", icon: Mic, es: "Keynote de apertura", en: "Opening keynote", d_es: "El estado de la innovación en el Caribe.", d_en: "The state of innovation in the Caribbean." },
    { time: "11:00", icon: Presentation, es: "Tracks paralelos", en: "Parallel tracks", d_es: "Innovación, Tecnología y Negocio, en salas separadas.", d_en: "Innovation, Technology and Business, in separate rooms." },
    { time: "13:00", icon: Utensils, es: "Almuerzo y networking", en: "Lunch & networking", d_es: "Mesas temáticas por sector.", d_en: "Themed tables by industry." },
    { time: "15:00", icon: Users, es: "Panel de cierre", en: "Closing panel", d_es: "Preguntas abiertas con los ponentes.", d_en: "Open Q&A with the speakers." },
    { time: "17:00", icon: Sparkles, es: "Cóctel de despedida", en: "Farewell cocktail", d_es: "Terraza del centro de convenciones.", d_en: "Convention centre terrace." },
  ];

  const speakers = [
    { name: "Dra. Laura Peña", role_es: "Directora de Innovación", role_en: "Head of Innovation", topic_es: "Automatización con propósito", topic_en: "Automation with purpose" },
    { name: "Ing. Rafael Núñez", role_es: "CTO, Grupo Aurora", role_en: "CTO, Grupo Aurora", topic_es: "Arquitecturas que escalan en el Caribe", topic_en: "Architectures that scale in the Caribbean" },
    { name: "Lic. Sofía Herrera", role_es: "Directora de Estrategia", role_en: "Strategy Director", topic_es: "Del piloto al producto en doce meses", topic_en: "From pilot to product in twelve months" },
  ];

  const field =
    "w-full px-4 py-3 rounded-xl text-sm focus:outline-none focus-visible:ring-2 transition-colors min-h-[48px]";
  const fieldStyle = { background: "#FFFFFF", border: `1px solid ${INK}22`, color: INK };

  const navItems = [
    { id: "summit", label: lx("El Summit", "The Summit") },
    { id: "evento", label: lx("El Evento", "The Event") },
    { id: "lugar", label: lx("Sede", "Venue") },
    { id: "agenda", label: lx("Agenda", "Agenda") },
    { id: "ponentes", label: lx("Ponentes", "Speakers") },
    { id: "galeria", label: lx("Galería", "Gallery") },
    { id: "avisos", label: lx("Avisos", "Notices") },
  ];

  return (
    <div className="min-h-screen font-sans relative" style={{ background: PAPER, color: INK }}>
      <DemoTopBar onBackToHome={onBackToHome} sampleName={TITULO_EVENTO} isEs={isEs} setLanguage={setLanguage} palette={PALETTE} />
      <DemoSubNav
        items={navItems}
        ctaId="registro"
        ctaLabel={lx("Confirmar", "RSVP")}
        onNavigate={scrollToSection}
        palette={PALETTE}
        background={`${PAPER}F2`}
        ariaLabel={lx("Secciones del evento", "Event sections")}
      />

      {/* ---------------------------------------------------------------- HERO */}
      <header id="summit" data-seccion="portada" className="relative min-h-[90vh] flex items-center justify-center text-center px-5 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={HERO}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-center scale-105"
            style={{ opacity: 0.16 }}
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, ${PAPER}F2, ${PAPER}E6 45%, ${PAPER})` }} />
          <div className="absolute -top-24 left-1/3 w-[520px] h-[320px] rounded-full blur-3xl pointer-events-none" style={{ background: `${BRAND}14` }} />
          <div className="absolute top-1/3 right-1/4 w-[420px] h-[300px] rounded-full blur-3xl pointer-events-none" style={{ background: `${TEAL}14` }} />
        </div>

        <div className="relative z-10 max-w-3xl py-20">
          <Reveal from="none">
            <p className="text-[11px] uppercase tracking-[0.3em] font-bold mb-6" style={{ color: GREY }}>
              Grupo Aurora {lx("presenta", "presents")}
            </p>
          </Reveal>

          <Reveal delay={120}>
            <span className="block w-14 h-1 mx-auto mb-8 rounded-full" style={{ background: BRAND }} aria-hidden="true" />
            <h1 className="font-sans text-5xl sm:text-7xl font-black tracking-tight leading-[1.05] mb-3" style={{ color: INK }}>
              Aurora
              <span className="block">Summit</span>
              <span className="block font-light" style={{ color: BRAND }}>
                {pf.anio}
              </span>
            </h1>
          </Reveal>

          <Reveal delay={220}>
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.28em] font-bold my-7" style={{ color: GREY }}>
              {isEs
                ? `${cap(pf.diaSemana)} ${pf.dia} de ${cap(pf.mes)}, ${pf.anio} · ${pf.hora12}`
                : `${pf.diaSemana}, ${pf.mes} ${pf.dia}, ${pf.anio} · ${pf.hora12}`}
              <span className="block mt-2 opacity-70 tracking-[0.18em] font-medium">
                {lx("Centro de Convenciones · Santo Domingo", "Convention Centre · Santo Domingo")}
              </span>
            </p>
          </Reveal>

          <Reveal delay={300}>
            <p className="text-base sm:text-lg max-w-xl mx-auto mb-10 leading-relaxed" style={{ color: GREY }}>
              {lx(
                "Un día dedicado a la innovación, la tecnología y el networking entre quienes están construyendo el futuro de la región.",
                "A full day devoted to innovation, technology and networking among those building the region's future."
              )}
            </p>
          </Reveal>

          <Reveal delay={460}>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => scrollToSection("registro")}
                className="px-8 py-4 text-white font-bold text-[11px] uppercase tracking-[0.2em] rounded-xl shadow-lg transition-transform active:scale-95 min-h-[48px] inline-flex items-center justify-center gap-2"
                style={{ background: BRAND }}
              >
                {lx("Confirmar mi asistencia", "Confirm my attendance")}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </Reveal>
        </div>
      </header>

      {/* ----------------------------------------------- CUENTA REGRESIVA */}
      <section id="fecha" data-seccion="cuenta_regresiva" className="py-20 px-5" style={{ background: PAPER_SOFT }}>
        <div className="max-w-3xl mx-auto text-center">
          <Reveal>
            <DemoSectionTitle
              eyebrow={lx("Falta poco", "Not long now")}
              title={lx("Cuenta regresiva", "Countdown")}
              accent={BRAND}
              titleColor={INK}
              titleClassName="font-sans text-3xl sm:text-5xl font-black tracking-tight"
            />
          </Reveal>

          <Reveal delay={100}>
            <DemoCountdown
              target={targetDate}
              accent={BRAND}
              cell="#FFFFFF"
              numberClassName="font-sans text-3xl sm:text-4xl font-black"
              labels={{ days: lx("Días", "Days"), hours: lx("Horas", "Hours"), minutes: lx("Min", "Min"), seconds: lx("Seg", "Sec") }}
            />

            <p className="text-[10px] uppercase tracking-[0.3em] font-bold mt-10 mb-4" style={{ color: GREY }}>
              {lx("Guardar la fecha", "Save the date")}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href={calendarUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="px-7 py-3.5 text-white font-bold text-[11px] uppercase tracking-[0.18em] rounded-xl min-h-[48px] inline-flex items-center justify-center gap-2"
                style={{ background: BRAND }}
              >
                <Calendar className="w-4 h-4" aria-hidden="true" />
                Google Calendar
              </a>
              <button
                type="button"
                onClick={downloadIcs}
                className="px-7 py-3.5 border font-semibold text-[11px] uppercase tracking-[0.18em] rounded-xl transition-colors min-h-[48px] inline-flex items-center justify-center gap-2 hover:bg-white"
                style={{ borderColor: `${INK}22`, color: INK }}
              >
                <CalendarPlus className="w-4 h-4" aria-hidden="true" />
                Apple / Outlook (.ics)
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------------ HISTORIA */}
      <section id="evento" data-seccion="historia" className="py-24 px-5">
        <div className="max-w-3xl mx-auto text-center">
          <Reveal>
            <DemoSectionTitle
              eyebrow={lx("Sobre el evento", "About the event")}
              title={lx("Construyendo la región que viene", "Building the region to come")}
              accent={BRAND}
              titleColor={INK}
              titleClassName="font-sans text-3xl sm:text-5xl font-black tracking-tight"
            />
          </Reveal>
          <Reveal delay={100}>
            <p className="text-base sm:text-lg leading-relaxed mb-5" style={{ color: GREY }}>
              {lx(
                "Aurora Summit nació para que quienes construyen producto, tecnología y negocio en el Caribe se conozcan, se escuchen y trabajen juntos.",
                "Aurora Summit was born so that the people building product, technology and business in the Caribbean can meet, listen and work together."
              )}
            </p>
            <p className="text-base sm:text-lg leading-relaxed" style={{ color: GREY }}>
              {lx(
                "Un solo día, tres tracks y mucha conversación: llega con preguntas y sal con contactos.",
                "One day, three tracks and plenty of conversation: arrive with questions and leave with connections."
              )}
            </p>
            <p className="text-sm font-bold mt-8" style={{ color: BRAND }}>
              — Grupo Aurora
            </p>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------------ DETALLES */}
      <section id="lugar" data-seccion="detalles" className="py-24 px-5" style={{ background: PAPER_SOFT }}>
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <DemoSectionTitle
              eyebrow={lx("Dónde y cuándo", "Where and when")}
              title={lx("Lugar, fecha y hora", "Place, date and time")}
              accent={BRAND}
              titleColor={INK}
              titleClassName="font-sans text-3xl sm:text-5xl font-black tracking-tight"
            />
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Reveal from="left">
              <div className="rounded-2xl overflow-hidden border h-full min-h-[320px]" style={{ borderColor: `${INK}14` }}>
                <iframe
                  title={lx("Mapa del Centro de Convenciones", "Map of the Convention Centre")}
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3783.9!2d-69.92!3d18.46!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sSanto%20Domingo!5e0!3m2!1ses!2sdo!4v1700000000000"
                  className="w-full h-full min-h-[320px] border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </Reveal>

            <Reveal from="right" delay={100}>
              <div className="p-7 rounded-2xl border bg-white shadow-sm h-full" style={{ borderColor: `${INK}14` }}>
                <h3 className="text-xl font-bold mb-1.5" style={{ color: INK }}>
                  {lx("Centro de Convenciones", "Convention Centre")}
                </h3>
                <p className="text-sm mb-5" style={{ color: GREY }}>
                  {lx("Salón Aurora · Santo Domingo", "Aurora Hall · Santo Domingo")}
                </p>

                <ul className="space-y-3 mb-6 text-sm" style={{ color: GREY }}>
                  <li className="flex items-start gap-3">
                    <Calendar className="w-4 h-4 shrink-0 mt-0.5" style={{ color: BRAND }} aria-hidden="true" />
                    {cap(fechaCompleta(FECHA, lang))}
                  </li>
                  <li className="flex items-start gap-3">
                    <Clock className="w-4 h-4 shrink-0 mt-0.5" style={{ color: BRAND }} aria-hidden="true" />
                    {lx("9:00 AM a 6:00 PM", "9:00 AM to 6:00 PM")}
                  </li>
                  <li className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 shrink-0 mt-0.5" style={{ color: BRAND }} aria-hidden="true" />
                    {VENUE_ADDRESS}
                  </li>
                </ul>

                <div className="flex flex-col sm:flex-row gap-3 mb-3">
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=Centro+de+Convenciones+Santo+Domingo"
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 px-5 py-3.5 text-white text-[11px] font-bold uppercase tracking-wider rounded-xl inline-flex items-center justify-center gap-2 min-h-[48px]"
                    style={{ background: BRAND }}
                  >
                    <Navigation className="w-4 h-4" aria-hidden="true" /> Google Maps
                  </a>
                  <a
                    href="https://waze.com/ul?q=Centro%20de%20Convenciones%20Santo%20Domingo"
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 px-5 py-3.5 border text-[11px] font-bold uppercase tracking-wider rounded-xl inline-flex items-center justify-center gap-2 min-h-[48px] hover:bg-[#F1F3F9] transition-colors"
                    style={{ borderColor: `${INK}22`, color: INK }}
                  >
                    <Navigation className="w-4 h-4" aria-hidden="true" /> Waze
                  </a>
                </div>
                <button
                  type="button"
                  onClick={copyAddress}
                  className="w-full px-5 py-3 text-[11px] font-semibold uppercase tracking-wider rounded-xl inline-flex items-center justify-center gap-2 min-h-[44px] hover:opacity-70 transition-opacity"
                  style={{ color: GREY }}
                >
                  {addressCopied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
                  {addressCopied ? lx("Dirección copiada", "Address copied") : lx("Copiar dirección", "Copy address")}
                </button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------- AGENDA */}
      <section id="agenda" data-seccion="cronograma" className="py-24 px-5">
        <div className="max-w-3xl mx-auto">
          <Reveal>
            <DemoSectionTitle
              eyebrow={lx("Un día completo", "A full day")}
              title={lx("Agenda del summit", "Summit agenda")}
              accent={BRAND}
              titleColor={INK}
              titleClassName="font-sans text-3xl sm:text-5xl font-black tracking-tight"
            />
          </Reveal>

          <ol className="space-y-4">
            {agenda.map((item, idx) => (
              <li key={item.time}>
                <Reveal delay={idx * 70}>
                  <div className="flex items-start gap-5 p-5 sm:p-6 rounded-2xl border bg-white shadow-sm" style={{ borderColor: `${INK}14` }}>
                    <div className="w-12 h-12 shrink-0 rounded-xl flex items-center justify-center" style={{ background: `${BRAND}12` }}>
                      <item.icon className="w-5 h-5" style={{ color: BRAND }} aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] uppercase tracking-[0.2em] font-bold block mb-1" style={{ color: BRAND }}>
                        {item.time}
                      </span>
                      <h3 className="text-lg font-bold mb-1" style={{ color: INK }}>
                        {lx(item.es, item.en)}
                      </h3>
                      <p className="text-sm" style={{ color: GREY }}>
                        {lx(item.d_es, item.d_en)}
                      </p>
                    </div>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ------------------------------------------------------------ PONENTES */}
      <section id="ponentes" data-seccion="padrinos" className="py-24 px-5" style={{ background: PAPER_SOFT }}>
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <DemoSectionTitle
              eyebrow={lx("Quiénes hablan", "Who speaks")}
              title={lx("Ponentes destacados", "Featured speakers")}
              accent={BRAND}
              titleColor={INK}
              titleClassName="font-sans text-3xl sm:text-5xl font-black tracking-tight"
            />
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {speakers.map((sp, idx) => (
              <Reveal key={sp.name} delay={idx * 90}>
                <article className="p-7 rounded-2xl border bg-white shadow-sm h-full flex flex-col" style={{ borderColor: `${INK}14` }}>
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-5" style={{ background: `${TEAL}14` }}>
                    <Mic className="w-5 h-5" style={{ color: TEAL }} aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-bold mb-1" style={{ color: INK }}>
                    {sp.name}
                  </h3>
                  <p className="text-[11px] uppercase tracking-[0.14em] font-semibold mb-4" style={{ color: BRAND }}>
                    {lx(sp.role_es, sp.role_en)}
                  </p>
                  <p className="text-sm mt-auto" style={{ color: GREY }}>
                    “{lx(sp.topic_es, sp.topic_en)}”
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------- EDICIONES */}
      <section id="galeria" data-seccion="galeria" className="py-24 px-5">
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <DemoSectionTitle
              eyebrow={lx("Momentos", "Moments")}
              title={lx("Galería del summit", "Summit gallery")}
              accent={BRAND}
              titleColor={INK}
              titleClassName="font-sans text-3xl sm:text-5xl font-black tracking-tight"
            />
          </Reveal>
          <Reveal delay={80}>
            <DemoGallery images={GALLERY} accent={BRAND} isEs={isEs} columnsClassName="grid-cols-1 sm:grid-cols-3" heightClassName="h-52" />
          </Reveal>
        </div>
      </section>

      {/* --------------------------------------------------------------- NOTAS */}
      <section id="avisos" data-seccion="notas" className="py-24 px-5" style={{ background: PAPER_SOFT }}>
        <div className="max-w-4xl mx-auto">
          <Reveal>
            <DemoSectionTitle
              eyebrow={lx("Antes de llegar", "Before you arrive")}
              title={lx("Avisos para los invitados", "Notices for guests")}
              accent={BRAND}
              titleColor={INK}
              titleClassName="font-sans text-3xl sm:text-5xl font-black tracking-tight"
            />
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {[
              {
                icon: Car,
                es: "Parqueo",
                en: "Parking",
                d_es: "Parqueo con valet incluido para asistentes confirmados.",
                d_en: "Valet parking included for confirmed attendees.",
              },
              {
                icon: Clock,
                es: "Llegada",
                en: "Arrival",
                d_es: "El registro abre a las 9:00 AM y el keynote inicia a las 9:45. Llega unos minutos antes para evitar filas.",
                d_en: "Check-in opens at 9:00 AM and the keynote starts at 9:45. Arrive a few minutes early to skip the queue.",
              },
              {
                icon: Accessibility,
                es: "Acceso y requerimientos",
                en: "Access & requirements",
                d_es: "El centro es accesible sin escaleras. Si necesitas algo especial (menú, movilidad), indícalo al confirmar.",
                d_en: "The centre is step-free. If you need anything special (menu, mobility), mention it when you RSVP.",
              },
              {
                icon: BedDouble,
                es: "Hospedaje",
                en: "Lodging",
                d_es: "Si viajas desde otra ciudad, escríbenos al confirmar y te sugerimos hoteles cercanos a la sede.",
                d_en: "If you are travelling from another city, write to us when you RSVP and we will suggest hotels near the venue.",
              },
            ].map((n, idx) => (
              <Reveal key={n.es} delay={idx * 80}>
                <div className="p-6 rounded-2xl border bg-white shadow-sm h-full" style={{ borderColor: `${INK}14` }}>
                  <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] font-bold mb-3" style={{ color: BRAND }}>
                    <n.icon className="w-4 h-4" aria-hidden="true" /> {lx(n.es, n.en)}
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: GREY }}>
                    {lx(n.d_es, n.d_en)}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={200}>
            <p className="text-center text-xs mt-8 inline-flex items-center justify-center gap-2 w-full" style={{ color: GREY }}>
              <Phone className="w-3.5 h-3.5" style={{ color: BRAND }} aria-hidden="true" />
              {lx("Coordinación del evento:", "Event coordination:")} +1 (809) 555-0178
            </p>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------------ REGISTRO */}
      <section id="registro" data-seccion="rsvp" className="py-24 px-5">
        <div className="max-w-xl mx-auto">
          <Reveal>
            <DemoSectionTitle
              eyebrow={lx("Cupo limitado", "Limited seats")}
              title={lx("Confirma tu asistencia", "Confirm your attendance")}
              accent={BRAND}
              titleColor={INK}
              titleClassName="font-sans text-3xl sm:text-5xl font-black tracking-tight"
            />
          </Reveal>

          <Reveal delay={100}>
            <div className="p-7 sm:p-9 rounded-2xl border-2 shadow-lg bg-white" style={{ borderColor: BRAND }}>
              <p className="text-xs text-center mb-7" style={{ color: GREY }}>
                {isEs
                  ? `Confirma tu asistencia hasta el ${fechaLarga(sumarDias(FECHA, -17), lang)}`
                  : `Please confirm by ${fechaLarga(sumarDias(FECHA, -17), lang)}`}
              </p>

              <form onSubmit={handleRsvpSubmit} className="space-y-5">
                <div>
                  <label htmlFor="aurora-name" className="block text-[10px] uppercase tracking-[0.2em] font-bold mb-2" style={{ color: GREY }}>
                    {lx("Nombre completo *", "Full name *")}
                  </label>
                  <input id="aurora-name" type="text" required value={rsvpData.fullName} onChange={(e) => setRsvpData({ ...rsvpData, fullName: e.target.value })} placeholder={lx("Ej. Laura Peña", "E.g. Laura Peña")} className={field} style={fieldStyle} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="aurora-company" className="block text-[10px] uppercase tracking-[0.2em] font-bold mb-2" style={{ color: GREY }}>
                      {lx("Empresa", "Company")}
                    </label>
                    <input id="aurora-company" type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder={lx("Nombre de tu empresa", "Your company name")} className={field} style={fieldStyle} />
                  </div>
                  <div>
                    <label htmlFor="aurora-role" className="block text-[10px] uppercase tracking-[0.2em] font-bold mb-2" style={{ color: GREY }}>
                      {lx("Cargo", "Role")}
                    </label>
                    <input id="aurora-role" type="text" value={roleTitle} onChange={(e) => setRoleTitle(e.target.value)} placeholder={lx("Ej. Directora de Producto", "E.g. Product Director")} className={field} style={fieldStyle} />
                  </div>
                </div>

                <div>
                  <label htmlFor="aurora-track" className="block text-[10px] uppercase tracking-[0.2em] font-bold mb-2" style={{ color: GREY }}>
                    {lx("Track de interés", "Track of interest")}
                  </label>
                  <select id="aurora-track" value={track} onChange={(e) => setTrack(e.target.value)} className={field} style={fieldStyle}>
                    <option>{lx("Innovación", "Innovation")}</option>
                    <option>{lx("Tecnología", "Technology")}</option>
                    <option>{lx("Negocio", "Business")}</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="aurora-attendance" className="block text-[10px] uppercase tracking-[0.2em] font-bold mb-2" style={{ color: GREY }}>
                      {lx("Asistencia", "Attendance")}
                    </label>
                    <select id="aurora-attendance" value={rsvpData.attendance} onChange={(e) => setRsvpData({ ...rsvpData, attendance: parseAttendance(e.target.value) })} className={field} style={fieldStyle}>
                      <option value="Confirmado">{lx("Confirmo mi asistencia", "I confirm my attendance")}</option>
                      <option value="Declina">{lx("No podré asistir", "I can't attend")}</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="aurora-menu" className="block text-[10px] uppercase tracking-[0.2em] font-bold mb-2" style={{ color: GREY }}>
                      {lx("Almuerzo", "Lunch")}
                    </label>
                    <select id="aurora-menu" value={rsvpData.menuPreference} onChange={(e) => setRsvpData({ ...rsvpData, menuPreference: e.target.value })} className={field} style={fieldStyle}>
                      <option>{lx("Almuerzo estándar", "Standard lunch")}</option>
                      <option>{lx("Opción vegetariana", "Vegetarian option")}</option>
                      <option>{lx("Opción sin gluten", "Gluten-free option")}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="aurora-notes" className="block text-[10px] uppercase tracking-[0.2em] font-bold mb-2" style={{ color: GREY }}>
                    {lx("Requerimientos (opcional)", "Requirements (optional)")}
                  </label>
                  <input id="aurora-notes" type="text" value={rsvpData.dietaryNotes} onChange={(e) => setRsvpData({ ...rsvpData, dietaryNotes: e.target.value })} placeholder={lx("Ej. Acceso sin escaleras", "E.g. Step-free access")} className={field} style={fieldStyle} />
                </div>

                <button
                  type="submit"
                  className="w-full py-4 text-white font-bold text-[11px] uppercase tracking-[0.2em] rounded-xl shadow-lg inline-flex items-center justify-center gap-2 min-h-[52px] transition-transform active:scale-95"
                  style={{ background: BRAND }}
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  {lx("Enviar confirmación por WhatsApp", "Send confirmation via WhatsApp")}
                </button>
              </form>

              {rsvpSubmitted && (
                <div className="mt-5 p-5 rounded-xl border text-center" style={{ background: PAPER_SOFT, borderColor: BRAND }}>
                  <h3 className="font-bold text-base mb-1" style={{ color: INK }}>
                    {lx("Se abrió WhatsApp", "WhatsApp opened")}
                  </h3>
                  <p className="text-xs" style={{ color: GREY }}>
                    {lx(
                      "Tu confirmación quedó redactada en WhatsApp. Envía el mensaje para completarla.",
                      "Your confirmation is written out in WhatsApp. Send the message to complete it."
                    )}
                  </p>
                  <p className="text-[10px] mt-2 opacity-70" style={{ color: GREY }}>
                    {lx("Es una muestra: los datos no se guardan en ningún sistema.", "This is a sample: no data is stored anywhere.")}
                  </p>
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------ MENSAJE FINAL */}
      <section id="cierre" data-seccion="mensaje_final" className="py-24 px-5 pb-32 text-center" style={{ background: INK }}>
        <div className="max-w-2xl mx-auto">
          <Reveal>
            <span className="block w-14 h-1 mx-auto mb-8 rounded-full" style={{ background: TEAL }} aria-hidden="true" />
            <p className="font-sans text-2xl sm:text-4xl font-black tracking-tight text-white leading-snug mb-5">
              {lx("Nos vemos en el Aurora Summit.", "See you at Aurora Summit.")}
            </p>
            <p className="text-sm sm:text-base text-white/65 leading-relaxed">
              {lx(
                "Gracias por ser parte de una comunidad que construye el futuro de la región.",
                "Thank you for being part of a community building the region's future."
              )}
            </p>
            <p className="text-sm font-bold mt-8" style={{ color: TEAL }}>
              Grupo Aurora
            </p>
          </Reveal>
        </div>
      </section>

    </div>
  );
}
