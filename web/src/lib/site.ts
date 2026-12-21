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

// Dirección pública de la web (sin barra final), para el sitemap y robots.txt.
// Se define en NEXT_PUBLIC_SITE_URL cuando haya dominio; mientras tanto, en Vercel
// se usa la dirección de producción que da el propio Vercel.
export function siteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}
