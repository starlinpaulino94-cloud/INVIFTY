import LegalLayout from "./LegalLayout";
import { useLanguage } from "../context/LanguageContext";
import { CONFIG } from "../config";

interface PageProps {
  onBackToHome: () => void;
}

export default function PrivacyPage({ onBackToHome }: PageProps) {
  const { language } = useLanguage();
  const isEs = language === "es";

  return (
    <LegalLayout
      titleEs="Política de Privacidad"
      titleEn="Privacy Policy"
      // Subir esta fecha cada vez que cambie el texto: es lo que declara ante
      // el visitante desde cuándo rige lo que está leyendo.
      updatedEs="Última actualización: Diciembre 2026"
      updatedEn="Last updated: December 2026"
      onBackToHome={onBackToHome}
    >
      {isEs ? (
        <>
          <section>
            <h2>1. Quiénes somos</h2>
            <p>
              Invifty es un estudio de diseño de invitaciones digitales para bodas, 15 años,
              cumpleaños y eventos corporativos. Puedes contactarnos en {CONFIG.supportEmail} o por WhatsApp al{" "}
              {CONFIG.displayPhone}.
            </p>
          </section>

          <section>
            <h2>2. Qué datos recopilamos</h2>
            <ul>
              <li>
                <strong>Formulario de cotización:</strong> el nombre, teléfono y datos del evento que
                escribes en nuestro formulario NO se almacenan en servidores de Invifty. Se usan
                únicamente para redactar el mensaje de WhatsApp que tú mismo decides enviar.
              </li>
              <li>
                <strong>Preferencia de idioma:</strong> guardamos tu idioma elegido (español o inglés)
                en el almacenamiento local de tu navegador. No es una cookie de rastreo y puedes
                borrarla en cualquier momento desde la configuración de tu navegador.
              </li>
              <li>
                <strong>Datos de tu evento:</strong> si contratas una invitación, los datos y fotos
                que nos envíes —por WhatsApp o a través del formulario privado que te enviamos por
                enlace— se usan exclusivamente para diseñar y publicar tu invitación, y se tratan
                con confidencialidad. Se guardan en Invifty Studio, la plataforma donde fabricamos
                las invitaciones: tu nombre, teléfono, correo, los datos del evento, los textos y las
                fotos. Solo el equipo de Invifty y tú, desde tu portal, tienen acceso a ellos.
              </li>
              <li>
                <strong>Confirmaciones de tus invitados:</strong> cuando un invitado confirma su
                asistencia en tu invitación, guardamos su nombre, si asiste, cuántas personas
                van, las respuestas a las preguntas que tú hayas añadido y la nota opcional que deje.
                Las ve el anfitrión y el equipo de Invifty para operar el servicio; no las usamos para
                ningún otro fin ni escribimos a tus invitados.
              </li>
              <li>
                <strong>Visitas a tu invitación:</strong> contamos cuántas veces se abre cada
                invitación para poder informarte. No guardamos la dirección IP ni usamos cookies:
                solo una huella irreversible que permite contar dispositivos distintos dentro de esa
                invitación y que no sirve para identificar a nadie ni seguirlo entre invitaciones.
              </li>
              <li>
                <strong>Dictado por voz:</strong> el formulario de tu evento incluye un botón de
                micrófono opcional para que puedas responder hablando en lugar de escribir. Si lo
                usas, tu navegador pedirá permiso para el micrófono y la transcripción la realiza
                el servicio de voz de tu propio navegador (Google en Chrome, Apple en Safari),
                sujeto a las políticas de privacidad de esos proveedores. Invifty no graba, no
                recibe y no almacena tu audio: únicamente guardamos el texto resultante que queda
                escrito en el formulario, y puedes editarlo o borrarlo antes de enviarlo. Usar el
                dictado es siempre voluntario: puedes escribir con el teclado.
              </li>
            </ul>
          </section>

          <section>
            <h2>3. Servicios de terceros</h2>
            <p>
              La comunicación con nuestro equipo se realiza a través de WhatsApp (Meta Platforms) e
              Instagram, que tienen sus propias políticas de privacidad. Las fuentes tipográficas del
              sitio se cargan desde Google Fonts.
            </p>
            <p>
              Invifty Studio guarda los datos y las fotos del evento en la base de datos y el
              almacenamiento de Supabase, y se publica a través de Vercel. Estos proveedores los
              tratan únicamente para prestarnos el servicio.
            </p>
            <p>
              Para saber cuántas personas visitan el sitio utilizamos Vercel Web Analytics,
              que mide datos agregados sin instalar cookies, y Google Analytics 4 únicamente
              cuando aceptas la analítica en el aviso de privacidad. Podemos medir la página
              visitada, procedencia del enlace, país, dispositivo, navegador y acciones como
              abrir una muestra, seleccionar un plan o pulsar WhatsApp. Nunca enviamos a estas
              herramientas tu nombre, teléfono, mensaje ni la fecha exacta de tu evento.
            </p>
            <p>
              Google Analytics puede utilizar cookies para distinguir sesiones. Puedes aceptar
              o rechazar su uso y cambiar tu decisión desde el botón “Cookies”. Consulta{" "}
              <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noreferrer">
                cómo utiliza Google la información de sitios que usan sus servicios
              </a>.
            </p>
          </section>

          <section>
            <h2>4. Conservación y eliminación</h2>
            <p>
              Las invitaciones publicadas permanecen activas durante el período de validez del plan
              contratado; al vencer, la invitación pública se retira. Conservamos tus datos y fotos
              solo el tiempo necesario para prestar el servicio y atender una posible renovación, y
              los registros de pago el tiempo que exigen las obligaciones fiscales.
            </p>
            <p>
              Puedes solicitar la eliminación anticipada de tu invitación, de tus fotos, de las
              confirmaciones de tus invitados o de cualquier dato que nos hayas compartido
              escribiéndonos a {CONFIG.supportEmail}. Al eliminarlos desaparecen del sistema de
              inmediato; de nuestras copias de seguridad cifradas, que se renuevan semanalmente,
              desaparecen en unas 12 semanas.
            </p>
          </section>

          <section>
            <h2>5. Tus derechos</h2>
            <p>
              Puedes solicitar acceso, corrección o eliminación de tus datos personales en cualquier
              momento. Respondemos todas las solicitudes en un plazo máximo de 30 días.
            </p>
          </section>
        </>
      ) : (
        <>
          <section>
            <h2>1. Who we are</h2>
            <p>
              Invifty is a digital invitation design studio for weddings, quinceañeras, birthdays and
              corporate events. You can reach us at {CONFIG.supportEmail} or on WhatsApp at{" "}
              {CONFIG.displayPhone}.
            </p>
          </section>

          <section>
            <h2>2. What data we collect</h2>
            <ul>
              <li>
                <strong>Quote form:</strong> the name, phone number and event details you type into
                our form are NOT stored on Invifty servers. They are used solely to compose the
                WhatsApp message that you choose to send.
              </li>
              <li>
                <strong>Language preference:</strong> we save your chosen language (Spanish or
                English) in your browser's local storage. It is not a tracking cookie and you can
                clear it anytime from your browser settings.
              </li>
              <li>
                <strong>Your event data:</strong> if you order an invitation, the details and photos
                you send us —via WhatsApp or through the private form we send you by link— are used
                exclusively to design and publish your invitation, and are treated confidentially.
                They are stored in Invifty Studio, the platform where we build the invitations: your
                name, phone number, email, event details, texts and photos. Only the Invifty team and
                you, through your portal, have access to them.
              </li>
              <li>
                <strong>Your guests&rsquo; RSVPs:</strong> when a guest confirms attendance on your
                invitation, we store their name, whether they are attending, how many people are
                coming, the answers to any extra questions you added and the optional note they leave.
                The host and the Invifty team can see them to run the service; we do not use them for
                any other purpose and we do not contact your guests.
              </li>
              <li>
                <strong>Visits to your invitation:</strong> we count how many times each invitation
                is opened so we can report it to you. We do not store the IP address or use cookies:
                only an irreversible fingerprint that lets us count distinct devices within that
                invitation and cannot be used to identify anyone or follow them across invitations.
              </li>
              <li>
                <strong>Voice dictation:</strong> your event form includes an optional microphone
                button so you can answer by speaking instead of typing. If you use it, your browser
                will ask for microphone permission and the transcription is performed by your own
                browser&rsquo;s speech service (Google on Chrome, Apple on Safari), subject to those
                providers&rsquo; privacy policies. Invifty does not record, receive or store your
                audio: we only keep the resulting text that appears in the form, and you can edit or
                delete it before submitting. Dictation is always optional — you can type instead.
              </li>
            </ul>
          </section>

          <section>
            <h2>3. Third-party services</h2>
            <p>
              Communication with our team happens through WhatsApp (Meta Platforms) and Instagram,
              which have their own privacy policies. The site&rsquo;s fonts are loaded from Google Fonts.
            </p>
            <p>
              Invifty Studio stores event data and photos in Supabase&rsquo;s database and storage, and is
              published through Vercel. These providers process them only to provide the service to us.
            </p>
            <p>
              To understand website traffic we use Vercel Web Analytics, which measures aggregate
              data without cookies, and Google Analytics 4 only when you accept analytics in our
              privacy notice. We may measure the page visited, referrer, country, device, browser
              and actions such as opening a demo, selecting a plan or clicking WhatsApp. We never
              send these tools your name, phone number, message or exact event date.
            </p>
            <p>
              Google Analytics may use cookies to distinguish sessions. You can accept or reject
              their use and change your choice through the “Cookies” button. Learn{" "}
              <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noreferrer">
                how Google uses information from sites that use its services
              </a>.
            </p>
          </section>

          <section>
            <h2>4. Retention and deletion</h2>
            <p>
              Published invitations remain active for the validity period of the plan you purchased;
              when it expires, the public invitation is taken down. We keep your data and photos only
              as long as needed to provide the service and handle a possible renewal, and payment
              records for as long as tax obligations require.
            </p>
            <p>
              You can request early removal of your invitation, your photos, your guests&rsquo; RSVPs, or
              any data you shared with us by writing to {CONFIG.supportEmail}. Once deleted, it
              disappears from the system immediately; from our encrypted backups, which rotate
              weekly, it disappears in about 12 weeks.
            </p>
          </section>

          <section>
            <h2>5. Your rights</h2>
            <p>
              You may request access to, correction of, or deletion of your personal data at any
              time. We respond to all requests within 30 days.
            </p>
          </section>
        </>
      )}
    </LegalLayout>
  );
}
