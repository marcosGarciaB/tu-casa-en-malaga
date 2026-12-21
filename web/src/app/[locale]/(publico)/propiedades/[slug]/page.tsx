import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { cache } from "react";
import { ArrowLeft, Check, Languages, MapPin } from "lucide-react";
import { ContactCard, MobileContactBar } from "@/components/propiedades/contact-actions";
import { EnergyBadge } from "@/components/propiedades/energy-badge";
import { InquiryForm } from "@/components/propiedades/inquiry-form";
import { PropertyGrid } from "@/components/propiedades/property-card";
import { PropertyGallery } from "@/components/propiedades/property-gallery";
import { PropertySpecs } from "@/components/propiedades/property-specs";
import { getPropertyBySlug, getSimilarProperties } from "@/db/queries/properties";
import { Link } from "@/i18n/navigation";
import { intlLocale } from "@/i18n/routing";
import { formatPrice } from "@/lib/format";
import { alternates } from "@/lib/seo";
import { localizedTitle, translateFeature, translateType } from "@/lib/terms";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ locale: string; slug: string }> };

// La misma consulta sirve para los metadatos y para la página.
const loadProperty = cache((slug: string) => getPropertyBySlug(slug));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, slug } = await params;
  const t = await getTranslations({ locale, namespace: "property" });
  const property = await loadProperty(slug);
  if (!property) return { title: t("metaNotFound") };
  return {
    title: localizedTitle(property, locale),
    description: t("metaDescription", {
      type: translateType(property.type, locale),
      zone: property.zone,
      bedrooms: property.bedrooms,
      area: property.areaM2,
      price: formatPrice(property.price, property.operation, locale),
    }),
    alternates: alternates(`/propiedades/${slug}`, locale),
  };
}

export default async function PropertyPage({ params }: Params) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const property = await loadProperty(slug);
  if (!property) notFound();

  const [similar, t, tc] = await Promise.all([
    getSimilarProperties(property),
    getTranslations("property"),
    getTranslations("common"),
  ]);
  const title = localizedTitle(property, locale);
  // En inglés se usa la descripción en inglés; si no la hay, la española con un aviso.
  const englishDescription = locale === "en" ? property.descriptionEn?.trim() : "";
  const description = englishDescription || property.description;
  const missingTranslation = locale === "en" && !englishDescription && !!property.description;

  const listingHref = property.operation === "rent" ? "/alquiler" : "/propiedades?operacion=venta";
  const energyLabels = { label: tc("energy"), title: tc("energyTitle", { rating: "" }).trim() };

  const details = [
    { label: t("operation"), value: tc(property.operation) },
    { label: t("type"), value: translateType(property.type, locale) },
    { label: t("zone"), value: property.zone },
    { label: t("area"), value: `${property.areaM2} m²` },
    { label: t("bedrooms"), value: String(property.bedrooms) },
    { label: t("bathrooms"), value: String(property.bathrooms) },
    {
      label: t("pricePerM2"),
      value:
        property.operation === "sale"
          ? `${Math.round(property.price / property.areaM2).toLocaleString(intlLocale(locale))} €/m²`
          : null,
    },
    { label: t("reference"), value: property.slug },
  ].filter((d) => d.value);

  return (
    <>
      <div className="mx-auto max-w-6xl px-4 pt-6 pb-28 sm:px-6 sm:pt-8 md:pb-0">
        <Link
          href={listingHref}
          className="mb-5 inline-flex min-h-11 items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {t("back")}
        </Link>

        <PropertyGallery images={property.images} title={title} />

        <div className="mt-8 grid gap-10 md:grid-cols-[1fr_320px] lg:gap-16">
          <article>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="rounded-full bg-accent px-3 py-1 font-medium text-accent-foreground">
                {tc(property.operation)}
              </span>
              <span className="rounded-full bg-secondary px-3 py-1 text-secondary-foreground">
                {translateType(property.type, locale)}
              </span>
              <EnergyBadge rating={property.energyRating} className="ml-1" {...energyLabels} />
            </div>

            <h1 className="mt-4 text-3xl leading-tight font-normal sm:text-4xl">{title}</h1>
            <p className="mt-2 inline-flex items-center gap-1.5 text-muted-foreground">
              <MapPin className="size-4" aria-hidden />
              {property.address ? `${property.address}, ` : ""}
              {property.zone}
            </p>

            <p className="mt-6 text-3xl font-semibold tracking-tight">
              {formatPrice(property.price, property.operation, locale)}
            </p>

            <PropertySpecs
              bedrooms={property.bedrooms}
              bathrooms={property.bathrooms}
              areaM2={property.areaM2}
              className="mt-4 gap-x-6 text-base text-foreground"
            />

            <section className="mt-10 border-t border-border/70 pt-8">
              <h2 className="text-2xl font-normal">{t("description")}</h2>
              {missingTranslation && (
                <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs text-muted-foreground">
                  <Languages className="size-3.5" aria-hidden />
                  {t("onlySpanish")}
                </p>
              )}
              <p
                lang={missingTranslation ? "es" : undefined}
                className="mt-3 leading-relaxed whitespace-pre-line text-foreground/85"
              >
                {description || t("noDescription")}
              </p>
            </section>

            {property.features.length > 0 && (
              <section className="mt-10 border-t border-border/70 pt-8">
                <h2 className="text-2xl font-normal">{t("features")}</h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {property.features.map((f) => (
                    <li key={f} className="flex items-center gap-3">
                      <span className="grid size-7 place-items-center rounded-full bg-accent text-accent-foreground">
                        <Check className="size-4" aria-hidden />
                      </span>
                      {translateFeature(f, locale)}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="mt-10 border-t border-border/70 pt-8">
              <h2 className="text-2xl font-normal">{t("details")}</h2>
              <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
                {details.map((d) => (
                  <div key={d.label}>
                    <dt className="text-xs tracking-wide text-muted-foreground uppercase">{d.label}</dt>
                    <dd className="mt-0.5 font-medium">{d.value}</dd>
                  </div>
                ))}
                <div>
                  <dt className="text-xs tracking-wide text-muted-foreground uppercase">{t("energyCert")}</dt>
                  <dd className="mt-1">
                    {property.energyRating ? (
                      <EnergyBadge rating={property.energyRating} {...energyLabels} />
                    ) : (
                      <span className="font-medium">{t("energyPending")}</span>
                    )}
                  </dd>
                </div>
              </dl>
            </section>

            <section id="pregunta" className="mt-10 scroll-mt-24 border-t border-border/70 pt-8">
              <h2 className="text-2xl font-normal">{t("ask")}</h2>
              <p className="mt-1 mb-5 text-sm text-muted-foreground">{t("askSub")}</p>
              <InquiryForm propertyId={property.id} title={title} />
            </section>
          </article>

          <aside className="hidden md:block">
            <div className="sticky top-24">
              <ContactCard title={title} slug={property.slug} />
            </div>
          </aside>
        </div>

        {similar.length > 0 && (
          <section className="mt-20">
            <h2 className="mb-8 text-3xl font-normal">{t("similar")}</h2>
            <PropertyGrid properties={similar} />
          </section>
        )}
      </div>

      <MobileContactBar title={title} slug={property.slug} />
    </>
  );
}
