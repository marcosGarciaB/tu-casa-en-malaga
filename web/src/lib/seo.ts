import { localePath, routing } from "@/i18n/routing";

// Enlaces entre las versiones en español e inglés de una página (hreflang),
// para que Google muestre a cada persona la de su idioma.
export function alternates(path: string, locale: string) {
  return {
    canonical: localePath(path, locale),
    languages: Object.fromEntries(
      [...routing.locales.map((l) => [l, localePath(path, l)]), ["x-default", path]],
    ) as Record<string, string>,
  };
}
