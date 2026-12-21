import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Ayudante estándar de shadcn/ui para componer clases de Tailwind:
// - clsx: acepta strings, condiciones y objetos ("a", cond && "b", { c: true }).
// - twMerge: si hay clases en conflicto (p-2 y p-4), se queda con la última.
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
