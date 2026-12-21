"use client";

import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/utils";

// Selector ES / EN. Cambia de idioma sin salir de la página (y conserva la
// búsqueda). La elección se recuerda en una cookie.
export function LocaleSwitcher({ className }: { className?: string }) {
  const locale = useLocale();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const t = useTranslations("nav");

  const change = (next: string) => {
    const qs = searchParams.toString();
    router.replace(`${pathname}${qs ? `?${qs}` : ""}`, { locale: next, scroll: false });
  };

  return (
    <div
      role="group"
      aria-label={t("language")}
      className={cn("inline-flex h-9 items-center rounded-full bg-secondary p-0.5 text-xs font-semibold", className)}
    >
      {routing.locales.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          onClick={() => l !== locale && change(l)}
          aria-pressed={l === locale}
          title={l === "es" ? "Ver en español" : "View in English"}
          className={cn(
            "h-8 min-w-9 rounded-full px-2 uppercase transition-colors",
            l === locale ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
