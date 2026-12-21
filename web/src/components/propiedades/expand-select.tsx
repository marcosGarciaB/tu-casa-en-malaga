"use client";

import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type Option = { value: string; label: string };

type TriggerProps = {
  label: string;
  valueLabel: string;
  open: boolean;
  onToggle: () => void;
  panelId: string;
  active: boolean;
  variant: "hero" | "panel";
};

// Botón que muestra el campo y su valor. Al pulsarlo se abren las opciones
// debajo, empujando el resto del formulario (no flotan por encima).
export function ExpandTrigger({
  label,
  valueLabel,
  open,
  onToggle,
  panelId,
  active,
  variant,
}: TriggerProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-controls={panelId}
      className={cn(
        "group flex w-full items-center justify-between gap-3 text-left transition-all duration-200 outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
        variant === "hero"
          ? "h-14 rounded-2xl px-4"
          : "h-14 rounded-2xl border px-4",
        open
          ? "bg-accent ring-1 ring-primary/30"
          : variant === "hero"
            ? "bg-secondary/70 hover:bg-secondary"
            : "border-input bg-card hover:border-primary/40",
        variant === "panel" && open && "border-primary/40",
      )}
    >
      <span className="flex min-w-0 flex-col">
        <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
          {label}
        </span>
        <span
          className={cn(
            "truncate text-[15px] font-medium",
            active ? "text-primary" : "text-foreground",
          )}
        >
          {valueLabel}
        </span>
      </span>
      <ChevronDown
        className={cn(
          "size-4 shrink-0 text-muted-foreground transition-transform duration-300",
          open && "rotate-180 text-primary",
        )}
        aria-hidden
      />
    </button>
  );
}

type PanelProps = {
  id?: string;
  label: string;
  open: boolean;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
};

// Opciones como "píldoras". El panel se anima de altura 0 a su altura real
// con el truco de grid-template-rows (0fr → 1fr), sin medir nada en JS.
export function ExpandPanel({ id, label, open, options, value, onChange, className }: PanelProps) {
  return (
    <div
      id={id}
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-300 ease-out",
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        className,
      )}
      inert={!open}
    >
      <div className="overflow-hidden">
        <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2 px-1 pt-3 pb-2">
          {options.map((opt) => {
            const selected = opt.value === value;
            return (
              <button
                key={opt.value || "todos"}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onChange(opt.value)}
                className={cn(
                  "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm transition-all duration-150 outline-none focus-visible:ring-3 focus-visible:ring-ring/40 active:scale-[0.97]",
                  selected
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border bg-card text-foreground hover:border-primary/50 hover:bg-accent",
                )}
              >
                {selected && <Check className="size-3.5" aria-hidden />}
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
