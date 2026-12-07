import { parseAttendance } from "../utils/rsvp";
import { useState, useEffect, FormEvent } from "react";
import { createDemoWatermarkWhatsAppUrl, createRsvpWhatsAppUrl } from "../utils/whatsapp";
import { RsvpFormData } from "../types";
import { Sparkles, MapPin, Calendar, CalendarPlus, Clock, Gift, CheckCircle2, Volume2, VolumeX, ArrowLeft, Send, PartyPopper, ExternalLink, Copy, Check, Camera, X, Navigation, Globe, Heart, Crown, Info, Car, Baby, BedDouble, Shirt } from "lucide-react";
import quinceImg from "../assets/images/quince_valeria_demo.webp";
import { useLanguage } from "../context/LanguageContext";
import { useSectionReveal } from "../hooks/useSectionReveal";
import {
  fechaDeMuestra,
  partesFecha,
  diaYMes,
  sumarDias,
  enlaceGoogleCalendar,
  urlIcs,
  type EventoCalendario,
} from "../utils/fechaMuestra";

interface CumpleDemoProps {
  onBackToHome: () => void;
}

// Fecha de la muestra: se calcula a partir de hoy para que la cuenta regresiva nunca marque ceros.
const FECHA = fechaDeMuestra({ minDias: 150, diaSemana: 0, hora: "19:00" });
// La misa es a las 7:00 PM; la recepción y fiesta empieza hora y media después, el mismo día.
const FECHA_FIESTA = new Date(FECHA.getTime() + 90 * 60_000);

const EVENTO_CALENDARIO: EventoCalendario = {
  titulo: "15 Años Valeria Sofía",
  detalle: "Celebración de los 15 Años de Valeria Sofía en el Grand Ballroom Hotel Jaragua.",
  lugar: "Hotel Jaragua, Av. George Washington, Santo Domingo",
  inicio: FECHA,
  duracionHoras: 8,
};

