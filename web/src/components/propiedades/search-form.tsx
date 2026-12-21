"use client";

import { useId, useState } from "react";
import { Search as SearchIcon, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { localePath } from "@/i18n/routing";
import { formatPrice } from "@/lib/format";
import { priceOptions, type Search } from "@/lib/search";
import { translateType } from "@/lib/terms";
import { cn } from "@/lib/utils";
import { ExpandPanel, ExpandTrigger, type Option } from "./expand-select";

type Props = {
  zones: string[];
  types: string[];
  initial?: Search;
  /** "hero": tarjeta de la portada. "panel": columna o panel de filtros. */
  variant?: "hero" | "panel";
  /** Para /alquiler: la operación va fija y no se muestra el selector. */
  fixedOperation?: "venta" | "alquiler";
  action?: string;
  onSubmitted?: () => void;
};

type FieldName = "zona" | "tipo" | "precioMax" | "dormitorios";
type Operation = "venta" | "alquiler";

type T = ReturnType<typeof useTranslations<"search">>;

function buildFields(zones: string[], types: string[], operation: Operation, t: T, locale: string) {
  return [
    {
      name: "zona" as const,
      label: t("zone"),
      options: [
        { value: "", label: t("allZones") },
        ...zones.map((z) => ({ value: z, label: z })),
      ],
    },
    {
      name: "tipo" as const,
      label: t("type"),
      options: [
        { value: "", label: t("anyType") },
        ...types.map((type) => ({ value: type, label: translateType(type, locale) })),
      ],
    },
    {
      name: "precioMax" as const,
      label: t("maxPrice"),
      options: [
        { value: "", label: t("noLimit") },
        ...priceOptions[operation].map((p) => ({
          value: String(p),
          label: t("upTo", { price: formatPrice(p, operation === "alquiler" ? "rent" : "sale", locale) }),
        })),
      ],
    },
    {
      name: "dormitorios" as const,
      label: t("bedrooms"),
      options: [
        { value: "", label: t("any") },
        ...[1, 2, 3, 4].map((n) => ({ value: String(n), label: t("bedroomsMin", { count: n }) })),
      ],
    },
  ] satisfies { name: FieldName; label: string; options: Option[] }[];
}

// Formulario GET: el resultado es una URL que se puede compartir.
export function SearchForm({
  zones,
  types,
  initial = {},
  variant = "hero",
  fixedOperation,
  action = "/propiedades",
  onSubmitted,
}: Props) {
  const baseId = useId();
  const t = useTranslations("search");
  const locale = useLocale();
  const [operation, setOperation] = useState<Operation>(
    fixedOperation ?? initial.operacion ?? "venta",
  );
  const [values, setValues] = useState<Record<FieldName, string>>({
    zona: initial.zona ?? "",
    tipo: initial.tipo ?? "",
    precioMax: initial.precioMax?.toString() ?? "",
    dormitorios: initial.dormitorios?.toString() ?? "",
  });
  // Solo un campo abierto a la vez.
  const [open, setOpen] = useState<FieldName | null>(null);
  const [text, setText] = useState(initial.q ?? "");

  const fields = buildFields(zones, types, operation, t, locale);
  const isHero = variant === "hero";

  const choose = (name: FieldName, value: string) => {
    setValues((v) => ({ ...v, [name]: value }));
    setOpen(null);
  };

  const changeOperation = (op: Operation) => {
    setOperation(op);
    // Los precios de venta y de alquiler no tienen nada que ver.
    setValues((v) => ({ ...v, precioMax: "" }));
  };

  return (
    <form
      action={localePath(action, locale)}
      method="get"
      onSubmit={onSubmitted}
      className={cn(
        isHero &&
          "rounded-3xl border border-border/70 bg-card p-3 shadow-[0_20px_60px_-25px_rgba(20,35,80,0.22)] sm:p-4",
      )}
    >
      {/* Lo que se envía: solo los campos con valor, para que la URL quede limpia. */}
      <input type="hidden" name="operacion" value={operation} />
      {fields.map(
        (f) =>
          values[f.name] && (
            <input key={f.name} type="hidden" name={f.name} value={values[f.name]} />
          ),
      )}
      {initial.orden && <input type="hidden" name="orden" value={initial.orden} />}

      {!fixedOperation && (
        <div
          role="radiogroup"
          aria-label={t("operation")}
          className={cn("inline-flex rounded-full bg-secondary p-1", isHero ? "mb-3" : "mb-4")}
        >
          {(["venta", "alquiler"] as const).map((op) => (
            <button
              key={op}
              type="button"
              role="radio"
              aria-checked={operation === op}
              onClick={() => changeOperation(op)}
              className={cn(
                "min-h-10 rounded-full px-5 text-sm font-medium transition-all duration-200 outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                operation === op
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {op === "venta" ? t("buy") : t("rent")}
            </button>
          ))}
        </div>
      )}

      {/* Búsqueda libre: zona, calle, tipo o características. */}
      <label className={cn("relative mb-2 block", !isHero && "mb-3")}>
        <span className="sr-only">{t("textLabel")}</span>
        <SearchIcon
          className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <input
          type="search"
          name="q"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={80}
          enterKeyHint="search"
          placeholder={isHero ? t("textPlaceholderHero") : t("textPlaceholder")}
          className={cn(
            "h-14 w-full rounded-2xl pr-11 pl-11 text-[15px] outline-none transition-shadow placeholder:text-muted-foreground/80 focus-visible:ring-3 focus-visible:ring-ring/30 [&::-webkit-search-cancel-button]:hidden",
            isHero ? "bg-secondary/70 hover:bg-secondary focus-visible:bg-card" : "border border-input bg-card",
          )}
        />
        {text && (
          <button
            type="button"
            onClick={() => setText("")}
            aria-label={t("clearText")}
            className="absolute top-1/2 right-2 grid size-10 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-secondary"
          >
            <X className="size-4" aria-hidden />
          </button>
        )}
      </label>

      <div className={cn("grid gap-2", isHero && "lg:grid-cols-[1.3fr_1fr_1fr_1fr_auto]")}>
        {fields.map((f) => {
          const current =
            f.options.find((o) => o.value === values[f.name]) ?? f.options[0];
          return (
            <div key={f.name}>
              <ExpandTrigger
                label={f.label}
                valueLabel={current.label}
                active={values[f.name] !== ""}
                open={open === f.name}
                onToggle={() => setOpen(open === f.name ? null : f.name)}
                panelId={`${baseId}-${f.name}`}
                variant={variant}
              />
              {/* Opciones justo debajo de su campo (en la portada de
                  ordenador van en una fila aparte, más abajo). */}
              <ExpandPanel
                id={`${baseId}-${f.name}`}
                label={f.label}
                open={open === f.name}
                options={f.options}
                value={values[f.name]}
                onChange={(v) => choose(f.name, v)}
                className={cn(isHero && "lg:hidden")}
              />
            </div>
          );
        })}

        <button
          type="submit"
          className={cn(
            "inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-primary px-7 font-medium text-primary-foreground transition-all hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:scale-[0.98]",
            !isHero && "mt-2 h-12 rounded-full",
          )}
        >
          <SearchIcon className="size-4" aria-hidden />
          {t("submit")}
        </button>
      </div>

      {/* Portada en ordenador: los campos van en fila, así que las opciones
          se abren en una franja debajo de toda la fila. */}
      {isHero && (
        <div className="hidden lg:block">
          {fields.map((f) => (
            <ExpandPanel
              key={f.name}
              label={f.label}
              open={open === f.name}
              options={f.options}
              value={values[f.name]}
              onChange={(v) => choose(f.name, v)}
            />
          ))}
        </div>
      )}
    </form>
  );
}
