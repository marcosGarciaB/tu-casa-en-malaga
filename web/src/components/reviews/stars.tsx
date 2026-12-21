import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

// Estrellas de solo lectura (admite medias: 4,5).
// `label` llega traducido ("4,5 de 5 estrellas"); el panel usa el de por defecto.
export function Stars({ value, className, label }: { value: number; className?: string; label?: string }) {
  return (
    <span className={cn("inline-flex gap-0.5", className)} role="img" aria-label={label ?? `${value.toLocaleString("es-ES", { maximumFractionDigits: 1 })} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const fill = Math.max(0, Math.min(1, value - (n - 1)));
        return (
          <span key={n} className="relative inline-block size-4">
            <Star className="absolute inset-0 size-4 text-border" fill="currentColor" strokeWidth={0} aria-hidden />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star className="size-4 text-(--gold)" fill="currentColor" strokeWidth={0} aria-hidden />
            </span>
          </span>
        );
      })}
    </span>
  );
}
