import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ListingView } from "@/components/propiedades/listing-view";
import { alternates } from "@/lib/seo";
import { parseSearch, type RawSearchParams } from "@/lib/search";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<RawSearchParams>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "listing" });
  return {
    title: t("metaAll"),
    description: t("metaAllDesc"),
    alternates: alternates("/propiedades", locale),
  };
}

export default async function PropertiesPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("listing");
  const search = parseSearch(await searchParams);
  const title =
    search.operacion === "venta"
      ? t("titleSale")
      : search.operacion === "alquiler"
        ? t("titleRent")
        : t("titleAll");

  return <ListingView search={search} basePath="/propiedades" title={title} subtitle={t("subtitle")} />;
}