export default function CumpleDemo({ onBackToHome }: CumpleDemoProps) {
  const { language, setLanguage, t } = useLanguage();
  useSectionReveal();

  const targetDate = FECHA.getTime();
  const pf = partesFecha(FECHA, language);
  const pfMisa = pf;
  const pfFiesta = partesFecha(FECHA_FIESTA, language);
  const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
  const limiteRsvp = diaYMes(sumarDias(FECHA, -15), language);
  const limiteHotel = diaYMes(sumarDias(FECHA, -19), language);

  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  // La barra de secciones aparece al dejar atrás la portada.
  const [showSectionNav, setShowSectionNav] = useState(false);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowSectionNav(window.scrollY > window.innerHeight * 0.55);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const [audioCtx, setAudioCtx] = useState<AudioContext | null>(null);
  const [copiedAccount, setCopiedAccount] = useState<string | null>(null);
  const [activePhoto, setActivePhoto] = useState<string | null>(null);

  // RSVP Form State
  const [rsvpData, setRsvpData] = useState<RsvpFormData>({
    fullName: "",
    attendance: "Confirmado",
    guestCount: 2,
    menuPreference: "Cena Buffet Internacional",
    dietaryNotes: "",
  });
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);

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

  const toggleAudio = () => {
    if (!isPlayingMusic) {
      try {
        const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5 note
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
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

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedAccount(key);
    setTimeout(() => setCopiedAccount(null), 3000);
  };

  const handleRsvpSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!rsvpData.fullName.trim()) return;

    const url = createRsvpWhatsAppUrl("Mis 15 Años — Valeria Sofía", rsvpData);
    window.open(url, "_blank", "noopener,noreferrer");
    setRsvpSubmitted(true);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const galleryImages = [
    quinceImg,
    "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&q=80&w=800"
  ];

  return (
    <div className="bg-[#120B10] text-[#FBEAF0] min-h-screen font-sans selection:bg-[#E29578]/30 relative pb-20">
      
      {/* Top Floating Watermark Bar */}
      <div className="bg-[#0F1412] text-[#FFF1CB] py-2.5 px-4 sticky top-0 z-50 shadow-md border-b border-[#D4AF37]/30 flex items-center justify-between gap-3 text-xs">
        <button
          onClick={onBackToHome}
          className="flex items-center gap-1.5 text-gray-300 hover:text-[#D4AF37] font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> {t("boda.back")}
        </button>

        {/* Language selector */}
        <div className="flex items-center gap-1 bg-white/10 border border-[#D4AF37]/40 rounded-full p-1 text-[10px] font-semibold">
          <Globe className="w-3.5 h-3.5 text-[#D4AF37] ml-1 mr-0.5" />
          <button
            onClick={() => setLanguage("es")}
            className={`px-2 py-0.5 rounded-full transition-all ${
              language === "es" ? "bg-[#D4AF37] text-black font-bold" : "text-gray-300 hover:text-white"
            }`}
          >
            ES
          </button>
          <span className="text-gray-500 text-[9px]">|</span>
          <button
            onClick={() => setLanguage("en")}
            className={`px-2 py-0.5 rounded-full transition-all ${
              language === "en" ? "bg-[#D4AF37] text-black font-bold" : "text-gray-300 hover:text-white"
            }`}
          >
            EN
          </button>
        </div>

        <a
          href={createDemoWatermarkWhatsAppUrl("Mis 15 Años Valeria")}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden sm:flex bg-[#D4AF37] text-black font-semibold px-4 py-1.5 text-[10px] uppercase tracking-widest items-center gap-1.5 hover:bg-[#F2D06B] transition-colors rounded-full"
        >
          {t("boda.watermark")}
        </a>
      </div>

      {/* Barra de secciones: aparece al dejar la portada, sin separadores sueltos */}
      <nav
        aria-label={language === "es" ? "Secciones de la invitación" : "Invitation sections"}
        className={`fixed top-10 inset-x-0 z-40 bg-[#1E1119]/95 backdrop-blur-md border-b border-[#E29578]/30 py-2.5 overflow-x-auto no-scrollbar transition-all duration-300 ${
          showSectionNav ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-3 pointer-events-none"
        }`}
      >
        <div className="w-max mx-auto px-4 flex items-center gap-1.5 sm:gap-3 text-[11px] uppercase tracking-wider font-semibold whitespace-nowrap text-[#E29578]">
          {[
            { id: "historia", label: language === "es" ? "Mi Historia" : "My Story" },
            { id: "ubicacion", label: language === "es" ? "Lugar" : "Venue" },
            { id: "vestimenta", label: language === "es" ? "Vestimenta" : "Dress Code" },
            { id: "programa", label: language === "es" ? "Programa" : "Schedule" },
            { id: "padrinos", label: language === "es" ? "Corte de Honor" : "Honor Court" },
            { id: "galeria", label: language === "es" ? "Fotos" : "Gallery" },
            { id: "regalos", label: language === "es" ? "Lluvia de Sobres" : "Gifts" },
            { id: "notas", label: language === "es" ? "Avisos" : "Notices" },
          ].map((item) => (
            <button key={item.id} onClick={() => scrollToSection(item.id)} className="hover:text-white transition-colors px-2 py-1.5">
              {item.label}
            </button>
          ))}
          <button onClick={() => scrollToSection("rsvp")} className="bg-[#E29578] text-[#120B10] px-3.5 py-1.5 rounded-full text-[10px] font-bold shadow-sm ml-1">
            RSVP
          </button>
        </div>
      </nav>

      {/* Floating Audio Toggle Widget */}
      <div className="fixed bottom-6 right-5 z-40">
        <button
          onClick={toggleAudio}
          className={`px-4 py-3 rounded-full shadow-2xl flex items-center gap-2.5 transition-all duration-300 border ${
            isPlayingMusic
              ? "bg-[#E29578] text-[#120B10] border-[#E29578] font-bold scale-105"
              : "bg-[#1E1119] text-[#E29578] border-[#E29578]/50 hover:bg-[#2A1823]"
          }`}
          title={isPlayingMusic ? "Pausar música" : "Activar música"}
        >
          {isPlayingMusic ? <Volume2 className="w-5 h-5 animate-pulse" /> : <VolumeX className="w-5 h-5" />}
          <div className="hidden sm:flex flex-col text-left">
            <span className="text-[9px] uppercase tracking-widest font-bold leading-none">
              {isPlayingMusic ? (language === "es" ? "Música de 15 Años" : "Sweet 15 Music") : (language === "es" ? "Música de Fondo" : "Background Music")}
            </span>
            <span className="text-[8px] opacity-80 leading-tight">
              {isPlayingMusic ? "A Thousand Years (Instrumental)" : (language === "es" ? "Haz clic para escuchar" : "Click to play sound")}
            </span>
          </div>
        </button>
      </div>

      {/* PORTADA */}
      <header data-seccion="portada" className="relative min-h-[85vh] flex items-center justify-center text-center px-6 pt-10 pb-32 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={quinceImg}
            alt="Valeria Sofía 15 Años"
            className="w-full h-full object-cover object-center opacity-40 filter scale-105"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#120B10]/80 via-[#120B10]/70 to-[#120B10]"></div>
        </div>

        <div className="relative z-10 max-w-2xl mx-auto space-y-6 pt-12">
          {/* Monograma: una sola línea, centrado en el sello */}
          <div className="w-20 h-20 border-2 border-[#E29578] rounded-full mx-auto flex items-center justify-center bg-black/50 backdrop-blur-md shadow-2xl">
            <span className="flex items-center leading-none whitespace-nowrap text-[#E29578] font-serif text-2xl" aria-label="Valeria Sofía">
              V<span className="mx-1 text-lg opacity-70" aria-hidden="true">·</span>S
            </span>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#E29578]/20 border border-[#E29578]/40 text-[#FFCAD4] text-xs font-bold uppercase tracking-widest">
            <PartyPopper className="w-4 h-4 text-[#E29578]" />
            {language === "es" ? "Mis Quince Años" : "Sweet Fifteen Celebration"}
          </div>

          <h1 className="text-5xl sm:text-7xl font-bold font-serif tracking-tight text-white leading-tight">
            Valeria Sofía
          </h1>

          <div className="w-24 h-[1px] bg-[#E29578] mx-auto opacity-70"></div>

          <p className="font-serif italic text-xl sm:text-2xl text-[#FFCAD4] font-light max-w-lg mx-auto leading-relaxed">
            {language === "es" 
              ? "«15 años de risas, sueños e ilusiones... hoy celebro el inicio de la etapa más hermosa junto a las personas que más amo.»"
              : "«15 years of smiles, dreams, and joy. Today I celebrate the beginning of a beautiful journey surrounded by those I love most.»"}
          </p>


          <div className="pt-4 text-xs uppercase tracking-widest text-gray-300 font-semibold flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
            <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-[#E29578]" /> {language === "es" ? `${cap(pf.diaSemana)}, ${pf.dia} de ${cap(pf.mes)} de ${pf.anio}` : `${pf.diaSemana}, ${cap(pf.mes)} ${pf.dia}, ${pf.anio}`}</span>
            <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-[#E29578]" /> {pf.hora12}</span>
            <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-[#E29578]" /> Hotel Jaragua, Santo Domingo</span>
          </div>
        </div>
      </header>

      {/* CUENTA REGRESIVA + GUARDAR LA FECHA */}
      <section data-seccion="cuenta_regresiva" className="max-w-3xl mx-auto -mt-12 relative z-20 px-4">
        <div className="bg-[#1E1119] border border-[#E29578]/40 rounded-3xl p-6 sm:p-8 shadow-2xl text-center">
          <span className="text-xs uppercase tracking-widest text-[#E29578] font-bold block mb-4">
            {language === "es" ? "CUÁNTO FALTA PARA MI FIESTA DE 15 AÑOS" : "COUNTDOWN TO MY SWEET 15 PARTY"}
          </span>

          <div className="grid grid-cols-4 gap-3 max-w-md mx-auto mb-6">
            <div className="bg-[#120B10] p-3 rounded-2xl border border-[#E29578]/30">
              <span className="block text-2xl sm:text-4xl font-bold text-white">{timeLeft.days}</span>
              <span className="text-[10px] uppercase text-gray-400">{t("boda.days")}</span>
            </div>
            <div className="bg-[#120B10] p-3 rounded-2xl border border-[#E29578]/30">
              <span className="block text-2xl sm:text-4xl font-bold text-white">{timeLeft.hours}</span>
              <span className="text-[10px] uppercase text-gray-400">{t("boda.hours")}</span>
            </div>
            <div className="bg-[#120B10] p-3 rounded-2xl border border-[#E29578]/30">
              <span className="block text-2xl sm:text-4xl font-bold text-white">{timeLeft.minutes}</span>
              <span className="text-[10px] uppercase text-gray-400">{t("boda.minutes")}</span>
            </div>
            <div className="bg-[#120B10] p-3 rounded-2xl border border-[#E29578]/30">
              <span className="block text-2xl sm:text-4xl font-bold text-white">{timeLeft.seconds}</span>
              <span className="text-[10px] uppercase text-gray-400">{t("boda.seconds")}</span>
            </div>
          </div>

          <p className="text-[11px] uppercase tracking-widest text-gray-400 font-bold mb-3">
            {language === "es" ? "Guardar la fecha" : "Save the date"}
          </p>
          <div className="flex flex-col sm:flex-row items-stretch justify-center gap-3">
            <a
              href={enlaceGoogleCalendar(EVENTO_CALENDARIO)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#E29578] text-[#120B10] text-xs font-bold uppercase tracking-wider px-6 py-3 rounded-xl hover:bg-[#FFCAD4] transition-colors shadow-sm"
            >
              <Calendar className="w-4 h-4" /> Google Calendar
            </a>
            <a
              href={urlIcs(EVENTO_CALENDARIO, "valeria-15@invifty.muestra")}
              download="valeria-15-anos.ics"
              className="inline-flex items-center justify-center gap-2 bg-black/60 border border-[#E29578]/50 text-white text-xs font-bold uppercase tracking-wider px-6 py-3 rounded-xl hover:bg-black transition-colors"
            >
              <CalendarPlus className="w-4 h-4 text-[#E29578]" /> Apple / Outlook (.ics)
            </a>
          </div>
        </div>
      </section>

      {/* HISTORIA / MENSAJE DE VALERIA */}
      <section id="historia" data-seccion="historia" className="py-20 px-4 max-w-3xl mx-auto text-center scroll-mt-20">
        <Heart className="w-8 h-8 text-[#E29578] mx-auto mb-3" />
        <span className="text-xs uppercase tracking-widest text-[#E29578] font-bold block mb-1">
          {language === "es" ? "UNAS PALABRAS DE VALERIA" : "A FEW WORDS FROM VALERIA"}
        </span>
        <h2 className="text-3xl font-serif font-bold text-white mb-8">
          {language === "es" ? "Mi Historia" : "My Story"}
        </h2>
        <div className="bg-[#1E1119] p-8 rounded-3xl border border-[#E29578]/30 shadow-xl space-y-4 text-sm text-gray-300 leading-relaxed">
          <p>
            {language === "es"
              ? "Quince años pasan volando. Recuerdo mis primeras clases de ballet, los domingos de dominó con mi abuelo y cada verano en la playa con mis primas. Todo eso me trajo hasta aquí."
              : "Fifteen years fly by. I remember my first ballet classes, Sunday dominoes with my grandfather and every summer at the beach with my cousins. All of it brought me here."}
          </p>
          <p>
            {language === "es"
              ? "Esta noche quiero abrazar a quienes han estado en cada capítulo: mi familia, mis amigas y mis maestros. No imagino esta celebración sin ustedes."
              : "Tonight I want to hug the people who have been in every chapter: my family, my friends and my teachers. I cannot imagine this celebration without you."}
          </p>
          <p className="font-serif italic text-lg text-[#FFCAD4]">— Valeria Sofía</p>
        </div>
      </section>

      {/* LUGAR, FECHA Y HORA */}
      <section id="ubicacion" data-seccion="detalles" className="py-16 px-4 max-w-5xl mx-auto scroll-mt-20">
        <div className="text-center mb-10">
          <MapPin className="w-8 h-8 text-[#E29578] mx-auto mb-3" />
          <span className="text-xs uppercase tracking-widest text-[#E29578] font-bold block mb-1">
            {language === "es" ? "DÓNDE Y CUÁNDO" : "WHERE & WHEN"}
          </span>
          <h2 className="text-3xl font-serif font-bold text-white">
            {language === "es" ? "Lugar, Fecha y Hora" : "Place, Date & Time"}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[
            {
              key: "misa",
              icon: <Heart className="w-7 h-7 text-[#E29578] mb-3" />,
              label: language === "es" ? "Misa de Acción de Gracias" : "Thanksgiving Mass",
              name: language === "es" ? "Parroquia San Judas Tadeo" : "San Judas Tadeo Parish",
              address: "Av. Winston Churchill 120, Santo Domingo",
              when: language === "es" ? `${cap(pfMisa.diaSemana)} ${pfMisa.dia} de ${pfMisa.mes} · ${pfMisa.hora12}` : `${pfMisa.diaSemana}, ${cap(pfMisa.mes)} ${pfMisa.dia} · ${pfMisa.hora12}`,
              maps: "https://maps.google.com/?q=Parroquia+San+Judas+Tadeo+Santo+Domingo",
              waze: "https://waze.com/ul?q=Parroquia+San+Judas+Tadeo+Santo+Domingo",
              embed: false,
            },
            {
              key: "fiesta",
              icon: <PartyPopper className="w-7 h-7 text-[#E29578] mb-3" />,
              label: language === "es" ? "Recepción y Fiesta" : "Reception & Party",
              name: "Grand Ballroom — Hotel Jaragua",
              address: "Av. George Washington, Santo Domingo",
              when: language === "es" ? `${cap(pfFiesta.diaSemana)} ${pfFiesta.dia} de ${pfFiesta.mes} · ${pfFiesta.hora12}` : `${pfFiesta.diaSemana}, ${cap(pfFiesta.mes)} ${pfFiesta.dia} · ${pfFiesta.hora12}`,
              maps: "https://maps.google.com/?q=Renaissance+Santo+Domingo+Jaragua",
              waze: "https://waze.com/ul?q=Hotel+Jaragua+Santo+Domingo",
              embed: true,
            },
          ].map((v) => (
            <div key={v.key} className="bg-[#1E1119] p-6 rounded-3xl border border-[#E29578]/30">
              {v.icon}
              <p className="text-xs text-[#E29578] font-bold uppercase tracking-wider mb-1">{v.label}</p>
              <h3 className="text-xl font-bold text-white mb-1">{v.name}</h3>
              <p className="text-xs text-gray-400 mb-1">{v.address}</p>
              <p className="text-sm text-[#FFCAD4] font-bold mb-4 flex items-center gap-1.5">
                <Clock className="w-4 h-4" /> {v.when}
              </p>

              {v.embed && (
                <div className="rounded-2xl overflow-hidden border border-[#E29578]/30 h-40 mb-4 shadow-inner">
                  <iframe
                    title="Hotel Jaragua Santo Domingo"
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3783.567023326127!2d-69.89736862398273!3d18.45781218262276!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8ea559590e38a2e1%3A0xb351508db86be778!2sRenaissance%20Santo%20Domingo%20Jaragua%20Hotel%20%26%20Casino!5e0!3m2!1ses!2sdo!4v1700000000000!5m2!1ses!2sdo"
                    className="w-full h-full border-0"
                    loading="lazy"
                  ></iframe>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 mb-3">
                <a
                  href={v.maps}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#E29578] text-[#120B10] font-bold text-xs py-3 rounded-xl text-center uppercase tracking-wider flex items-center justify-center gap-1.5 hover:bg-[#FFCAD4] transition-colors"
                >
                  Google Maps <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href={v.waze}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-black/60 border border-[#E29578]/50 text-white font-bold text-xs py-3 rounded-xl text-center uppercase tracking-wider flex items-center justify-center gap-1.5 hover:bg-black transition-colors"
                >
                  Waze <Navigation className="w-3.5 h-3.5 text-[#E29578]" />
                </a>
              </div>
              <button
                onClick={() => copyToClipboard(`${v.name}, ${v.address}`, v.key)}
                className="w-full text-xs text-gray-300 hover:text-white flex items-center justify-center gap-2 py-2"
              >
                {copiedAccount === v.key ? <Check className="w-4 h-4 text-[#E29578]" /> : <Copy className="w-4 h-4 text-[#E29578]" />}
                {copiedAccount === v.key ? (language === "es" ? "¡Dirección copiada!" : "Address copied!") : (language === "es" ? "Copiar dirección" : "Copy address")}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* CÓDIGO DE VESTIMENTA */}
      <section id="vestimenta" data-seccion="dress_code" className="py-16 px-4 max-w-3xl mx-auto scroll-mt-20">
        <div className="bg-[#1E1119] p-6 sm:p-8 rounded-3xl border border-[#E29578]/30 text-center">
          <Shirt className="w-8 h-8 text-[#E29578] mx-auto mb-3" />
          <h2 className="text-3xl font-serif font-bold text-white mb-2">{language === "es" ? "Código de Vestimenta" : "Dress Code"}</h2>
          <p className="text-xs text-[#E29578] font-bold uppercase tracking-wider mb-3">
            {language === "es" ? "Glamour & Elegancia (Etiqueta Formal)" : "Glamour & Elegance (Formal Attire)"}
          </p>
          <p className="text-xs text-gray-300 leading-relaxed mb-6 max-w-md mx-auto">
            {language === "es"
              ? "Te invitamos a lucir espectacular. Traje formal u oscuro para caballeros y vestido de fiesta de gala para las damas."
              : "Gentlemen in formal suits, ladies in evening gala gowns."}
          </p>

          <div className="bg-[#120B10] p-4 rounded-2xl border border-[#E29578]/30 mb-4 max-w-md mx-auto">
            <span className="text-[11px] text-gray-400 block mb-2 font-bold uppercase">
              {language === "es" ? "Paleta de colores sugerida:" : "Suggested color palette:"}
            </span>
            <div className="flex gap-3 justify-center">
              <div className="w-8 h-8 rounded-full bg-[#E29578] border border-white/40 shadow" title="Rose Gold"></div>
              <div className="w-8 h-8 rounded-full bg-[#D4AF37] border border-white/40 shadow" title="Dorado Champagne"></div>
              <div className="w-8 h-8 rounded-full bg-[#E8C5C8] border border-white/40 shadow" title="Rosado Pastel"></div>
              <div className="w-8 h-8 rounded-full bg-[#2A1E29] border border-white/40 shadow" title="Negro Elegante"></div>
            </div>
            <p className="text-[10px] text-gray-400 italic mt-3">
              ⚠️ {language === "es" ? "El color Rose Gold & Esmeralda están reservados para la quinceañera." : "Rose Gold & Emerald are reserved for the birthday girl."}
            </p>
          </div>

          <p className="text-xs text-gray-400 italic">
            {language === "es" ? "¡Prepárate para vivir una noche inolvidable repleta de magia!" : "Get ready for an unforgettable night!"}
          </p>
        </div>
      </section>

      {/* ITINERARIO DE LA FIESTA */}
      <section id="programa" data-seccion="cronograma" className="py-20 px-4 max-w-3xl mx-auto text-center scroll-mt-20">
        <Clock className="w-8 h-8 text-[#E29578] mx-auto mb-3" />
        <span className="text-xs uppercase tracking-widest text-[#E29578] font-bold block mb-1">
          {language === "es" ? "CRONOGRAMA DE LA NOCHE" : "EVENING TIMELINE"}
        </span>
        <h2 className="text-3xl font-serif font-bold text-white mb-8">
          {language === "es" ? "Programa de la Celebración" : "Party Schedule"}
        </h2>

        <div className="space-y-4 text-left">
          {[
            { 
              time: "07:00 PM", 
              title: language === "es" ? "Misa de Acción de Gracias" : "Thanksgiving Mass", 
              detail: language === "es" ? "Parroquia San Judas Tadeo" : "San Judas Tadeo Parish" 
            },
            { 
              time: "08:30 PM", 
              title: language === "es" ? "Recepción de Invitados & Cóctel de Bienvenida" : "Guest Reception & Welcome Cocktails", 
              detail: language === "es" ? "Foyer Grand Ballroom Hotel Jaragua" : "Jaragua Grand Ballroom Foyer" 
            },
            { 
              time: "09:30 PM", 
              title: language === "es" ? "Entrada Triunfal, Vals & Brindis de Honor" : "Grand Entrance, Waltz & Toast", 
              detail: language === "es" ? "Momento emotivo junto a mis padres y padrinos" : "Special waltz with parents & godparents" 
            },
            { 
              time: "10:30 PM", 
              title: language === "es" ? "Cena de Gala & Apertura de la Pista" : "Gala Dinner & Dance Floor Opening", 
              detail: language === "es" ? "Música en vivo, show de luces y DJ en vivo" : "Live music, light show and live DJ" 
            },
            { 
              time: "12:00 AM", 
              title: language === "es" ? "Hora Loca Glamour & Sorpresas" : "Glamour Crazy Hour & Surprises", 
              detail: language === "es" ? "Accesorios, máscaras, luces LED y cotillón" : "Props, masks, LED lights & party favors" 
            }
          ].map((item, idx) => (
            <div key={idx} className="bg-[#1E1119] p-5 rounded-2xl border border-[#E29578]/30 flex items-center gap-4 hover:border-[#E29578] transition-colors">
              <span className="bg-[#E29578] text-[#120B10] text-xs font-bold px-3 py-1.5 rounded-xl shrink-0 font-mono">
                {item.time}
              </span>
              <div>
                <h3 className="font-bold text-white text-base">{item.title}</h3>
                <p className="text-xs text-gray-400 mt-0.5">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CORTE DE HONOR Y PADRINOS */}
      <section id="padrinos" data-seccion="padrinos" className="py-20 px-4 max-w-4xl mx-auto text-center scroll-mt-20">
        <Crown className="w-8 h-8 text-[#E29578] mx-auto mb-3" />
        <span className="text-xs uppercase tracking-widest text-[#E29578] font-bold block mb-1">
          {language === "es" ? "LAS PERSONAS MÁS ESPECIALES" : "THE MOST SPECIAL PEOPLE"}
        </span>
        <h2 className="text-3xl font-serif font-bold text-white mb-8">
          {language === "es" ? "Corte de Honor y Padrinos" : "Honor Court & Godparents"}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
          {[
            { name: "Carmen & Manuel Rivas", role: language === "es" ? "Mis padres" : "My parents", initials: "CM" },
            { name: "Lucía Peña", role: language === "es" ? "Madrina de honor" : "Godmother of honor", initials: "LP" },
            { name: "Andrés Mejía", role: language === "es" ? "Padrino de honor" : "Godfather of honor", initials: "AM" },
            { name: "Mateo Rivas", role: language === "es" ? "Mi hermano · Chambelán de honor" : "My brother · Escort of honor", initials: "MR" },
            { name: "Sofía Gómez", role: language === "es" ? "Mi mejor amiga · Dama de honor" : "My best friend · Maid of honor", initials: "SG" },
            { name: "Camila Fernández", role: language === "es" ? "Mi prima · Dama de honor" : "My cousin · Maid of honor", initials: "CF" },
          ].map((p) => (
            <div key={p.name} className="bg-[#1E1119] p-5 rounded-2xl border border-[#E29578]/30 flex items-center gap-4">
              <span className="w-12 h-12 shrink-0 rounded-full border border-[#E29578] bg-black/40 flex items-center justify-center text-[#E29578] font-serif font-bold text-sm" aria-hidden="true">
                {p.initials}
              </span>
              <div>
                <h3 className="font-bold text-white text-base">{p.name}</h3>
                <p className="text-xs text-[#FFCAD4] mt-0.5">{p.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* GALERÍA DE FOTOS DE VALERIA */}
      <section id="galeria" data-seccion="galeria" className="py-20 px-4 max-w-5xl mx-auto text-center scroll-mt-20">
        <Camera className="w-8 h-8 text-[#E29578] mx-auto mb-3" />
        <span className="text-xs uppercase tracking-widest text-[#E29578] font-bold block mb-1">
          {language === "es" ? "SESIÓN DE FOTOS DE QUINCE" : "PHOTO SHOOT GALLERY"}
        </span>
        <h2 className="text-3xl font-serif font-bold text-white mb-8">
          {language === "es" ? "Sesión Fotográfica" : "Valeria's Photo Gallery"}
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {galleryImages.map((img, idx) => (
            <div
              key={idx}
              onClick={() => setActivePhoto(img)}
              className="relative h-60 rounded-2xl overflow-hidden cursor-pointer group border border-[#E29578]/30 shadow-md"
            >
              <img
                src={img}
                alt={`Valeria 15 años foto ${idx + 1}`}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
              />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="text-white text-xs font-bold bg-black/70 px-4 py-2 rounded-full border border-white/30 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#E29578]" /> {language === "es" ? "Ampliar Foto" : "Enlarge Photo"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* LIGHTBOX MODAL */}
      {activePhoto && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 backdrop-blur-md">
          <button
            onClick={() => setActivePhoto(null)}
            className="absolute top-6 right-6 text-white hover:text-[#E29578] p-2"
          >
            <X className="w-8 h-8" />
          </button>
          <img
            src={activePhoto}
            alt="Foto ampliada"
            className="max-w-full max-h-[85vh] rounded-2xl object-contain border border-[#E29578]"
            referrerPolicy="no-referrer"
          />
        </div>
      )}

      {/* LLUVIA DE SOBRES / MESA DE REGALOS */}
      <section id="regalos" data-seccion="regalos" className="py-16 px-4 max-w-3xl mx-auto text-center scroll-mt-20">
        <div className="bg-[#1E1119] p-8 rounded-3xl border border-[#E29578]/40 shadow-xl">
          <Gift className="w-8 h-8 text-[#E29578] mx-auto mb-3" />
          <h2 className="text-3xl font-serif font-bold text-white mb-3">
            {language === "es" ? "Lluvia de Sobres" : "Gift Registry & Cash Envelope"}
          </h2>
          <p className="text-xs text-gray-300 max-w-lg mx-auto mb-8 leading-relaxed">
            {language === "es" 
              ? "Tu presencia es mi mayor regalo. Si deseas hacerme un detalle especial, contaremos con buzón de lluvia de sobres el día del evento o puedes realizar una transferencia:"
              : "Your presence is my greatest gift. If you wish to give a present, cash envelope box will be available at the venue or via direct transfer:"}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
            <div className="bg-[#120B10] p-5 rounded-2xl border border-[#E29578]/30">
              <span className="text-[10px] font-bold text-[#E29578] uppercase tracking-widest block mb-1">Banco Popular R.D.</span>
              <p className="text-sm font-bold text-white">{language === "es" ? "Cuenta de Ahorros" : "Savings Account"}</p>
              <p className="text-xs text-gray-400 font-mono my-2">912-384019-2</p>
              <p className="text-[11px] text-gray-400 mb-3">{language === "es" ? "A nombre de: Valeria Sofía Rivas" : "Account Holder: Valeria Sofía Rivas"}</p>
              
              <button
                onClick={() => copyToClipboard("9123840192", "popular")}
                className="w-full bg-[#E29578] text-[#120B10] font-bold text-xs py-2.5 rounded-xl flex items-center justify-center gap-2 hover:bg-[#FFCAD4] transition-colors"
              >
                {copiedAccount === "popular" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copiedAccount === "popular" ? (language === "es" ? "¡Número Copiado!" : "Copied!") : (language === "es" ? "Copiar Cuenta Bancaria" : "Copy Account Number")}
              </button>
            </div>

            <div className="bg-[#120B10] p-5 rounded-2xl border border-[#E29578]/30">
              <span className="text-[10px] font-bold text-[#E29578] uppercase tracking-widest block mb-1">Zelle (USD)</span>
              <p className="text-sm font-bold text-white">{language === "es" ? "Transferencia Directa" : "Direct Transfer"}</p>
              <p className="text-xs text-gray-400 font-mono my-2">valeria15anos@gmail.com</p>
              <p className="text-[11px] text-gray-400 mb-3">{language === "es" ? "A nombre de: Carmen Rivas (Madre)" : "Account Holder: Carmen Rivas (Mother)"}</p>
              
              <button
                onClick={() => copyToClipboard("valeria15anos@gmail.com", "zelle")}
                className="w-full bg-black border border-[#E29578]/50 text-white font-bold text-xs py-2.5 rounded-xl flex items-center justify-center gap-2 hover:bg-[#1E1119] transition-colors"
              >
                {copiedAccount === "zelle" ? <Check className="w-4 h-4 text-[#E29578]" /> : <Copy className="w-4 h-4 text-[#E29578]" />}
                {copiedAccount === "zelle" ? (language === "es" ? "¡Correo Copiado!" : "Copied!") : (language === "es" ? "Copiar Correo Zelle" : "Copy Zelle Email")}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* AVISOS PARA LOS INVITADOS */}
      <section id="notas" data-seccion="notas" className="py-16 px-4 max-w-4xl mx-auto scroll-mt-20">
        <div className="text-center mb-8">
          <Info className="w-8 h-8 text-[#E29578] mx-auto mb-3" />
          <span className="text-xs uppercase tracking-widest text-[#E29578] font-bold block mb-1">
            {language === "es" ? "PARA QUE TODO SALGA PERFECTO" : "TO MAKE IT PERFECT"}
          </span>
          <h2 className="text-3xl font-serif font-bold text-white">
            {language === "es" ? "Avisos para los Invitados" : "Notices for Guests"}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            {
              icon: <Car className="w-5 h-5 text-[#E29578]" />,
              title: language === "es" ? "Parqueo" : "Parking",
              text: language === "es"
                ? "El hotel ofrece valet parking sin costo para los invitados. Presenta esta invitación al llegar."
                : "The hotel offers complimentary valet parking for guests. Show this invitation on arrival.",
            },
            {
              icon: <Baby className="w-5 h-5 text-[#E29578]" />,
              title: language === "es" ? "Niños" : "Children",
              text: language === "es"
                ? "Los niños son bienvenidos hasta las 10:30 PM. Habrá menú infantil y un rincón con una cuidadora."
                : "Children are welcome until 10:30 PM. A kids' menu and a supervised play corner will be available.",
            },
            {
              icon: <BedDouble className="w-5 h-5 text-[#E29578]" />,
              title: language === "es" ? "Hospedaje" : "Lodging",
              text: language === "es"
                ? `Tarifa especial para invitados en el Hotel Jaragua. Reserva antes del ${limiteHotel} mencionando «Valeria 15».`
                : `Special guest rate at Hotel Jaragua. Book before ${limiteHotel} mentioning “Valeria 15”.`,
            },
            {
              icon: <Clock className="w-5 h-5 text-[#E29578]" />,
              title: language === "es" ? "Puntualidad" : "Punctuality",
              text: language === "es"
                ? `La misa comienza puntual a las ${pf.hora12}. Te pedimos llegar 15 minutos antes.`
                : `Mass starts sharp at ${pf.hora12}. Please arrive 15 minutes early.`,
            },
          ].map((n) => (
            <div key={n.title} className="bg-[#1E1119] p-5 rounded-2xl border border-[#E29578]/30">
              <div className="flex items-center gap-2 mb-2">
                {n.icon}
                <h3 className="font-bold text-white text-sm uppercase tracking-wider">{n.title}</h3>
              </div>
              <p className="text-xs text-gray-300 leading-relaxed">{n.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* RSVP FORM */}
      <section id="rsvp" data-seccion="rsvp" className="py-20 px-4 bg-[#1E1119] border-t border-[#E29578]/30 scroll-mt-20">
        <div className="max-w-2xl mx-auto text-center">
          <span className="text-xs uppercase tracking-widest text-[#E29578] font-bold block mb-1">
            {language === "es" ? "CONFIRMA TU ASISTENCIA" : "CONFIRM YOUR ATTENDANCE"}
          </span>
          <h2 className="text-3xl font-serif font-bold text-white mb-2">
            {language === "es" ? "Confirmación de Asistencia (RSVP)" : "RSVP"}
          </h2>
          <p className="text-xs text-gray-300 mb-8">{language === "es" ? `Por favor confirma tu presencia antes del ${limiteRsvp}.` : `Please confirm by ${limiteRsvp}.`}</p>

          {rsvpSubmitted ? (
            <div className="bg-[#120B10] border border-[#E29578] p-8 rounded-3xl">
              <CheckCircle2 className="w-12 h-12 text-[#E29578] mx-auto mb-3" />
              <h3 className="font-bold text-xl text-white mb-1">{language === "es" ? "Se abrió WhatsApp" : "WhatsApp opened"}</h3>
              {/* Esta muestra no tiene backend: sólo redacta el mensaje. Decir
                  "hemos registrado tu respuesta" sería falso. */}
              <p className="text-xs text-gray-300">
                {language === "es"
                  ? "Tu confirmación quedó redactada en WhatsApp. Envía el mensaje para completarla."
                  : "Your RSVP is written out in WhatsApp. Send the message to complete it."}
              </p>
              <p className="text-[10px] text-gray-400 mt-2">
                {language === "es"
                  ? "Es una muestra: los datos no se guardan en ningún sistema."
                  : "This is a sample: no data is stored anywhere."}
              </p>
            </div>
          ) : (
            <form onSubmit={handleRsvpSubmit} className="bg-[#120B10] p-6 sm:p-8 rounded-3xl border border-[#E29578]/30 text-left space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-300 mb-1">{language === "es" ? "Nombre Completo del Invitado *" : "Full Guest Name *"}</label>
                <input
                  type="text"
                  required
                  value={rsvpData.fullName}
                  onChange={(e) => setRsvpData({ ...rsvpData, fullName: e.target.value })}
                  placeholder="Ej. Familia Gómez Rivas"
                  className="w-full bg-[#1E1119] border border-[#E29578]/30 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-[#E29578]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-300 mb-1">{language === "es" ? "Asistencia" : "Attendance"}</label>
                  <select
                    value={rsvpData.attendance}
                    onChange={(e) => setRsvpData({ ...rsvpData, attendance: parseAttendance(e.target.value) })}
                    className="w-full bg-[#1E1119] border border-[#E29578]/30 rounded-xl p-3 text-sm text-white focus:outline-none"
                  >
                    <option value="Confirmado">{language === "es" ? "✅ Sí, asistiré con gusto" : "✅ Yes, I will attend"}</option>
                    <option value="Declina">{language === "es" ? "❌ Lamentablemente no podré asistir" : "❌ Regretfully cannot attend"}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-gray-300 mb-1">{language === "es" ? "Personas" : "Guests"}</label>
                  <select
                    value={rsvpData.guestCount}
                    onChange={(e) => setRsvpData({ ...rsvpData, guestCount: Number(e.target.value) })}
                    className="w-full bg-[#1E1119] border border-[#E29578]/30 rounded-xl p-3 text-sm text-white focus:outline-none"
                  >
                    <option value={1}>{language === "es" ? "1 persona" : "1 guest"}</option>
                    <option value={2}>{language === "es" ? "2 personas (con acompañante)" : "2 guests (+1)"}</option>
                    <option value={3}>{language === "es" ? "3 personas" : "3 guests"}</option>
                    <option value={4}>{language === "es" ? "4 personas (familia)" : "4 guests (family)"}</option>
                  </select>
                </div>
              </div>

              {/* Menú y alergias: el mensaje de WhatsApp ya enviaba una preferencia
                  de menú fija que la invitada nunca llegaba a elegir. */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="valeria-menu" className="block text-xs font-bold uppercase text-gray-300 mb-1">
                    {language === "es" ? "Preferencia de menú" : "Menu preference"}
                  </label>
                  <select
                    id="valeria-menu"
                    value={rsvpData.menuPreference}
                    onChange={(e) => setRsvpData({ ...rsvpData, menuPreference: e.target.value })}
                    className="w-full bg-[#1E1119] border border-[#E29578]/30 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-[#E29578] min-h-[48px]"
                  >
                    <option>{language === "es" ? "Cena buffet internacional" : "International buffet"}</option>
                    <option>{language === "es" ? "Opción vegetariana" : "Vegetarian option"}</option>
                    <option>{language === "es" ? "Menú infantil" : "Children's menu"}</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="valeria-notas" className="block text-xs font-bold uppercase text-gray-300 mb-1">
                    {language === "es" ? "Alergias o notas" : "Allergies or notes"}
                  </label>
                  <input
                    id="valeria-notas"
                    type="text"
                    value={rsvpData.dietaryNotes || ""}
                    onChange={(e) => setRsvpData({ ...rsvpData, dietaryNotes: e.target.value })}
                    placeholder={language === "es" ? "Ej. Sin lactosa" : "E.g. Lactose free"}
                    className="w-full bg-[#1E1119] border border-[#E29578]/30 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-[#E29578] min-h-[48px]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-[#E29578] text-[#120B10] font-bold text-xs uppercase py-3.5 rounded-xl flex items-center justify-center gap-2 hover:bg-[#FFCAD4] transition-colors shadow-lg"
              >
                <Send className="w-4 h-4" />
                {language === "es" ? "Confirmar por WhatsApp" : "Confirm via WhatsApp"}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* MENSAJE FINAL */}
      <section data-seccion="mensaje_final" className="py-20 px-4 max-w-2xl mx-auto text-center">
        <Heart className="w-8 h-8 text-[#E29578] mx-auto mb-4" />
        <p className="font-serif italic text-2xl text-[#FFCAD4] leading-relaxed mb-4">
          {language === "es"
            ? "Gracias por ser parte de mi historia. Te espero para brillar juntos esta noche."
            : "Thank you for being part of my story. I can’t wait to shine with you tonight."}
        </p>
        <p className="text-sm text-gray-400">— Valeria Sofía</p>
      </section>

      {/* WATERMARK FOOTER */}
      <footer className="bg-[#0B0709] py-8 text-center border-t border-[#E29578]/20">
        <a
          href={createDemoWatermarkWhatsAppUrl("Mis 15 Años Valeria")}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#E29578] hover:underline"
        >
          ◆ {language === "es" ? "Diseñado por Invifty — Solicitud de invitaciones digitales para eventos" : "Designed by Invifty — Digital Event Invitations"}
        </a>
      </footer>

    </div>
  );
}