"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CircleUserRound, LayoutDashboard } from "lucide-react";
import { useTranslations } from "next-intl";
import { createSupabaseBrowser } from "@/lib/supabase/browser";
import { cn } from "@/lib/utils";

// Botón de la cabecera "Inicio de sesión": sin sesión lleva al login y, con
// sesión, directamente a la gestión de casas. (Nombre provisional.)
// Se comprueba en el navegador leyendo la sesión guardada (no hace peticiones
// al servidor), así las páginas públicas no se vuelven más lentas.
// Solo es un atajo: el panel vuelve a comprobar que eres administrador.
export function AccountLink({ variant = "header" }: { variant?: "header" | "menu" }) {
  const [loggedIn, setLoggedIn] = useState(false);
  const t = useTranslations("nav");

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return;
    const supabase = createSupabaseBrowser();
    supabase.auth.getSession().then(({ data }) => setLoggedIn(Boolean(data.session)));
    const { data } = supabase.auth.onAuthStateChange((_event, session) =>
      setLoggedIn(Boolean(session)),
    );
    return () => data.subscription.unsubscribe();
  }, []);

  const href = loggedIn ? "/admin/propiedades" : "/admin/login";
  const label = loggedIn ? t("panel") : t("login");
  const Icon = loggedIn ? LayoutDashboard : CircleUserRound;

  if (variant === "menu") {
    return (
      <Link
        href={href}
        className="flex h-12 items-center justify-center gap-2 rounded-full text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
      >
        <Icon className="size-4" aria-hidden />
        {loggedIn ? t("panelLong") : t("loginLong")}
      </Link>
    );
  }

  return (
    <Link
      href={href}
      rel="nofollow"
      title={loggedIn ? t("panelTitle") : t("loginTitle")}
      className={cn(
        "inline-flex h-10 items-center gap-2 rounded-full px-3 text-sm transition-colors hover:bg-secondary hover:text-foreground",
        loggedIn ? "font-medium text-primary" : "text-muted-foreground",
      )}
    >
      <Icon className="size-5" aria-hidden />
      <span className="hidden whitespace-nowrap xl:inline">{label}</span>
      <span className="sr-only xl:hidden">{label}</span>
    </Link>
  );
}
