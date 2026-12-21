import Image from "next/image";
import { House } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  src: string | null;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  /** Texto para lectores de pantalla cuando no hay foto (ya traducido). */
  placeholderLabel?: string;
};

// Foto de la casa o, si todavía no tiene (las fotos llegan en la fase 4),
// un fondo suave con un icono, para que la tarjeta no se vea rota.
export function PropertyImage({ src, alt, sizes, priority, className, placeholderLabel }: Props) {
  if (src) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={cn("object-cover", className)}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={placeholderLabel ?? `${alt} (sin foto todavía)`}
      className={cn(
        "absolute inset-0 grid place-items-center bg-linear-to-br from-(--ph-from) via-(--ph-via) to-(--ph-to)",
        className,
      )}
    >
      <House
        className="size-10 text-(--ph-icon) opacity-60"
        strokeWidth={1.25}
        aria-hidden
      />
    </div>
  );
}
