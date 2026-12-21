import { defineRouting } from "next-intl/routing";

// Idiomas de la web pública. El español va sin prefijo (/propiedades) y el
// inglés con /en (/en/propiedades). El panel (/admin) queda solo en español.
export const routing = defineRouting({
  locales: ["es", "en"],
  defaultLocale: "es",
  localePrefix: "as-needed",
});

export type Locale = (typeof routing.locales)[number];

// Ruta con el prefijo del idioma, para enlaces y formularios normales (<form action>).
export function localePath(path: string, locale: string) {
  if (locale === routing.defaultLocale) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

// Locale para formatear números y fechas.
export function intlLocale(locale: string) {
  return locale === "en" ? "en-GB" : "es-ES";
}
