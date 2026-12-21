// Datos del negocio. Se cambian aquí y nada más.
// PROVISIONALES: teléfono, WhatsApp y email
// (ver "Decisiones pendientes" del README).
export const site = {
  name: "Tu Casa en Málaga",
  shortName: "Tu Casa",
  description:
    "Casas, pisos y áticos en venta y en alquiler en Málaga. Te ayudamos a encontrar tu próxima casa.",
  phone: "+34 600 000 000",
  whatsapp: "34600000000", // sin + ni espacios, como pide wa.me
  email: "hola@ejemplo.com",
  city: "Málaga",
  agent: {
    name: "Almudena Blanco Baranguaran",
    role: "Asesora inmobiliaria",
    photo: "/equipo/agente.webp",
  },
} as const;

export function whatsappUrl(text: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function phoneUrl() {
  return `tel:${site.phone.replace(/\s/g, "")}`;
}
