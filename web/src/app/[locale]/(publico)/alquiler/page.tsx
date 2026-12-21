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
    title: t("titleRent"),
    description: t("metaRentDesc"),
    alternates: alternates("/alquiler", locale),
  };
}

export default async function RentPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("listing");
  // En esta página la operación siempre es alquiler, venga lo que venga en la URL.
  const search = { ...parseSearch(await searchParams), operacion: "alquiler" as const };

  return (
    <ListingView
      search={search}
      basePath="/alquiler"
      title={t("titleRent")}
      subtitle={t("subtitleRent")}
      fixedOperation="alquiler"
    />
  );
}
