import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ReviewCard } from "@/components/reviews/review-card";
import { ReviewForm } from "@/components/reviews/review-form";
import { Stars } from "@/components/reviews/stars";
import { getApprovedReviews, getReviewStats } from "@/db/queries/reviews";
import { intlLocale } from "@/i18n/routing";
import { alternates } from "@/lib/seo";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "reviews" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription", { name: site.name }),
    alternates: alternates("/opiniones", locale),
  };
}

export default async function ReviewsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [items, stats, t] = await Promise.all([
    getApprovedReviews(60),
    getReviewStats(),
    getTranslations("reviews"),
  ]);
  const average = stats.average.toLocaleString(intlLocale(locale), {
    maximumFractionDigits: 1,
    minimumFractionDigits: 1,
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="max-w-2xl">
        <h1 className="text-3xl font-normal sm:text-5xl">{t("title")}</h1>
        {stats.total > 0 ? (
          <p className="mt-4 flex flex-wrap items-center gap-3 text-muted-foreground">
            <span className="text-3xl font-semibold text-foreground tabular-nums">
              {average}
            </span>
            <Stars value={stats.average} label={t("stars", { value: average })} className="[&_span]:size-5 [&_svg]:size-5" />
            <span>
              {t("count", { count: stats.total })}
            </span>
          </p>
        ) : (
          <p className="mt-2 text-muted-foreground">
            {t("none")}
          </p>
        )}
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_400px] lg:gap-14">
        <section aria-label={t("published")}>
          {items.length > 0 ? (
            <ul className="grid gap-4 sm:grid-cols-2">
              {items.map((r) => (
                <li key={r.id}>
                  <ReviewCard review={r} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-3xl border border-dashed border-border px-6 py-16 text-center text-muted-foreground">
              {t("emptyList")}
            </div>
          )}
        </section>

        <aside>
          <div className="rounded-3xl border border-border/70 bg-card p-6 sm:p-8 lg:sticky lg:top-24">
            <h2 className="text-2xl font-normal">{t("leave")}</h2>
            <p className="mt-1 mb-6 text-sm text-muted-foreground">
              {t("leaveSub")}
            </p>
            <ReviewForm />
            {/* Información sobre cómo se revisan las opiniones (normativa de consumo). */}
            <p className="mt-6 flex gap-2 border-t border-border/70 pt-5 text-xs leading-relaxed text-muted-foreground">
              <ShieldCheck className="size-4 shrink-0 text-primary" aria-hidden />
              {t("policy")}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
