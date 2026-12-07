import { useState, FormEvent } from "react";
import {
  Accessibility,
  ArrowRight,
  Calendar,
  Camera,
  Car,
  Check,
  CheckCircle2,
  Copy,
  Gem,
  MapPin,
  Navigation,
  Scissors,
  Send,
  Sparkles,
  Users,
  Wine,
} from "lucide-react";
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
import { diaYMes, enlaceGoogleCalendar, construirIcs, fechaDeMuestra, partesFecha, sumarDias } from "../utils/fechaMuestra";
import { parseAttendance } from "../utils/rsvp";
import { createRsvpWhatsAppUrl } from "../utils/whatsapp";

interface GrandOpeningDemoProps {
  onBackToHome: () => void;
}

/* Apertura premium: negro absoluto, oro y grafito. */
const BLACK = "#0A0A0A";
const CARBON = "#131313";
const SURFACE = "#1A1A1A";
const GOLD = "#D4AF37";

const PALETTE: DemoPalette = { accent: GOLD, onAccent: BLACK, bar: "#050505" };

const HERO =
  "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&q=80&w=1600";

const GALLERY = [
  "https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?auto=format&fit=crop&q=80&w=900",
  "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&q=80&w=900",
  "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&q=80&w=900",
  "https://images.unsplash.com/photo-1567521464027-f127ff144326?auto=format&fit=crop&q=80&w=900",
];

/* Primer martes a 45 días o más, a las 7:00 PM (hora dominicana). */
const FECHA = fechaDeMuestra({ minDias: 45, diaSemana: 2, hora: "19:00" });

const EVENTO_CALENDARIO = {
  titulo: "Grand Opening — Boutique L'Élite",
  detalle: "Inauguración oficial y fashion showcase de Boutique L'Élite.",
  lugar: "Torre Empresarial Piantini, Santo Domingo",
  inicio: FECHA,
};

const mayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export default function GrandOpeningDemo({ onBackToHome }: GrandOpeningDemoProps) {
  const { language, setLanguage } = useLanguage();
  const isEs = language === "es";
  const lx = (es: string, en: string) => (isEs ? es : en);
  useSectionReveal();

  const targetDate = FECHA.getTime();
  const pf = partesFecha(FECHA, language);
  const fechaHora = isEs
    ? `${mayuscula(pf.diaSemana)} ${pf.dia} de ${mayuscula(pf.mes)}, ${pf.anio} · ${pf.hora12}`
    : `${pf.diaSemana}, ${pf.mes} ${pf.dia}, ${pf.anio} · ${pf.hora12}`;
  const limiteRsvp = sumarDias(FECHA, -11);

  const [copiedAddress, setCopiedAddress] = useState(false);
  const [rsvpData, setRsvpData] = useState<RsvpFormData>({
    fullName: "",
    attendance: "Confirmado",
    guestCount: 1,
    menuPreference: lx("Cóctel VIP de bienvenida", "VIP welcome cocktail"),
    dietaryNotes: "",
    songRequest: "",
  });
  const [companyName, setCompanyName] = useState("");
  const [mediaOutlet, setMediaOutlet] = useState("");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);

  const handleRsvpSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!rsvpData.fullName.trim()) return;

    const payload: RsvpFormData = {
      ...rsvpData,
      dietaryNotes: [
        `${lx("Empresa", "Company")}: ${companyName || "—"}`,
        `${lx("Medio", "Media")}: ${mediaOutlet || "—"}`,
        rsvpData.dietaryNotes ? `${lx("Notas", "Notes")}: ${rsvpData.dietaryNotes}` : "",
      ]
        .filter(Boolean)
        .join(" | "),
    };

    window.open(createRsvpWhatsAppUrl("Grand Opening Boutique L'Élite", payload), "_blank", "noopener,noreferrer");
    setRsvpSubmitted(true);
  };

  const scrollToSection = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  const calendarUrl = () => enlaceGoogleCalendar(EVENTO_CALENDARIO);

  const addToCalendar = () => {
    const blob = new Blob([construirIcs(EVENTO_CALENDARIO)], { type: "text/calendar" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "grand-opening-boutique-lelite.ics";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const copyAddress = () => {
    navigator.clipboard?.writeText("Torre Empresarial Piantini, Av. Gustavo Mejía Ricart, Santo Domingo");
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2500);
  };

  const programme = [
    { time: "7:00 PM", icon: Wine, es: "Alfombra y cóctel de bienvenida", en: "Carpet & welcome cocktail", d_es: "Recepción con prensa y fotografía oficial.", d_en: "Reception with press and official photography." },
    { time: "7:45 PM", icon: Scissors, es: "Corte de cinta oficial", en: "Official ribbon cutting", d_es: "Palabras de la fundadora y apertura de puertas.", d_en: "Words from the founder and doors open." },
    { time: "8:15 PM", icon: Sparkles, es: "Fashion showcase", en: "Fashion showcase", d_es: `Presentación de la colección cápsula ${pf.anio}.`, d_en: `Presentation of the ${pf.anio} capsule collection.` },
    { time: "9:00 PM", icon: Gem, es: "Recorrido privado por la tienda", en: "Private store tour", d_es: "Atención personalizada y primeras compras.", d_en: "Personal styling and first purchases." },
    { time: "10:00 PM", icon: Wine, es: "Brindis de cierre", en: "Closing toast", d_es: "DJ en vivo y after en la terraza.", d_en: "Live DJ and terrace after-party." },
  ];

  const honorGuests = [
    { name: "Sofía Almonte", es: "Fundadora y anfitriona", en: "Founder and host" },
    { name: "Andrés Lora", es: "Director creativo", en: "Creative director" },
    { name: "Marianela Ortiz", es: "Diseñadora invitada de honor", en: "Guest designer of honor" },
    { name: "Carla Pimentel", es: "Maestra de ceremonias", en: "Master of ceremonies" },
  ];

  const notices = [
    {
      icon: Car,
      es: "Valet parking",
      en: "Valet parking",
      d_es: "Valet cortesía de la boutique en la entrada principal, desde las 6:30 PM.",
      d_en: "Complimentary valet at the main entrance from 6:30 PM.",
    },
    {
      icon: Users,
      es: "Aforo limitado",
      en: "Limited capacity",
      d_es: `Recibimos a 120 invitadas. Confirma antes del ${diaYMes(limiteRsvp, "es")} para reservar tu lugar.`,
      d_en: `We are hosting 120 guests. Confirm before ${diaYMes(limiteRsvp, "en")} to reserve your place.`,
    },
    {
      icon: Camera,
      es: "Fotografía y prensa",
      en: "Photography and press",
      d_es: "Habrá cobertura oficial; al entrar aceptas aparecer en las imágenes del evento.",
      d_en: "There will be official coverage; by entering you agree to appear in the event images.",
    },
    {
      icon: Accessibility,
      es: "Acceso sin escaleras",
      en: "Step-free access",
      d_es: "Entrada a nivel de calle. Para otras necesidades escribe al +1 809 555 0187.",
      d_en: "Street-level entrance. For other needs, message +1 809 555 0187.",
    },
  ];

  const field = "w-full px-4 py-3 rounded-xl text-sm text-white placeholder-white/35 focus:outline-none focus-visible:ring-2 transition-colors min-h-[48px]";
  const fieldStyle = { background: BLACK, border: `1px solid ${GOLD}33` };

  const navItems = [
    { id: "inicio", label: lx("Inauguración", "Opening") },
    { id: "historia", label: lx("El evento", "The event") },
    { id: "ubicacion", label: lx("Lugar", "Venue") },
    { id: "agenda", label: lx("Programa", "Programme") },
    { id: "anfitriones", label: lx("Anfitriones", "Hosts") },
    { id: "coleccion", label: lx("Colección", "Collection") },
    { id: "avisos", label: lx("Avisos", "Notices") },
  ];

  return (
    <div className="min-h-screen font-sans relative" style={{ background: BLACK, color: "#EDEDED" }}>
      <DemoTopBar onBackToHome={onBackToHome} sampleName="Grand Opening Boutique L'Élite" isEs={isEs} setLanguage={setLanguage} palette={PALETTE} />
      <DemoSubNav
        items={navItems}
        ctaId="rsvp"
        ctaLabel="RSVP"
        onNavigate={scrollToSection}
        palette={PALETTE}
        background={`${CARBON}E6`}
        ariaLabel={lx("Secciones del evento", "Event sections")}
      />

      {/* ------------------------------------------------------------- PORTADA */}
      <header id="inicio" data-seccion="portada" className="relative min-h-[94vh] flex items-center justify-center text-center px-5 overflow-hidden">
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
          <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-[760px] h-[420px] rounded-full blur-3xl pointer-events-none" style={{ background: `${GOLD}1F` }} />
        </div>

        <div className="relative z-10 max-w-3xl py-20">
          <Reveal from="none">
            <div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.3em] uppercase mb-8 border"
              style={{ color: GOLD, borderColor: `${GOLD}66`, background: `${GOLD}14` }}
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              {lx("Inauguración oficial", "Official opening")}
            </div>
          </Reveal>

          <Reveal delay={120}>
            <h1 className="font-serif text-5xl sm:text-7xl lg:text-8xl font-light text-white mb-3 leading-[1.05]">
              Boutique
              <span className="block italic" style={{ color: GOLD }}>
                L&apos;Élite
              </span>
            </h1>
            <p className="text-[11px] sm:text-sm uppercase tracking-[0.4em] font-semibold" style={{ color: GOLD }}>
              Grand Opening &amp; Fashion Showcase {pf.anio}
            </p>
          </Reveal>

          <Reveal delay={220}>
            <DemoDivider accent={GOLD} />
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.3em] font-semibold my-6 text-white/80">
              {fechaHora}
              <span className="block mt-2 text-white/45 tracking-[0.18em]">Torre Empresarial Piantini · Santo Domingo</span>
            </p>
          </Reveal>

          <Reveal delay={300}>
            <p className="text-base sm:text-lg text-white/70 font-light max-w-xl mx-auto mb-10 leading-relaxed">
              {lx(
                "Una noche de moda, diseño y celebración para inaugurar el espacio que llevábamos años imaginando.",
                "A night of fashion, design and celebration to open the space we spent years imagining."
              )}
            </p>
          </Reveal>

          <Reveal delay={380}>
            <button
              onClick={() => scrollToSection("rsvp")}
              className="px-8 py-4 font-bold text-[11px] uppercase tracking-[0.2em] rounded-xl shadow-lg transition-transform active:scale-95 min-h-[48px] inline-flex items-center justify-center gap-2"
              style={{ background: GOLD, color: BLACK }}
            >
              {lx("Confirmar asistencia", "Confirm attendance")}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </Reveal>
        </div>
      </header>

      {/* ------------------------------------------- CUENTA REGRESIVA + FECHA */}
      <section id="cuenta" data-seccion="cuenta_regresiva" className="py-20 px-5" style={{ background: CARBON }}>
        <div className="max-w-2xl mx-auto text-center">
          <Reveal>
            <DemoSectionTitle eyebrow={lx("Falta poco", "Not long now")} title={lx("Cuenta regresiva", "Countdown")} accent={GOLD} />
          </Reveal>

          <Reveal delay={80}>
            <DemoCountdown
              target={targetDate}
              accent={GOLD}
              cell={`${SURFACE}CC`}
              labels={{ days: lx("Días", "Days"), hours: lx("Horas", "Hours"), minutes: lx("Min", "Min"), seconds: lx("Seg", "Sec") }}
            />
          </Reveal>

          <Reveal delay={160}>
            <div className="flex flex-col sm:flex-row gap-3 justify-center mt-10">
              <a
                href={calendarUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="px-7 py-3.5 font-bold text-[11px] uppercase tracking-[0.2em] rounded-xl transition-transform active:scale-95 min-h-[48px] inline-flex items-center justify-center gap-2"
                style={{ background: GOLD, color: BLACK }}
              >
                <Calendar className="w-4 h-4" aria-hidden="true" />
                {lx("Guardar la fecha · Google Calendar", "Save the date · Google Calendar")}
              </a>
              <button
                onClick={addToCalendar}
                className="px-7 py-3.5 border font-semibold text-[11px] uppercase tracking-[0.2em] rounded-xl transition-colors min-h-[48px] inline-flex items-center justify-center gap-2 hover:bg-white/5"
                style={{ borderColor: `${GOLD}80`, color: GOLD }}
              >
                <Calendar className="w-4 h-4" aria-hidden="true" />
                {lx("Apple / Outlook (.ics)", "Apple / Outlook (.ics)")}
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ----------------------------------------------------------- HISTORIA */}
      <section id="historia" data-seccion="historia" className="py-24 px-5">
        <div className="max-w-2xl mx-auto text-center">
          <Reveal>
            <DemoSectionTitle eyebrow={lx("Sobre el evento", "About the event")} title={lx("Una noche para inaugurar", "A night to open")} accent={GOLD} />
          </Reveal>

          <Reveal delay={100}>
            <div className="p-8 sm:p-10 rounded-3xl border" style={{ background: SURFACE, borderColor: `${GOLD}33` }}>
              <p className="font-serif text-lg sm:text-xl italic text-white/85 leading-relaxed mb-5">
                {lx(
                  "Después de ocho años vistiendo a nuestras clientas desde un pequeño atelier, abrimos las puertas de un espacio pensado para ellas: moda, diseño y atención personalizada bajo un mismo techo. Queremos estrenarlo contigo.",
                  "After eight years dressing our clients from a small atelier, we are opening the doors of a space designed for them: fashion, design and personal service under one roof. We want to open it with you."
                )}
              </p>
              <p className="text-[10px] uppercase tracking-[0.25em] font-semibold" style={{ color: GOLD }}>
                {lx("Sofía Almonte · Fundadora", "Sofía Almonte · Founder")}
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------------ DETALLES */}
      <section id="ubicacion" data-seccion="detalles" className="py-24 px-5" style={{ background: CARBON }}>
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <DemoSectionTitle eyebrow={lx("Dónde y cuándo", "Where and when")} title={lx("Lugar, fecha y hora", "Place, date and time")} accent={GOLD} />
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Reveal from="left">
              <div className="rounded-3xl overflow-hidden border h-full min-h-[320px]" style={{ borderColor: `${GOLD}33` }}>
                <iframe
                  title={lx("Mapa de Torre Empresarial Piantini", "Map of Torre Empresarial Piantini")}
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3783.5!2d-69.93!3d18.47!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sPiantini%2C%20Santo%20Domingo!5e0!3m2!1ses!2sdo!4v1700000000000"
                  className="w-full h-full min-h-[320px] border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </Reveal>

            <Reveal from="right" delay={100}>
              <div className="p-7 rounded-3xl border h-full flex flex-col justify-center" style={{ background: SURFACE, borderColor: `${GOLD}33` }}>
                <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] font-semibold mb-3" style={{ color: GOLD }}>
                  <MapPin className="w-4 h-4" aria-hidden="true" /> {lx("Lugar", "Venue")}
                </div>
                <h3 className="font-serif text-2xl text-white mb-1.5">Torre Empresarial Piantini</h3>
                <p className="text-sm text-white/60 mb-1">{lx("Planta baja · Av. Gustavo Mejía Ricart", "Ground floor · Gustavo Mejía Ricart Ave.")}</p>
                <p className="text-sm font-semibold mb-6" style={{ color: GOLD }}>
                  {fechaHora}
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=Piantini+Santo+Domingo"
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider rounded-xl inline-flex items-center justify-center gap-2 min-h-[48px]"
                    style={{ background: GOLD, color: BLACK }}
                  >
                    <Navigation className="w-4 h-4" aria-hidden="true" /> Google Maps
                  </a>
                  <a
                    href="https://waze.com/ul?q=Piantini%20Santo%20Domingo"
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 px-5 py-3.5 border text-[11px] font-bold uppercase tracking-wider rounded-xl inline-flex items-center justify-center gap-2 min-h-[48px] hover:bg-white/5 transition-colors"
                    style={{ borderColor: `${GOLD}80`, color: GOLD }}
                  >
                    <Navigation className="w-4 h-4" aria-hidden="true" /> Waze
                  </a>
                </div>
                <button
                  onClick={copyAddress}
                  className="mt-3 px-5 py-3 text-[11px] font-semibold uppercase tracking-wider rounded-xl inline-flex items-center justify-center gap-2 min-h-[48px] transition-colors hover:bg-white/5"
                  style={{ color: GOLD }}
                >
                  {copiedAddress ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
                  {copiedAddress ? lx("¡Copiada!", "Copied!") : lx("Copiar dirección", "Copy address")}
                </button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------- CRONOGRAMA */}
      <section id="agenda" data-seccion="cronograma" className="py-24 px-5">
        <div className="max-w-3xl mx-auto">
          <Reveal>
            <DemoSectionTitle eyebrow={lx("La noche", "The night")} title={lx("Programa", "Programme")} accent={GOLD} />
          </Reveal>

          <ol className="space-y-4">
            {programme.map((item, idx) => (
              <li key={item.time}>
                <Reveal delay={idx * 70}>
                  <div className="flex items-start gap-5 p-5 sm:p-6 rounded-2xl border transition-colors hover:border-[#D4AF37]/50" style={{ background: SURFACE, borderColor: `${GOLD}26` }}>
                    <div className="w-12 h-12 shrink-0 rounded-full border flex items-center justify-center" style={{ borderColor: `${GOLD}66`, background: `${GOLD}0F` }}>
                      <item.icon className="w-5 h-5" style={{ color: GOLD }} aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] uppercase tracking-[0.25em] font-bold block mb-1" style={{ color: GOLD }}>
                        {item.time}
                      </span>
                      <h3 className="font-serif text-xl text-white mb-1">{lx(item.es, item.en)}</h3>
                      <p className="text-xs text-white/60 leading-relaxed">{lx(item.d_es, item.d_en)}</p>
                    </div>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ------------------------------------------------------------ PADRINOS */}
      <section id="anfitriones" data-seccion="padrinos" className="py-24 px-5" style={{ background: CARBON }}>
        <div className="max-w-4xl mx-auto">
          <Reveal>
            <DemoSectionTitle eyebrow={lx("Quiénes lo hacen posible", "The people behind it")} title={lx("Anfitriones e invitados de honor", "Hosts and guests of honor")} accent={GOLD} />
          </Reveal>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {honorGuests.map((person, idx) => (
              <Reveal key={person.name} delay={idx * 80}>
                <div className="p-6 rounded-3xl border text-center h-full" style={{ background: SURFACE, borderColor: `${GOLD}33` }}>
                  <span
                    className="w-16 h-16 mx-auto mb-4 rounded-full border-2 flex items-center justify-center font-serif text-xl"
                    style={{ borderColor: `${GOLD}66`, background: `${GOLD}0F`, color: GOLD }}
                    aria-hidden="true"
                  >
                    {person.name
                      .split(" ")
                      .map((w) => w[0])
                      .join("")}
                  </span>
                  <h3 className="font-serif text-lg text-white leading-tight mb-1.5">{person.name}</h3>
                  <p className="text-[10px] uppercase tracking-[0.2em] font-semibold" style={{ color: GOLD }}>
                    {lx(person.es, person.en)}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ GALERÍA */}
      <section id="coleccion" data-seccion="galeria" className="py-24 px-5">
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <DemoSectionTitle eyebrow={lx("Un adelanto", "A preview")} title={lx(`Colección cápsula ${pf.anio}`, `${pf.anio} capsule collection`)} accent={GOLD} />
          </Reveal>
          <Reveal delay={80}>
            <DemoGallery images={GALLERY} accent={GOLD} isEs={isEs} columnsClassName="grid-cols-2 md:grid-cols-4" />
          </Reveal>
        </div>
      </section>

      {/* --------------------------------------------------------------- NOTAS */}
      <section id="avisos" data-seccion="notas" className="py-24 px-5" style={{ background: CARBON }}>
        <div className="max-w-4xl mx-auto">
          <Reveal>
            <DemoSectionTitle eyebrow={lx("Para llegar sin contratiempos", "For a smooth arrival")} title={lx("Avisos para los invitados", "Notices for guests")} accent={GOLD} />
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {notices.map((n, idx) => (
              <Reveal key={n.es} delay={idx * 80}>
                <div className="p-6 rounded-3xl border h-full flex items-start gap-4" style={{ background: SURFACE, borderColor: `${GOLD}33` }}>
                  <span className="w-11 h-11 shrink-0 rounded-full border flex items-center justify-center" style={{ borderColor: `${GOLD}66`, background: `${GOLD}0F` }}>
                    <n.icon className="w-5 h-5" style={{ color: GOLD }} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-serif text-lg text-white mb-1">{lx(n.es, n.en)}</h3>
                    <p className="text-xs text-white/60 leading-relaxed">{lx(n.d_es, n.d_en)}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- ACREDITACIÓN */}
      <section id="rsvp" data-seccion="rsvp" className="py-24 px-5">
        <div className="max-w-xl mx-auto">
          <Reveal>
            <DemoSectionTitle
              eyebrow={lx("Aforo limitado", "Limited capacity")}
              title={lx("Confirma tu asistencia", "Confirm your attendance")}
              accent={GOLD}
            />
          </Reveal>

          <Reveal delay={100}>
            <div className="p-7 sm:p-9 rounded-3xl border-2 shadow-2xl" style={{ background: SURFACE, borderColor: GOLD }}>
              <p className="text-xs text-white/60 text-center mb-7">
                {lx(`Agradecemos confirmar antes del ${diaYMes(limiteRsvp, "es")}`, `Please confirm before ${diaYMes(limiteRsvp, "en")}`)}
              </p>

              <form onSubmit={handleRsvpSubmit} className="space-y-5">
                <div>
                  <label htmlFor="opening-name" className="block text-[10px] uppercase tracking-[0.2em] font-semibold text-white/70 mb-2">
                    {lx("Nombre completo *", "Full name *")}
                  </label>
                  <input id="opening-name" type="text" required value={rsvpData.fullName} onChange={(e) => setRsvpData({ ...rsvpData, fullName: e.target.value })} placeholder={lx("Ej. Patricia de la Cruz", "E.g. Patricia de la Cruz")} className={field} style={fieldStyle} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="opening-company" className="block text-[10px] uppercase tracking-[0.2em] font-semibold text-white/70 mb-2">
                      {lx("Empresa", "Company")}
                    </label>
                    <input id="opening-company" type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder={lx("Ej. Atelier Moda RD", "E.g. Atelier Moda RD")} className={field} style={fieldStyle} />
                  </div>
                  <div>
                    <label htmlFor="opening-media" className="block text-[10px] uppercase tracking-[0.2em] font-semibold text-white/70 mb-2">
                      {lx("Medio o prensa", "Media outlet")}
                    </label>
                    <input id="opening-media" type="text" value={mediaOutlet} onChange={(e) => setMediaOutlet(e.target.value)} placeholder={lx("Ej. Revista Estilos", "E.g. Estilos Magazine")} className={field} style={fieldStyle} />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="opening-attendance" className="block text-[10px] uppercase tracking-[0.2em] font-semibold text-white/70 mb-2">
                      {lx("Asistencia", "Attendance")}
                    </label>
                    <select id="opening-attendance" value={rsvpData.attendance} onChange={(e) => setRsvpData({ ...rsvpData, attendance: parseAttendance(e.target.value) })} className={field} style={fieldStyle}>
                      <option value="Confirmado">{lx("Confirmo mi asistencia", "I confirm my attendance")}</option>
                      <option value="Declina">{lx("No podré asistir", "I can't make it")}</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="opening-guests" className="block text-[10px] uppercase tracking-[0.2em] font-semibold text-white/70 mb-2">
                      {lx("Acompañantes", "Companions")}
                    </label>
                    <select id="opening-guests" value={rsvpData.guestCount} onChange={(e) => setRsvpData({ ...rsvpData, guestCount: Number(e.target.value) })} className={field} style={fieldStyle}>
                      {[1, 2].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="opening-menu" className="block text-[10px] uppercase tracking-[0.2em] font-semibold text-white/70 mb-2">
                    {lx("Preferencia de barra", "Bar preference")}
                  </label>
                  <select id="opening-menu" value={rsvpData.menuPreference} onChange={(e) => setRsvpData({ ...rsvpData, menuPreference: e.target.value })} className={field} style={fieldStyle}>
                    <option>{lx("Cóctel VIP de bienvenida", "VIP welcome cocktail")}</option>
                    <option>{lx("Sin alcohol", "Alcohol-free")}</option>
                    <option>{lx("Opción vegetariana", "Vegetarian option")}</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="opening-notes" className="block text-[10px] uppercase tracking-[0.2em] font-semibold text-white/70 mb-2">
                    {lx("Requerimientos (opcional)", "Requirements (optional)")}
                  </label>
                  <input id="opening-notes" type="text" value={rsvpData.dietaryNotes} onChange={(e) => setRsvpData({ ...rsvpData, dietaryNotes: e.target.value })} placeholder={lx("Ej. Acceso sin escaleras", "E.g. Step-free access")} className={field} style={fieldStyle} />
                </div>

                <button
                  type="submit"
                  className="w-full py-4 font-bold text-[11px] uppercase tracking-[0.2em] rounded-xl shadow-lg inline-flex items-center justify-center gap-2 min-h-[52px] transition-transform active:scale-95"
                  style={{ background: GOLD, color: BLACK }}
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  {lx("Enviar confirmación por WhatsApp", "Send confirmation via WhatsApp")}
                </button>
              </form>

              {rsvpSubmitted && (
                <div className="mt-5 p-5 rounded-2xl border text-center" style={{ background: BLACK, borderColor: GOLD }}>
                  <CheckCircle2 className="w-9 h-9 mx-auto mb-2" style={{ color: GOLD }} aria-hidden="true" />
                  <h3 className="font-serif text-lg text-white mb-1">{lx("Se abrió WhatsApp", "WhatsApp opened")}</h3>
                  <p className="text-xs text-white/70">
                    {lx(
                      "Tu confirmación quedó redactada en WhatsApp. Envía el mensaje para completarla.",
                      "Your confirmation is written out in WhatsApp. Send the message to complete it."
                    )}
                  </p>
                  <p className="text-[10px] text-white/45 mt-2">
                    {lx("Es una muestra: los datos no se guardan en ningún sistema.", "This is a sample: no data is stored anywhere.")}
                  </p>
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------ MENSAJE FINAL */}
      <section id="final" data-seccion="mensaje_final" className="py-24 px-5 pb-32 text-center" style={{ background: CARBON }}>
        <div className="max-w-xl mx-auto">
          <Reveal>
            <Sparkles className="w-7 h-7 mx-auto mb-6" style={{ color: GOLD }} aria-hidden="true" />
            <p className="font-serif text-2xl sm:text-3xl font-light italic text-white/90 leading-relaxed mb-6">
              {lx(
                "«Gracias por acompañarnos en el primer día de esta nueva casa. Esta noche, la moda tiene tu nombre.»",
                "«Thank you for joining us on the first day of this new home. Tonight, fashion has your name.»"
              )}
            </p>
            <DemoDivider accent={GOLD} />
            <p className="text-[11px] uppercase tracking-[0.3em] font-semibold mt-6" style={{ color: GOLD }}>
              {lx("Con cariño, el equipo de Boutique L'Élite", "With love, the Boutique L'Élite team")}
            </p>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
