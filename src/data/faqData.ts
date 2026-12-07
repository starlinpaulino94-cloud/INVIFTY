import { FAQItem } from "../types";

export const FAQ_ITEMS: FAQItem[] = [
  {
    question: {
      es: "1. ¿Cómo se entrega la invitación a mis invitados?",
      en: "1. How is the invitation delivered to my guests?"
    },
    answer: {
      es: "Recibirás un enlace web privado y elegante (ejemplo: invifty.com/boda-camila-lucas) acompañado de una hermosa portada interactiva de presentación. Podrás reenviar este enlace directamente por WhatsApp, correo electrónico o redes sociales con un solo toque.",
      en: "You'll receive a private, elegant web link (e.g. invifty.com/boda-camila-lucas) with a beautiful interactive cover page. You can forward this link directly via WhatsApp, email or social media with a single tap."
    }
  },
  {
    question: {
      es: "2. ¿Cuánto tiempo tarda en estar lista mi invitación?",
      en: "2. How long does it take for my invitation to be ready?"
    },
    answer: {
      es: "El tiempo estándar de entrega es de 3 a 5 días hábiles una vez que nos envías los datos y fotografías de tu evento. El plan A medida, por ser un diseño 100% desde cero, toma de 5 a 7 días hábiles. ¿Lo necesitas antes? Con el extra de Entrega Express lo tienes en 1 o 2 días hábiles.",
      en: "Standard delivery is 3 to 5 business days once you send us your event details and photos. The Custom plan, being a fully bespoke design, takes 5 to 7 business days. Need it sooner? With the Express Delivery add-on you get it in 1 to 2 business days."
    }
  },
  {
    question: {
      es: "3. ¿Cómo confirman asistencia los invitados (RSVP)?",
      en: "3. How do guests confirm attendance (RSVP)?"
    },
    answer: {
      es: "Tus invitados hacen clic en el botón 'Confirmar Asistencia' directamente en la invitación digital. Llenan su nombre, cantidad de acompañantes y preferencias (menú o restricciones). Esa información te llega de inmediato organizadamente a tu WhatsApp o correo.",
      en: "Your guests tap the 'Confirm Attendance' button right on the digital invitation. They fill in their name, number of companions and preferences (menu or dietary restrictions). That information reaches you instantly and neatly organized on your WhatsApp or email."
    }
  },
  {
    question: {
      es: "4. ¿Funciona en cualquier tipo de celular o dispositivo?",
      en: "4. Does it work on any phone or device?"
    },
    answer: {
      es: "¡Sí, al 100%! Nuestras invitaciones están diseñadas y optimizadas bajo estándares web modernos para abrirse al instante en iPhones, Android, tabletas y computadoras, sin necesidad de descargar ninguna aplicación.",
      en: "Yes, 100%! Our invitations are built on modern web standards and open instantly on iPhones, Android phones, tablets and computers — no app download required."
    }
  },
  {
    question: {
      es: "5. ¿Cuáles son las formas de pago disponibles?",
      en: "5. What payment methods are available?"
    },
    // Sólo se anuncian los medios realmente disponibles: PayPal (enlaces de
    // pago de src/services/payments/paypal.ts) y la transferencia bancaria.
    // Tarjetas y Zelle siguen sin ofrecerse: prometer un medio de pago que no existe rompe la venta justo en el momento de cobrar.
    answer: {
      es: "Los planes Esencial, Popular y Premium se pagan en línea con PayPal o por transferencia bancaria en pesos dominicanos. Con PayPal, al terminar el pago pasas directo al formulario para contarnos los datos de tu evento; con transferencia, coordinamos los siguientes pasos por WhatsApp. El plan A medida se cotiza primero por WhatsApp, según lo que necesites.",
      en: "The Essential, Popular and Premium plans can be paid online with PayPal or by bank transfer in Dominican pesos. With PayPal, once you finish paying you go straight to the form to tell us your event details; with a transfer, we coordinate the next steps over WhatsApp. The Custom plan is quoted over WhatsApp first, based on what you need."
    }
  },
  {
    question: {
      es: "6. ¿Puedo realizar cambios después de entregada la invitación?",
      en: "6. Can I make changes after the invitation is delivered?"
    },
    answer: {
      es: "¡Por supuesto! Entendemos que en la organización de eventos surgen imprevistos. Los cambios de hora, lugar, Dress Code o detalles menores son completamente gratuitos antes y durante el día del evento.",
      en: "Of course! We know plans can change while organizing an event. Updates to time, venue, dress code or minor details are completely free before and during the day of your event."
    }
  },
  {
    question: {
      es: "7. ¿Cuántas revisiones de diseño incluye mi plan?",
      en: "7. How many design revisions does my plan include?"
    },
    answer: {
      es: "Cada plan incluye rondas de revisión para ajustar el diseño antes de publicarlo: Esencial incluye 1, Popular 2, Premium 3 y A medida 4. En cada ronda puedes agrupar todos tus comentarios y los aplicamos juntos. Los cambios de datos del evento (hora, lugar, dress code) no cuentan como revisión: esos son siempre gratuitos.",
      en: "Every plan includes revision rounds to fine-tune the design before publishing: Essential includes 1, Popular 2, Premium 3 and Custom 4. In each round you can group all your comments and we apply them together. Event-detail updates (time, venue, dress code) don't count as revisions — those are always free."
    }
  },
  {
    question: {
      es: "8. ¿Qué pasa con mis datos y las fotos que les envío?",
      en: "8. What happens to my data and the photos I send you?"
    },
    answer: {
      es: "Tus datos y fotografías se usan exclusivamente para diseñar y publicar tu invitación, y se tratan con confidencialidad. La invitación es un enlace privado que no se muestra en buscadores, y al vencer tu plan puedes pedir que eliminemos todo el contenido. Los detalles completos están en nuestra Política de Privacidad, disponible al pie de la página.",
      en: "Your details and photos are used exclusively to design and publish your invitation, and are treated confidentially. The invitation is a private link that is not shown in search engines, and when your plan expires you can ask us to delete all the content. Full details are in our Privacy Policy, linked at the bottom of the page."
    }
  }
];
