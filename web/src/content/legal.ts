import { site } from "@/lib/site";

// Textos de las páginas legales. BORRADOR: no es asesoramiento legal, hay que
// revisarlo con un gestor o abogado antes de publicar (ver README, "Requisitos legales").
// Los datos del titular salen de `site.legal`.

export const legalDocs = ["aviso-legal", "privacidad", "cookies"] as const;
export type LegalDoc = (typeof legalDocs)[number];

type Section = { heading: string; paragraphs: string[] };
type Doc = { title: string; description: string; sections: Section[] };

const { legal } = site;

const es: Record<LegalDoc, Doc> = {
  "aviso-legal": {
    title: "Aviso legal",
    description: `Datos del titular y condiciones de uso de ${site.name}.`,
    sections: [
      {
        heading: "Titular del sitio web",
        paragraphs: [
          `En cumplimiento de la Ley 34/2002 de Servicios de la Sociedad de la Información y de Comercio Electrónico (LSSI), se informa de que este sitio web pertenece a:`,
          `Titular: ${legal.owner}. NIF/CIF: ${legal.taxId}. Domicilio: ${legal.address}. Correo electrónico: ${site.email}. Teléfono: ${site.phone}.`,
          `Datos registrales: ${legal.registry}.`,
        ],
      },
      {
        heading: "Objeto",
        paragraphs: [
          `${site.name} es una web de intermediación inmobiliaria: muestra casas y pisos en venta y en alquiler y permite contactar con la agencia. La información de cada inmueble es orientativa y puede cambiar sin previo aviso; no constituye una oferta vinculante hasta que se formalice por escrito.`,
        ],
      },
      {
        heading: "Condiciones de uso",
        paragraphs: [
          "Quien use esta web se compromete a hacerlo de forma lícita y a no dañar su funcionamiento ni intentar acceder a zonas restringidas, como el panel de administración. Los formularios deben rellenarse con datos veraces.",
        ],
      },
      {
        heading: "Propiedad intelectual",
        paragraphs: [
          `Los textos, el diseño, el logotipo y las fotografías de esta web pertenecen a ${legal.owner} o se usan con permiso de sus autores. No se pueden copiar, distribuir ni transformar sin autorización previa.`,
        ],
      },
      {
        heading: "Enlaces y responsabilidad",
        paragraphs: [
          "Esta web puede enlazar a páginas de terceros (por ejemplo, WhatsApp). No nos hacemos responsables de su contenido ni de sus políticas. Tampoco garantizamos que el servicio esté siempre disponible y sin errores.",
        ],
      },
      {
        heading: "Ley aplicable",
        paragraphs: [
          "Este aviso se rige por la legislación española. Para cualquier conflicto, y salvo que la ley disponga otra cosa para los consumidores, serán competentes los juzgados y tribunales del domicilio del titular.",
        ],
      },
    ],
  },
  privacidad: {
    title: "Política de privacidad",
    description: `Cómo trata ${site.name} tus datos personales.`,
    sections: [
      {
        heading: "Responsable del tratamiento",
        paragraphs: [
          `${legal.owner}, NIF/CIF ${legal.taxId}, con domicilio en ${legal.address}. Contacto para temas de privacidad: ${site.email}.`,
        ],
      },
      {
        heading: "Qué datos recogemos y para qué",
        paragraphs: [
          "Formulario de consulta: tu nombre, email, teléfono (opcional), el mensaje y, si lo marcas, que prefieres una llamada. Los usamos para responder a tu consulta. Base legal: tu consentimiento (art. 6.1.a del RGPD), que das al marcar la casilla.",
          "Formulario de opiniones: tu nombre, tu valoración, el texto de tu opinión y, opcionalmente, tu email. El nombre y el texto se publican en la web una vez revisados; el email no se publica y solo lo usamos para comprobar que eres cliente. Base legal: tu consentimiento.",
          "Reserva de una vivienda: si reservas una casa, guardamos tu nombre, contacto, la señal entregada y la fecha para gestionar la operación. Base legal: la ejecución del contrato o de las medidas previas a él (art. 6.1.b) y nuestras obligaciones legales (art. 6.1.c).",
          "Datos técnicos: al visitar la web los servidores pueden registrar datos como la dirección IP y la fecha de la visita, solo por seguridad y funcionamiento.",
        ],
      },
      {
        heading: "Cuánto tiempo los conservamos",
        paragraphs: [
          "Los datos de consultas y opiniones se conservan mientras sean necesarios para atenderlos y, después, bloqueados durante los plazos de prescripción legal. Puedes pedir que los borremos antes. Los datos de reservas se conservan el tiempo que exijan las obligaciones legales y fiscales.",
        ],
      },
      {
        heading: "A quién se los comunicamos",
        paragraphs: [
          "No vendemos tus datos. Para que la web funcione usamos proveedores que los tratan por encargo nuestro: Supabase (base de datos y almacenamiento de imágenes) y Vercel (alojamiento de la web). Pueden tratar datos fuera del Espacio Económico Europeo con las garantías previstas en el RGPD, como las cláusulas contractuales tipo. Solo comunicaremos datos a terceros si una ley nos obliga.",
        ],
      },
      {
        heading: "Tus derechos",
        paragraphs: [
          `Puedes ejercer los derechos de acceso, rectificación, supresión, oposición, limitación del tratamiento y portabilidad escribiendo a ${site.email}, indicando qué quieres y desde qué email nos escribiste. Puedes retirar tu consentimiento cuando quieras.`,
          "Si crees que no tratamos bien tus datos, puedes presentar una reclamación ante la Agencia Española de Protección de Datos (www.aepd.es).",
        ],
      },
    ],
  },
  cookies: {
    title: "Política de cookies",
    description: `Qué cookies usa ${site.name}.`,
    sections: [
      {
        heading: "Qué son las cookies",
        paragraphs: [
          "Las cookies son pequeños archivos que una web guarda en tu navegador para recordar información.",
        ],
      },
      {
        heading: "Cookies que usa esta web",
        paragraphs: [
          "Solo usamos cookies técnicas, necesarias para que la web funcione. No usamos cookies de publicidad, análisis ni seguimiento, por eso no mostramos un banner de consentimiento.",
          "Idioma (NEXT_LOCALE): recuerda si prefieres la web en español o en inglés. Dura hasta un año.",
          "Sesión del panel (empiezan por sb-): solo se crean si el administrador inicia sesión en el panel interno. Los visitantes normales no las reciben.",
        ],
      },
      {
        heading: "Cómo gestionarlas",
        paragraphs: [
          "Puedes borrar o bloquear las cookies desde los ajustes de tu navegador. Si bloqueas las de idioma, la web seguirá funcionando, pero no recordará tu elección.",
        ],
      },
      {
        heading: "Cambios",
        paragraphs: [
          "Si en el futuro añadimos herramientas de análisis o mapas de terceros que usen cookies, actualizaremos esta política y te pediremos permiso antes, con opción de rechazar.",
        ],
      },
    ],
  },
};

