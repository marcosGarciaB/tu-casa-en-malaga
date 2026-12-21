"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Archive, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createProperty, updateProperty } from "@/actions/properties";
import { Switch } from "@/components/ui/switch";
import { energyColors } from "@/lib/format";
import {
  energyValues,
  propertySchema,
  slugify,
  statusLabel,
  statusValues,
  type PropertyInput,
} from "@/lib/property-schema";
import { cn } from "@/lib/utils";
import { ArchivePropertyDialog } from "./archive-property-dialog";
import { ChoicePills, Field, Section, Suggestions, TagInput, inputClass } from "./form-parts";

type Props = {
  mode: "create" | "edit";
  id?: string;
  isActive?: boolean;
  /** Gestor de fotos (solo al editar: la casa tiene que existir). */
  photos?: React.ReactNode;
  initial: PropertyInput;
  suggestions: { zones: string[]; types: string[]; features: string[] };
};

const commonTypes = ["Piso", "Casa", "Ático", "Dúplex", "Estudio", "Apartamento", "Chalet", "Adosado", "Local"];
const commonFeatures = [
  "Terraza", "Ascensor", "Garaje", "Trastero", "Piscina", "Jardín", "Aire acondicionado",
  "Calefacción", "Amueblado", "Vistas al mar", "Mascotas", "Exterior", "Reformado",
];

const statusHelp: Record<(typeof statusValues)[number], string> = {
  draft: "No se ve en la web. Para ir preparándola.",
  published: "Se ve en la web.",
  reserved: "No se ve en la web. Al guardarla como reservada podrás anotar los datos del cliente arriba.",
  sold: "No se ve en la web. Ya está vendida o alquilada.",
};

