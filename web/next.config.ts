import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// Solo se aceptan imágenes del Storage de TU proyecto de Supabase (antes valía
// cualquier *.supabase.co, y otros podían gastar la optimización de imágenes de Vercel).
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseHost = supabaseUrl ? new URL(supabaseUrl).hostname : null;

// Política de contenido (CSP): lista de lo que el navegador tiene permiso para cargar.
// Va en modo "solo informar" (Report-Only): NO bloquea nada, solo escribe un aviso en la
// consola del navegador si algo la incumpliría. Así se puede comprobar que no rompe la web
// antes de activarla de verdad (cambiando la cabecera por "Content-Security-Policy").
const isDev = process.env.NODE_ENV !== "production";
const supabaseOrigin = supabaseHost ? `https://${supabaseHost}` : "";
const csp = [
  "default-src 'self'",
  // Next.js mete scripts y estilos en línea; sin "nonces" hay que permitir 'unsafe-inline'.
  // En desarrollo, además, hace falta 'unsafe-eval' para la recarga en caliente.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${supabaseOrigin}`.trim(),
  "font-src 'self' data:",
  // El navegador habla con Supabase (login del panel y subida de fotos).
  `connect-src 'self' ${supabaseOrigin}${isDev ? " ws:" : ""}`.trim(),
  "frame-ancestors 'none'", // igual que X-Frame-Options: nadie puede incrustar la web
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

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
          // Solo avisa, no bloquea (ver arriba).
          { key: "Content-Security-Policy-Report-Only", value: csp },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
