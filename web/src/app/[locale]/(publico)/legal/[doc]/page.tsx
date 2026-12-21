import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getLegalDoc, legalDocs } from "@/content/legal";
import { routing } from "@/i18n/routing";
import { alternates } from "@/lib/seo";
import { site } from "@/lib/site";

type Props = { params: Promise<{ locale: string; doc: string }> };

// Se generan las 3 páginas × 2 idiomas al construir la web.
export function generateStaticParams() {
  return routing.locales.flatMap((locale) => legalDocs.map((doc) => ({ locale, doc })));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, doc } = await params;
  const content = getLegalDoc(doc, locale);
  if (!content) return {};
  return {
    title: content.title,
    description: content.description,
    alternates: alternates(`/legal/${doc}`, locale),
  };
}

export default async function LegalPage({ params }: Props) {
  const { locale, doc } = await params;
  setRequestLocale(locale);
  const content = getLegalDoc(doc, locale);
  if (!content) notFound();
  const t = await getTranslations("legal");

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-3xl font-normal sm:text-5xl">{content.title}</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        {t("updated", { date: site.legal.updated })}
      </p>
      <div className="mt-10 space-y-8">
        {content.sections.map((s) => (
          <section key={s.heading}>
            <h2 className="font-sans text-lg font-semibold tracking-normal">{s.heading}</h2>
            <div className="mt-2 space-y-3 leading-relaxed text-muted-foreground">
              {s.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