function merge(a: string[], b: string[]) {
  const seen = new Set<string>();
  return [...a, ...b].filter((x) => {
    const k = x.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export function PropertyForm({ mode, id, isActive = true, initial, suggestions, photos }: Props) {
  const router = useRouter();
  const [saving, startSaving] = useTransition();
  const [confirmArchive, setConfirmArchive] = useState(false);
  // Al crear, la dirección web sigue al título hasta que se toca a mano.
  const [slugTouched, setSlugTouched] = useState(mode === "edit");

  const form = useForm<PropertyInput>({
    resolver: zodResolver(propertySchema),
    defaultValues: initial,
    mode: "onTouched",
  });
  const { register, control, handleSubmit, setValue, watch, setError, formState } = form;
  const { errors, isDirty } = formState;

  const title = watch("title");
  const operation = watch("operation");
  const type = watch("type");
  const zone = watch("zone");
  const status = watch("status");
  const slug = watch("slug");

  useEffect(() => {
    if (!slugTouched) setValue("slug", slugify(title ?? ""), { shouldValidate: false });
  }, [title, slugTouched, setValue]);

  // Aviso si se intenta salir con cambios sin guardar.
  useEffect(() => {
    if (!isDirty || saving) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty, saving]);

  const onSubmit = handleSubmit(
    (data) =>
      startSaving(async () => {
        const result =
          mode === "create" ? await createProperty(data) : await updateProperty(id!, data);
        if (result.ok) {
          form.reset(data); // ya no hay cambios pendientes
          // Al crear, se abre la edición para poder subir las fotos.
          router.push(
            mode === "create"
              ? `/admin/propiedades/${result.id}?creada=1`
              : "/admin/propiedades?guardada=1",
          );
          router.refresh();
          return;
        }
        for (const [field, message] of Object.entries(result.fieldErrors ?? {})) {
          setError(field as keyof PropertyInput, { message }, { shouldFocus: true });
        }
        toast.error(result.message);
      }),
    () => toast.error("Revisa los campos marcados en rojo."),
  );

  const num = { valueAsNumber: true } as const;
  const coord = {
    setValueAs: (v: string) => (v === "" || v === null ? null : Number(String(v).replace(",", "."))),
    // Mientras se escribe, solo se dejan pasar números, un signo menos al
    // principio y un separador decimal (punto o coma).
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      const clean = e.target.value
        .replace(/[^0-9.,-]/g, "")
        .replace(/(?!^)-/g, "")
        .replace(/([.,].*)[.,]/g, "$1");
      if (clean !== e.target.value) e.target.value = clean;
    },
  };

  return (
    <form onSubmit={onSubmit} noValidate className="pb-28">
      <div className="grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
        <div className="flex flex-col gap-6">
          <Section title="Lo básico">
            <Field label="Título" htmlFor="title" error={errors.title?.message} hint="Lo primero que verá el cliente. Ej.: Ático con terraza junto a la playa.">
              <input id="title" {...register("title")} aria-invalid={!!errors.title} className={inputClass} />
            </Field>

            <Field
              label="Dirección web"
              htmlFor="slug"
              error={errors.slug?.message}
              hint={
                <>
                  La ficha quedará en <span className="font-mono">/propiedades/{slug || "…"}</span>
                  {mode === "edit" && ". Si la cambias, los enlaces antiguos dejarán de funcionar."}
                </>
              }
            >
              <input
                id="slug"
                {...register("slug", {
                  onChange: () => setSlugTouched(true),
                  // Al salir del campo se limpia: minúsculas, sin tildes, guiones.
                  onBlur: (e) =>
                    setValue("slug", slugify(e.target.value), { shouldValidate: true }),
                })}
                aria-invalid={!!errors.slug}
                className={cn(inputClass, "font-mono text-sm")}
                autoCapitalize="off"
                autoCorrect="off"
              />
            </Field>

            <Field label="Operación">
              <Controller
                control={control}
                name="operation"
                render={({ field }) => (
                  <ChoicePills
                    label="Operación"
                    value={field.value}
                    onChange={field.onChange}
                    options={[
                      { value: "sale", label: "Venta" },
                      { value: "rent", label: "Alquiler" },
                    ]}
                  />
                )}
              />
            </Field>

            <Field label="Tipo de vivienda" htmlFor="type" error={errors.type?.message}>
              <input id="type" {...register("type")} aria-invalid={!!errors.type} className={inputClass} placeholder="Piso, casa, ático…" />
              <Suggestions
                items={merge(suggestions.types, commonTypes)}
                current={type ?? ""}
                onPick={(v) => setValue("type", v, { shouldDirty: true, shouldValidate: true })}
              />
            </Field>
          </Section>

          <Section title="Precio y tamaño">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label={operation === "rent" ? "Precio al mes (€)" : "Precio (€)"}
                htmlFor="price"
                error={errors.price?.message}
              >
                <input id="price" type="number" inputMode="numeric" min={0} step={1} {...register("price", num)} aria-invalid={!!errors.price} className={inputClass} />
              </Field>
              <Field label="Superficie (m²)" htmlFor="areaM2" error={errors.areaM2?.message}>
                <input id="areaM2" type="number" inputMode="numeric" min={0} {...register("areaM2", num)} aria-invalid={!!errors.areaM2} className={inputClass} />
              </Field>
              <Field label="Dormitorios" htmlFor="bedrooms" error={errors.bedrooms?.message}>
                <input id="bedrooms" type="number" inputMode="numeric" min={0} {...register("bedrooms", num)} aria-invalid={!!errors.bedrooms} className={inputClass} />
              </Field>
              <Field label="Baños" htmlFor="bathrooms" error={errors.bathrooms?.message}>
                <input id="bathrooms" type="number" inputMode="numeric" min={0} {...register("bathrooms", num)} aria-invalid={!!errors.bathrooms} className={inputClass} />
              </Field>
            </div>
          </Section>

          <Section title="Ubicación">
            <Field label="Zona" htmlFor="zone" error={errors.zone?.message} hint="Se usa en el buscador de la web: mejor repetir siempre el mismo nombre.">
              <input id="zone" {...register("zone")} aria-invalid={!!errors.zone} className={inputClass} placeholder="Centro, El Palo, Teatinos…" />
              <Suggestions
                items={suggestions.zones}
                current={zone ?? ""}
                onPick={(v) => setValue("zone", v, { shouldDirty: true, shouldValidate: true })}
              />
            </Field>
            <Field label="Dirección (opcional)" htmlFor="address" error={errors.address?.message} hint="Calle y número. Si no quieres mostrarla exacta, pon solo la calle.">
              <input id="address" {...register("address")} className={inputClass} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Latitud (opcional)" htmlFor="lat" error={errors.lat?.message} hint="Para el mapa (fase 5). Ej.: 36.7213">
                <input id="lat" inputMode="decimal" {...register("lat", coord)} className={inputClass} />
              </Field>
              <Field label="Longitud (opcional)" htmlFor="lng" error={errors.lng?.message} hint="Ej.: -4.4214">
                <input id="lng" inputMode="text" autoComplete="off" {...register("lng", coord)} className={inputClass} />
              </Field>
            </div>
          </Section>

          <Section title="Descripción">
            <Field label="Texto de la ficha" htmlFor="description" error={errors.description?.message} hint="Los saltos de línea se respetan en la web.">
              <textarea
                id="description"
                rows={8}
                {...register("description")}
                className={cn(inputClass, "h-auto min-h-40 py-3 leading-relaxed")}
              />
            </Field>
          </Section>

          <Section
            title="En inglés (opcional)"
            description="Para la versión en inglés de la web. Si lo dejas vacío, se mostrará el texto en español con un aviso."
          >
            <Field label="Título en inglés" htmlFor="titleEn" error={errors.titleEn?.message} hint="Ej.: Penthouse with terrace near the beach">
              <input id="titleEn" lang="en" {...register("titleEn")} className={inputClass} />
            </Field>
            <Field label="Descripción en inglés" htmlFor="descriptionEn" error={errors.descriptionEn?.message}>
              <textarea
                id="descriptionEn"
                lang="en"
                rows={6}
                {...register("descriptionEn")}
                className={cn(inputClass, "h-auto min-h-32 py-3 leading-relaxed")}
              />
            </Field>
            <p className="text-xs text-muted-foreground">
              El tipo de vivienda y las características más habituales se traducen solas.
            </p>
          </Section>

          <Section title="Características" description="Lo que hace especial a la casa. Salen como lista en la ficha.">
            <Controller
              control={control}
              name="features"
              render={({ field }) => (
                <TagInput
                  value={field.value}
                  onChange={field.onChange}
                  suggestions={merge(suggestions.features, commonFeatures)}
                />
              )}
            />
            {errors.features?.message && <p className="text-sm text-destructive">{errors.features.message}</p>}
          </Section>

          {photos ?? (
            <Section title="Fotos" description="Hasta 30 fotos por casa.">
              <p className="rounded-2xl bg-secondary/70 px-4 py-3 text-sm text-muted-foreground">
                Primero crea la casa. Al guardarla se abre su ficha de edición y ahí podrás subir las fotos.
              </p>
            </Section>
          )}
        </div>

        {/* Columna derecha: estado, etiqueta energética y portada. */}
        <div className="flex flex-col gap-6 lg:sticky lg:top-32">
          <Section title="Estado">
            <Controller
              control={control}
              name="status"
              render={({ field }) => (
                <ChoicePills
                  label="Estado"
                  value={field.value}
                  onChange={field.onChange}
                  options={statusValues.map((s) => ({ value: s, label: s === "sold" ? "Vendida" : statusLabel[s] }))}
                />
              )}
            />
            <p className="text-sm text-muted-foreground">{statusHelp[status]}</p>
          </Section>

          <Section title="Etiqueta energética" description="Obligatoria por ley para publicar.">
            <Controller
              control={control}
              name="energyRating"
              render={({ field }) => (
                <div role="radiogroup" aria-label="Etiqueta energética" className="flex flex-wrap gap-2">
                  {energyValues.map((r) => {
                    const selected = field.value === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => field.onChange(selected ? null : r)}
                        style={{ backgroundColor: energyColors[r].bg, color: energyColors[r].fg }}
                        className={cn(
                          "grid size-11 place-items-center rounded-xl text-base font-bold transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                          selected ? "scale-105 ring-3 ring-foreground/80 ring-offset-2" : "opacity-45 hover:opacity-80",
                        )}
                      >
                        {r}
                      </button>
                    );
                  })}
                </div>
              )}
            />
            {errors.energyRating?.message ? (
              <p role="alert" className="text-sm text-destructive">{errors.energyRating.message}</p>
            ) : (
              <p className="text-xs text-muted-foreground">Pulsa otra vez la letra elegida para quitarla.</p>
            )}
          </Section>

          <Section title="Portada">
            <Controller
              control={control}
              name="featured"
              render={({ field }) => (
                <label className="flex cursor-pointer items-center justify-between gap-4">
                  <span>
                    <span className="block text-sm font-medium">Destacada en la portada</span>
                    <span className="block text-xs text-muted-foreground">Sale en "Casas destacadas".</span>
                  </span>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </label>
              )}
            />
          </Section>

          {mode === "edit" && isActive && (
            <button
              type="button"
              onClick={() => setConfirmArchive(true)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full text-sm font-medium text-destructive hover:bg-destructive/10"
            >
              <Archive className="size-4" aria-hidden /> Quitar esta casa
            </button>
          )}
        </div>
      </div>

      {/* Barra fija para guardar, siempre a mano (también en móvil). */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border/70 bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
          <p className="hidden text-sm text-muted-foreground sm:block">
            {isDirty ? "Hay cambios sin guardar." : "Sin cambios."}
          </p>
          <div className="flex w-full gap-2 sm:w-auto">
            <Link
              href="/admin/propiedades"
              className="inline-flex h-12 flex-1 items-center justify-center rounded-full border border-border bg-card px-6 text-sm font-medium hover:bg-secondary sm:flex-none"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-8 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-70 sm:flex-none"
            >
              {saving && <Loader2 className="size-4 animate-spin" aria-hidden />}
              {mode === "create" ? "Crear casa" : "Guardar cambios"}
            </button>
          </div>
        </div>
      </div>

      {mode === "edit" && id && (
        <ArchivePropertyDialog
          id={id}
          title={initial.title}
          open={confirmArchive}
          onOpenChange={setConfirmArchive}
          redirectTo="/admin/propiedades"
        />
      )}
    </form>
  );
}
