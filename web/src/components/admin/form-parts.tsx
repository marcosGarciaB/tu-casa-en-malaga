"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export const inputClass =
  "h-12 w-full rounded-xl border border-input bg-card px-4 text-[15px] outline-none transition-shadow placeholder:text-muted-foreground/70 focus-visible:border-primary/50 focus-visible:ring-3 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/15";

export function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-border/70 bg-card p-5 sm:p-7">
      <h2 className="text-xl font-normal">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      <div className="mt-5 flex flex-col gap-5">{children}</div>
    </section>
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  hint?: React.ReactNode;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}

// Opciones como "píldoras" (una sola elegida). Más rápido que un desplegable
// cuando hay pocas opciones, sobre todo en el móvil.
export function ChoicePills<T extends string>({
  label,
  options,
  value,
  onChange,
  renderOption,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  renderOption?: (opt: { value: T; label: string }, selected: boolean) => React.ReactNode;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(opt.value)}
            className={cn(
              "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm transition-all duration-150 outline-none focus-visible:ring-3 focus-visible:ring-ring/40 active:scale-[0.97]",
              selected
                ? "border-primary bg-primary text-primary-foreground shadow-sm"
                : "border-border bg-card hover:border-primary/50 hover:bg-accent",
            )}
          >
            {renderOption ? (
              renderOption(opt, selected)
            ) : (
              <>
                {selected && <Check className="size-3.5" aria-hidden />}
                {opt.label}
              </>
            )}
          </button>
        );
      })}
    </div>
  );
}

// Sugerencias rápidas bajo un campo de texto (zonas o tipos ya usados).
export function Suggestions({
  items,
  current,
  onPick,
}: {
  items: string[];
  current: string;
  onPick: (value: string) => void;
}) {
  const visible = items.filter((i) => i.toLowerCase() !== current.trim().toLowerCase()).slice(0, 12);
  if (visible.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {visible.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => onPick(item)}
          className="min-h-9 rounded-full bg-secondary px-3 text-xs text-secondary-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          {item}
        </button>
      ))}
    </div>
  );
}

// Lista de características: se escriben y se añaden con Intro, o se eligen
// de las sugerencias. Cada una se quita con su ×.
export function TagInput({
  value,
  onChange,
  suggestions,
}: {
  value: string[];
  onChange: (value: string[]) => void;
  suggestions: string[];
}) {
  const [draft, setDraft] = useState("");

  const add = (raw: string) => {
    const tag = raw.trim().replace(/\s+/g, " ");
    if (!tag) return;
    const exists = value.some((v) => v.toLowerCase() === tag.toLowerCase());
    if (!exists && value.length < 30) onChange([...value, tag.slice(0, 40)]);
    setDraft("");
  };

  const remaining = suggestions.filter(
    (s) => !value.some((v) => v.toLowerCase() === s.toLowerCase()),
  );

  return (
    <div className="flex flex-col gap-3">
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {value.map((tag) => (
            <li
              key={tag}
              className="inline-flex min-h-9 items-center gap-1 rounded-full bg-accent pr-1 pl-3 text-sm text-accent-foreground"
            >
              {tag}
              <button
                type="button"
                onClick={() => onChange(value.filter((v) => v !== tag))}
                aria-label={`Quitar ${tag}`}
                className="grid size-7 place-items-center rounded-full hover:bg-primary/10"
              >
                <X className="size-3.5" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              add(draft);
            }
          }}
          placeholder="Escribe una y pulsa Intro (ej.: Piscina)"
          className={inputClass}
          aria-label="Añadir característica"
        />
        <button
          type="button"
          onClick={() => add(draft)}
          className="h-12 shrink-0 rounded-xl border border-input bg-card px-4 text-sm font-medium hover:bg-secondary"
        >
          Añadir
        </button>
      </div>
      {remaining.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {remaining.slice(0, 16).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => add(s)}
              className="min-h-9 rounded-full border border-dashed border-border px-3 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
            >
              + {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
