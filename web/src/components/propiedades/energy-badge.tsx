import { energyColors, type EnergyRating } from "@/lib/format";
import { cn } from "@/lib/utils";

export function EnergyBadge({
  rating,
  className,
  label = "Energía",
  title = "Calificación energética",
}: {
  rating: EnergyRating | null;
  className?: string;
  /** Textos ya traducidos (el panel usa los valores por defecto). */
  label?: string;
  title?: string;
}) {
  if (!rating) return null;
  const { bg, fg } = energyColors[rating];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs text-muted-foreground",
        className,
      )}
      title={`${title} ${rating}`}
    >
      <span
        className="grid h-5 min-w-5 place-items-center rounded-[5px] px-1 text-[11px] font-bold"
        style={{ backgroundColor: bg, color: fg }}
      >
        {rating}
      </span>
      <span>{label}</span>
    </span>
  );
}
