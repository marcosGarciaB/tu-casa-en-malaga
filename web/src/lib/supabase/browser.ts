"use client";

import { createBrowserClient } from "@supabase/ssr";

// Cliente de Supabase en el navegador. Solo se usa en el panel para subir
// fotos directamente a Storage (con la sesión del administrador), sin pasar
// por el servidor de la web: así no hay límite de tamaño de petición.
export function createSupabaseBrowser() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}

export const PHOTOS_BUCKET = "propiedades";
