import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

// robots.txt: le dice a Google qué puede visitar. El panel (/admin) queda fuera.
// Esto NO protege el panel (eso lo hace el login): solo evita que salga en Google.
export default function robots(): MetadataRoute.Robots {
  // Las versiones de prueba de Vercel (previews) no deben salir en Google.
  if (process.env.VERCEL_ENV === "preview") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/admin/"] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
