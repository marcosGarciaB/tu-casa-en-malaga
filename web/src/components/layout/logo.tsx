import Link from "next/link";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

// Símbolo del logo de TCM Real Estate (la casa de líneas doradas), recreado
// en SVG a partir de una foto del original. Versión completa con texto:
// public/logo/tcm-logo.svg
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="180 10 710 900"
      className={cn("h-9 w-auto", className)}
      aria-hidden
      focusable="false"
    >
      <g
        fill="none"
        stroke="#E2B227"
        strokeWidth={48}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M212 398 L525 66 L862 390" />
        <path d="M660 36 V708" />
        <path d="M535 222 V888" />
        <path d="M404 326 V716" />
        <path d="M266 458 V588" />
        <path d="M794 450 V574" />
      </g>
    </svg>
  );
}

// `href` y `homeLabel` vienen ya en el idioma de la página (el panel usa los
// valores por defecto, en español).
export function Logo({
  compact = false,
  href = "/",
  homeLabel = "inicio",
}: {
  compact?: boolean;
  href?: string;
  homeLabel?: string;
}) {
  return (
    <Link
      href={href}
      className="flex min-h-11 items-center gap-2.5"
      aria-label={`${site.name}, ${homeLabel}`}
    >
      <LogoMark />
      <span className={cn("flex flex-col leading-none", compact && "hidden sm:flex")}>
        <span className="font-heading text-xl font-medium tracking-tight whitespace-nowrap">{site.name}</span>
        <span className="mt-0.5 text-[10px] font-medium tracking-[0.2em] text-muted-foreground uppercase">
          TCM Real Estate
        </span>
      </span>
    </Link>
  );
}
