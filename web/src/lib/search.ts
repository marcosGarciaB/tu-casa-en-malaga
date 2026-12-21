import { z } from "zod";

// Filtros del listado. Viven en la URL (?operacion=venta&zona=Centro...)
// para que una búsqueda se pueda compartir o guardar.
export const PAGE_SIZE = 12;

const optionalText = z.string().trim().min(1).max(80).optional().catch(undefined);
const optionalPositiveInt = z.coerce
  .number()
  .int()
  .positive()
  .optional()
  .catch(undefined);

export const searchSchema = z.object({
  // Texto libre: zona, calle, tipo o característica ("piscina", "terraza"...).
  q: optionalText,
  operacion: z.enum(["venta", "alquiler"]).optional().catch(undefined),
  zona: optionalText,
  tipo: optionalText,
  precioMax: optionalPositiveInt,
  dormitorios: optionalPositiveInt,
  orden: z
    .enum(["recientes", "precio-asc", "precio-desc"])
    .optional()
    .catch(undefined),
  pagina: optionalPositiveInt,
});

export type Search = z.infer<typeof searchSchema>;

export type RawSearchParams = Record<string, string | string[] | undefined>;

export function parseSearch(params: RawSearchParams): Search {
  const flat: Record<string, string> = {};
  for (const [key, value] of Object.entries(params)) {
    const v = Array.isArray(value) ? value[0] : value;
    // Los campos vacíos del formulario llegan como "": se tratan como ausentes.
    if (v) flat[key] = v;
  }
  return searchSchema.parse(flat);
}

export function toQueryString(search: Partial<Search>) {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(search)) {
    if (value !== undefined && value !== "") qs.set(key, String(value));
  }
  const s = qs.toString();
  return s ? `?${s}` : "";
}

export const priceOptions = {
  venta: [100000, 150000, 200000, 300000, 400000, 600000, 1000000],
  alquiler: [600, 800, 1000, 1200, 1500, 2000, 3000],
} as const;
