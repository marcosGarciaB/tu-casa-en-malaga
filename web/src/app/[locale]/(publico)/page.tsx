import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowRight, KeyRound, MessageCircle, ShieldCheck, Sparkles } from "lucide-react";
import { PropertyGrid } from "@/components/propiedades/property-card";
import { ReviewCard } from "@/components/reviews/review-card";
import { Stars } from "@/components/reviews/stars";
import { SearchForm } from "@/components/propiedades/search-form";
import {
  getFeaturedProperties,
  getFilterOptions,
  getLatestProperties,
} from "@/db/queries/properties";
import { getApprovedReviews, getReviewStats } from "@/db/queries/reviews";
import { Link } from "@/i18n/navigation";
import { intlLocale } from "@/i18n/routing";
import { site, whatsappUrl } from "@/lib/site";

// Se lee de la base de datos en cada visita, para que los cambios del panel
// se vean al momento.
export const dynamic = "force-dynamic";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const tc = await getTranslations("common");
  const ts = await getTranslations("site");
  const tr = await getTranslations("reviews");
  const [featured, latest, options, reviews, reviewStats] = await Promise.all([
    getFeaturedProperties(6),
    getLatestProperties(6),
    getFilterOptions(),
    getApprovedReviews(3),
    getReviewStats(),
  ]);
  // Primero las destacadas; si no llegan a 6, se completa con las últimas
  // para que la rejilla quede llena (filas de 3 en ordenador).
  const showcase = [
    ...featured,
    ...latest.filter((p) => !featured.some((f) => f.id === p.id)),
  ].slice(0, 6);
  const averageText = reviewStats.average.toLocaleString(intlLocale(locale), { maximumFractionDigits: 1 });

  return (
    <>
      {/* Portada */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_60%_at_15%_0%,var(--hero-a)_0%,transparent_70%),radial-gradient(50%_50%_at_95%_20%,var(--hero-b)_0%,transparent_70%)]"
        />
        <div className="mx-auto max-w-6xl px-4 pt-14 pb-16 sm:px-6 sm:pt-24 sm:pb-24">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/70 px-3 py-1 text-xs text-muted-foreground backdrop-blur">
            <Sparkles className="size-3.5 text-primary" aria-hidden />
            {t("badge", { city: site.city })}
          </p>
          <h1 className="max-w-3xl text-4xl leading-[1.08] font-normal sm:text-6xl">
            {t("titleStart")}{" "}
            <em className="text-primary not-italic sm:italic">{t("titleEm")}</em>{" "}
            {t("titleEnd")}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {t("subtitle")}
          </p>

          <div className="mt-10 max-w-5xl">
            <SearchForm zones={options.zones} types={options.types} variant="hero" />
          </div>
        </div>
      </section>

      {/* Casas destacadas */}
      <section className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-normal sm:text-4xl">
              {featured.length > 0 ? t("featured") : t("latest")}
            </h2>
            <p className="mt-2 text-muted-foreground">
              {t("featuredSub")}
            </p>
          </div>
          <Link
            href="/propiedades"
            className="hidden shrink-0 items-center gap-1.5 text-sm font-medium text-primary hover:underline sm:inline-flex"
          >
            {tc("viewAll")} <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>

        <PropertyGrid properties={showcase} priorityCount={3} />

        <Link
          href="/propiedades"
          className="mt-10 flex h-12 items-center justify-center gap-2 rounded-full border border-border font-medium sm:hidden"
        >
          {tc("seeAllHouses")} <ArrowRight className="size-4" aria-hidden />
        </Link>
      </section>

      {/* Por qué nosotros */}
      <section className="mx-auto mt-24 max-w-6xl px-4 sm:px-6">
        <ul className="grid gap-8 sm:grid-cols-3">
          {[
            { icon: KeyRound, title: t("why1Title"), text: t("why1Text") },
            { icon: ShieldCheck, title: t("why2Title"), text: t("why2Text") },
            { icon: MessageCircle, title: t("why3Title"), text: t("why3Text") },
          ].map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent text-accent-foreground">
                <Icon className="size-5" strokeWidth={1.75} aria-hidden />
              </span>
              <div>
                <h3 className="font-sans text-base font-semibold tracking-normal">
                  {title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {text}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Opiniones de clientes (solo las aprobadas en el panel) */}
      <section className="mx-auto mt-24 max-w-6xl px-4 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-normal sm:text-4xl">{t("reviewsTitle")}</h2>
            {reviewStats.total > 0 && (
              <p className="mt-2 flex items-center gap-2 text-muted-foreground">
                <Stars value={reviewStats.average} label={tr("stars", { value: averageText })} />
                {t("reviewsSummary", { average: averageText, count: reviewStats.total })}
              </p>
            )}
          </div>
          <Link
            href="/opiniones"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            {reviewStats.total > 0 ? t("reviewsAll") : t("reviewsLeave")}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        {reviews.length > 0 ? (
          <ul className="grid gap-4 md:grid-cols-3">
            {reviews.map((r) => (
              <li key={r.id}>
                <ReviewCard review={r} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-3xl border border-dashed border-border bg-card/60 px-6 py-10 text-center">
            <p className="text-muted-foreground">
              {t("reviewsEmpty")}
            </p>
            <Link
              href="/opiniones"
              className="mt-5 inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground"
            >
              {t("reviewsEmptyButton")}
            </Link>
          </div>
        )}
      </section>

      {/* Vender */}
      <section className="mx-auto mt-24 max-w-6xl px-4 sm:px-6">
        <div className="relative grid overflow-hidden rounded-3xl bg-primary text-primary-foreground md:grid-cols-[1fr_340px]">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 -left-24 size-72 rounded-full bg-white/10 blur-2xl"
          />
          <div className="relative px-6 py-12 sm:px-12 sm:py-16">
            <h2 className="max-w-xl text-3xl font-normal sm:text-4xl">
              {t("sellTitle")}
            </h2>
            <p className="mt-3 max-w-lg text-primary-foreground/80">
              {t("sellText")}
            </p>
            <a
              href={whatsappUrl(t("sellWhatsapp"))}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-background px-6 font-medium text-foreground transition-colors hover:bg-background/90"
            >
              {t("sellButton")} <ArrowRight className="size-4" aria-hidden />
            </a>
            <p className="mt-6 text-sm text-primary-foreground/75">
              {site.agent.name ? `${site.agent.name} · ` : ""}
              {ts("agentRole")}
            </p>
          </div>
          {/* Foto de la agente: abajo en móvil, a la derecha en ordenador. */}
          <div className="relative h-80 md:h-auto">
            <Image
              src={site.agent.photo}
              alt={site.agent.name || site.agent.role}
              fill
              sizes="(min-width: 768px) 340px, 100vw"
              className="object-cover object-top"
            />
          </div>
        </div>
      </section>
    </>
  );
}
