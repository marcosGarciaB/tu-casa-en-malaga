import type { Property } from "@/db/schema";

const formatters = {
  es: new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
    useGrouping: "always", // 1.450 € y no 1450 €
  }),
  en: new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }),
};

// Precio con formato del idioma: "285.000 €" / "€285,000"; en alquiler, al mes.
export function formatPrice(
  price: number,
  operation: Property["operation"],
  locale: string = "es",
) {
  const lang = locale === "en" ? "en" : "es";
  const text = formatters[lang].format(price);
  if (operation !== "rent") return text;
  return `${text}${lang === "en" ? "/month" : "/mes"}`;
}

export const operationLabel = { sale: "Venta", rent: "Alquiler" } as const;

export type EnergyRating = NonNullable<Property["energyRating"]>;

// Colores aproximados de la etiqueta energética oficial (A verde → G rojo).
export const energyColors: Record<EnergyRating, { bg: string; fg: string }> = {
  A: { bg: "#00843d", fg: "#ffffff" },
  B: { bg: "#4cb848", fg: "#ffffff" },
  C: { bg: "#bfd730", fg: "#1f2a0a" },
  D: { bg: "#fff200", fg: "#3a3500" },
  E: { bg: "#fdb913", fg: "#3a2700" },
  F: { bg: "#f37021", fg: "#ffffff" },
  G: { bg: "#ed1c24", fg: "#ffffff" },
};
