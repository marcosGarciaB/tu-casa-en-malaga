import { Bath, BedDouble, Ruler } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

type Props = {
  bedrooms: number;
  bathrooms: number;
  areaM2: number;
  className?: string;
};

export function PropertySpecs({ bedrooms, bathrooms, areaM2, className }: Props) {
  const t = useTranslations("common");
  const items = [
    bedrooms > 0 && {
      icon: BedDouble,
      label: t("bedrooms", { count: bedrooms }),
      short: t("bedroomsShort", { count: bedrooms }),
    },
    {
      icon: Bath,
      label: t("bathrooms", { count: bathrooms }),
      short: t("bathrooms", { count: bathrooms }),
    },
    { icon: Ruler, label: t("area", { count: areaM2 }), short: `${areaM2} m²` },
  ].filter(Boolean) as { icon: typeof Bath; label: string; short: string }[];

  return (
    <ul className={cn("flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground", className)}>
      {items.map(({ icon: Icon, label, short }) => (
        <li key={label} className="inline-flex items-center gap-1.5">
          <Icon className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />
          <span aria-label={label}>{short}</span>
        </li>
      ))}
    </ul>
  );
}
