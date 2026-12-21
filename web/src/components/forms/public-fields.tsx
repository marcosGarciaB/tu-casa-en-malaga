import { cn } from "@/lib/utils";

// Piezas comunes de los formularios públicos (consultas y reseñas).

export const publicInput =
  "w-full rounded-xl border border-input bg-card px-4 text-[15px] outline-none transition-shadow placeholder:text-muted-foreground/70 focus-visible:border-primary/50 focus-visible:ring-3 focus-visible:ring-ring/30 aria-invalid:border-destructive";

export function PublicField({
  label,
  name,
  error,
  optional,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  optional?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-sm font-medium">
        {label}
        {optional && <span className="font-normal text-muted-foreground"> {optional}</span>}
      </label>
      {children}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

// Campo trampa contra robots: invisible para las personas.
export function Honeypot({ label = "No rellenes este campo" }: { label?: string }) {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>
        {label}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

export function ConsentCheckbox({ error, text }: { error?: string; text: string }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="flex cursor-pointer items-start gap-3 text-sm text-muted-foreground">
        <input
          type="checkbox"
          name="consent"
          required
          className={cn("mt-0.5 size-5 shrink-0 accent-primary", error && "outline-2 outline-destructive")}
        />
        <span>{text}</span>
      </label>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
