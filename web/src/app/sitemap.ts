import type { MetadataRoute } from "next";
import { getPublishedSlugs } from "@/db/queries/properties";
import { legalDocs } from "@/content/legal";
import { localePath, routing } from "@/i18n/routing";
import { siteUrl } from "@/lib/site";

// Se calcula en cada petición: así una casa nueva aparece sola y una archivada desaparece.
export const dynamic = "force-dynamic";

// sitemap.xml: lista de páginas públicas para Google, cada una con su versión en
// español y en inglés (hreflang).
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();

  const entry = (path: string, lastModified?: Date): MetadataRoute.Sitemap[number] => ({
    url: `${base}${localePath(path, routing.defaultLocale)}`,
    lastModified,
    alternates: {
      languages: Object.fromEntries(
        routing.locales.map((l) => [l, `${base}${localePath(path, l)}`]),
      ),
    },
  });

  const fixed = ["/", "/propiedades", "/alquiler", "/opiniones"].map((p) => entry(p));
  const legal = legalDocs.map((d) => entry(`/legal/${d}`));
  const houses = (await getPublishedSlugs()).map((p) =>
    entry(`/propiedades/${p.slug}`, p.updatedAt),
  );

  return [...fixed, ...legal, ...houses];
}
