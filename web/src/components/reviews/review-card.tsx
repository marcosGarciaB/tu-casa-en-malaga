import { useLocale, useTranslations } from "next-intl";
import type { PublicReview } from "@/db/queries/reviews";
import { intlLocale } from "@/i18n/routing";
import { Stars } from "./stars";

export function ReviewCard({ review }: { review: PublicReview }) {
  const locale = useLocale();
  const t = useTranslations("reviews");
  const dateFmt = new Intl.DateTimeFormat(intlLocale(locale), { month: "long", year: "numeric" });
  const initials = review.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  return (
    <figure className="flex h-full flex-col rounded-3xl border border-border/70 bg-card p-6">
      <Stars value={review.rating} label={t("stars", { value: review.rating })} />
      <blockquote className="mt-4 flex-1 leading-relaxed text-foreground/85">
        “{review.text}”
      </blockquote>
      <figcaption className="mt-5 flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-full bg-accent text-sm font-semibold text-accent-foreground">
          {initials}
        </span>
        <span className="leading-tight">
          <span className="block font-medium">{review.name}</span>
          <span className="block text-sm text-muted-foreground first-letter:uppercase">
            {dateFmt.format(review.createdAt)}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}