const en: Record<LegalDoc, Doc> = {
  "aviso-legal": {
    title: "Legal notice",
    description: `Owner details and terms of use of ${site.name}.`,
    sections: [
      {
        heading: "Website owner",
        paragraphs: [
          "In compliance with Spanish Law 34/2002 on Information Society Services (LSSI), this website is owned by:",
          `Owner: ${legal.owner}. Tax ID: ${legal.taxId}. Address: ${legal.address}. Email: ${site.email}. Phone: ${site.phone}.`,
          `Registry details: ${legal.registry}.`,
        ],
      },
      {
        heading: "Purpose",
        paragraphs: [
          `${site.name} is a real estate agency website: it shows houses and flats for sale and for rent and lets you contact the agency. Information about each property is indicative and may change without notice; it is not a binding offer until it is agreed in writing.`,
        ],
      },
      {
        heading: "Terms of use",
        paragraphs: [
          "By using this website you agree to do so lawfully, not to harm its operation and not to try to access restricted areas such as the admin panel. Forms must be filled in with truthful information.",
        ],
      },
      {
        heading: "Intellectual property",
        paragraphs: [
          `The texts, design, logo and photographs on this website belong to ${legal.owner} or are used with their authors' permission. They may not be copied, distributed or modified without prior authorisation.`,
        ],
      },
      {
        heading: "Links and liability",
        paragraphs: [
          "This website may link to third-party sites (for example, WhatsApp). We are not responsible for their content or policies. We also do not guarantee that the service will always be available and error-free.",
        ],
      },
      {
        heading: "Governing law",
        paragraphs: [
          "This notice is governed by Spanish law. For any dispute, and unless the law provides otherwise for consumers, the courts of the owner's address will have jurisdiction.",
        ],
      },
    ],
  },
  privacidad: {
    title: "Privacy policy",
    description: `How ${site.name} handles your personal data.`,
    sections: [
      {
        heading: "Data controller",
        paragraphs: [
          `${legal.owner}, tax ID ${legal.taxId}, address: ${legal.address}. Privacy contact: ${site.email}.`,
        ],
      },
      {
        heading: "What data we collect and why",
        paragraphs: [
          "Enquiry form: your name, email, phone (optional), your message and, if you tick it, that you prefer a call. We use it to reply to your enquiry. Legal basis: your consent (art. 6.1.a GDPR), given by ticking the box.",
          "Reviews form: your name, your rating, the text of your review and, optionally, your email. Your name and text are published on the website once reviewed; your email is not published and is only used to check that you are a client. Legal basis: your consent.",
          "Property reservation: if you reserve a property we store your name, contact details, the deposit paid and the date to manage the transaction. Legal basis: performance of a contract or pre-contractual steps (art. 6.1.b) and our legal obligations (art. 6.1.c).",
          "Technical data: when you visit the website, our servers may log data such as your IP address and the time of the visit, only for security and operation.",
        ],
      },
      {
        heading: "How long we keep it",
        paragraphs: [
          "Enquiry and review data is kept for as long as needed to handle it and, afterwards, blocked for the legal limitation periods. You can ask us to delete it sooner. Reservation data is kept for as long as legal and tax obligations require.",
        ],
      },
      {
        heading: "Who we share it with",
        paragraphs: [
          "We do not sell your data. To run the website we use providers that process it on our behalf: Supabase (database and image storage) and Vercel (website hosting). They may process data outside the European Economic Area under the safeguards required by the GDPR, such as standard contractual clauses. We only share data with third parties if the law requires it.",
        ],
      },
      {
        heading: "Your rights",
        paragraphs: [
          `You can exercise your rights of access, rectification, erasure, objection, restriction and portability by writing to ${site.email}, saying what you want and which email address you used. You can withdraw your consent at any time.`,
          "If you think we are not handling your data properly, you can lodge a complaint with the Spanish Data Protection Agency (www.aepd.es).",
        ],
      },
    ],
  },
  cookies: {
    title: "Cookie policy",
    description: `Which cookies ${site.name} uses.`,
    sections: [
      {
        heading: "What cookies are",
        paragraphs: [
          "Cookies are small files that a website stores in your browser to remember information.",
        ],
      },
      {
        heading: "Cookies used on this website",
        paragraphs: [
          "We only use technical cookies, which are necessary for the website to work. We do not use advertising, analytics or tracking cookies, which is why we do not show a consent banner.",
          "Language (NEXT_LOCALE): remembers whether you prefer the website in Spanish or English. It lasts up to a year.",
          "Panel session (names starting with sb-): only created if the administrator signs in to the internal panel. Regular visitors do not receive them.",
        ],
      },
      {
        heading: "How to manage them",
        paragraphs: [
          "You can delete or block cookies in your browser settings. If you block the language cookie the website will still work, but it will not remember your choice.",
        ],
      },
      {
        heading: "Changes",
        paragraphs: [
          "If in future we add analytics tools or third-party maps that use cookies, we will update this policy and ask for your permission first, with the option to refuse.",
        ],
      },
    ],
  },
};

export function getLegalDoc(doc: string, locale: string): Doc | null {
  if (!(legalDocs as readonly string[]).includes(doc)) return null;
  return (locale === "en" ? en : es)[doc as LegalDoc];
}
