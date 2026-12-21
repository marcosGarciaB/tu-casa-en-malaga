import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// Solo se aceptan imágenes del Storage de TU proyecto de Supabase (antes valía
// cualquier *.supabase.co, y otros podían gastar la optimización de imágenes de Vercel).
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseHost = supabaseUrl ? new URL(supabaseUrl).hostname : null;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: supabaseHost
      ? [
          {
            protocol: "https",
            hostname: supabaseHost,
            pathname: "/storage/v1/object/public/propiedades/**",
          },
        ]
      : [],
  },
  // Cabeceras de seguridad en todas las páginas.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // El navegador no "adivina" el tipo de los archivos.
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Nadie puede incrustar la web (ni el panel) en un marco: evita el clickjacking.
          { key: "X-Frame-Options", value: "DENY" },
          // Al salir a otra web solo se envía el dominio, no la ruta completa.
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // La web no usa cámara, micrófono ni ubicación.
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
