import { z } from "zod";

// Mensajes de error por defecto en español (por si alguno no tiene texto propio).
z.config(z.locales.es());

// Un único esquema para el formulario del panel (navegador) y para las
// acciones de servidor: las mismas reglas en los dos sitios.

export const statusValues = ["draft", "published", "reserved", "sold"] as const;
export const energyValues = ["A", "B", "C", "D", "E", "F", "G"] as const;

export const statusLabel: Record<(typeof statusValues)[number], string> = {
  draft: "Borrador",
  published: "Publicada",
  reserved: "Reservada",
  sold: "Vendida o alquilada",
};

export function slugify(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const int = (label: string, min: number, max: number) =>
  z
    .number({ error: `${label}: escribe un número.` })
    .int(`${label}: sin decimales.`)
    .min(min, `${label}: mínimo ${min}.`)
    .max(max, `${label}: máximo ${max.toLocaleString("es-ES")}.`);

const optionalCoord = (label: string, min: number, max: number, example: string) =>
  z
    .number({ error: `${label}: escribe solo números, por ejemplo ${example}.` })
    .min(min, `${label}: tiene que estar entre ${min} y ${max}.`)
    .max(max, `${label}: tiene que estar entre ${min} y ${max}.`)
    .nullable();

export const propertySchema = z
  .object({
    title: z.string().trim().min(5, "El título necesita al menos 5 letras.").max(120),
    slug: z
      .string()
      .trim()
      .min(3, "La dirección web necesita al menos 3 caracteres.")
      .max(80)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Solo minúsculas, números y guiones."),
    description: z.string().trim().max(5000, "Máximo 5.000 caracteres."),
    // Versión en inglés (opcional). Vacío = la web en inglés usa la española.
    titleEn: z.string().trim().max(120).transform((v) => v || null).nullable(),
    descriptionEn: z
      .string()
      .trim()
      .max(5000, "Máximo 5.000 caracteres.")
      .transform((v) => v || null)
      .nullable(),
    operation: z.enum(["sale", "rent"]),
    type: z.string().trim().min(2, "Indica el tipo (piso, casa, ático...).").max(40),
    status: z.enum(statusValues),
    price: int("Precio", 1, 100_000_000),
    bedrooms: int("Dormitorios", 0, 50),
    bathrooms: int("Baños", 0, 50),
    areaM2: int("Superficie", 1, 100_000),
    zone: z.string().trim().min(2, "Indica la zona.").max(60),
    address: z.string().trim().max(160),
    lat: optionalCoord("Latitud", -90, 90, "36.7213"),
    lng: optionalCoord("Longitud", -180, 180, "-4.4214"),
    energyRating: z.enum(energyValues).nullable(),
    features: z.array(z.string().trim().min(1).max(40)).max(30, "Máximo 30 características."),
    featured: z.boolean(),
  })
  // Regla legal: sin etiqueta energética no se puede publicar.
  .refine((p) => p.status !== "published" || p.energyRating !== null, {
    path: ["energyRating"],
    message: "Para publicar la casa hace falta la etiqueta energética.",
  });

export type PropertyInput = z.input<typeof propertySchema>;

export const emptyProperty: PropertyInput = {
  title: "",
  slug: "",
  description: "",
  titleEn: "",
  descriptionEn: "",
  operation: "sale",
  type: "",
  status: "draft",
  price: 0,
  bedrooms: 0,
  bathrooms: 1,
  areaM2: 0,
  zone: "",
  address: "",
  lat: null,
  lng: null,
  energyRating: null,
  features: [],
  featured: false,
};
