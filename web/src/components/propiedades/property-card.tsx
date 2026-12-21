import { MapPin } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { PropertyCardData } from "@/db/queries/properties";
import { Link } from "@/i18n/navigation";
import { formatPrice } from "@/lib/format";
import { localizedTitle, translateType } from "@/lib/terms";
import { cn } from "@/lib/utils";
import { EnergyBadge } from "./energy-badge";
import { PropertyImage } from "./property-image";
import { PropertySpecs } from "./property-specs";

export function PropertyCard({
  property,
  priority,
}: {
  property: PropertyCardData;
  priority?: boolean;
}) {
  const locale = useLocale();
  const t = useTranslations("common");
  const title = localizedTitle(property, locale);

  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-4/3 overflow-hidden rounded-2xl bg-muted">
        <PropertyImage
          src={property.coverUrl}
          alt={title}
          placeholderLabel={t("noPhoto", { title })}
          sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
          priority={priority}
          className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        <span className="absolute top-3 left-3 rounded-full bg-background/90 px-3 py-1 text-xs font-medium shadow-sm backdrop-blur">
          {t(property.operation)}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 pt-4">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-xl font-semibold tracking-tight">
            {formatPrice(property.price, property.operation, locale)}
          </p>
          <EnergyBadge rating={property.energyRating} label={t("energy")} title={t("energyTitle", { rating: "" }).trim()} />
        </div>

        <h3 className="font-sans text-base leading-snug font-medium tracking-normal">
          {/* El enlace cubre toda la tarjeta para que sea fácil de tocar en móvil. */}
          <Link
            href={`/propiedades/${property.slug}`}
            className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring"
          >
            {title}
          </Link>
        </h3>

        <p className="inline-flex items-center gap-1 text-sm text-muted-foreground">
          <MapPin className="size-3.5" aria-hidden />
          {translateType(property.type, locale)} · {property.zone}
        </p>

        <PropertySpecs
          bedrooms={property.bedrooms}
          bathrooms={property.bathrooms}
          areaM2={property.areaM2}
          className="mt-1 border-t border-border/70 pt-3"
        />
      </div>
    </article>
  );
}

export function PropertyGrid({
  properties,
  priorityCount = 0,
  twoColumns = false,
}: {
  properties: PropertyCardData[];
  priorityCount?: number;
  twoColumns?: boolean;
}) {
  return (
    <ul className={cn("grid gap-x-6 gap-y-10 sm:grid-cols-2", !twoColumns && "lg:grid-cols-3")}>
      {properties.map((p, i) => (
        <li key={p.id}>
          <PropertyCard property={p} priority={i < priorityCount} />
        </li>
      ))}
    </ul>
  );
}
