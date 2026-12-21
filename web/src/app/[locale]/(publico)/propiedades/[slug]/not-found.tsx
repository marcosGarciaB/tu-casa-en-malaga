import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function PropertyNotFound() {
  const t = useTranslations("property");
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <h1 className="text-3xl font-normal sm:text-4xl">{t("notFoundTitle")}</h1>
      <p className="mt-3 text-muted-foreground">{t("notFoundText")}</p>
      <Link
        href="/propiedades"
        className="mt-8 inline-flex h-12 items-center rounded-full bg-primary px-6 font-medium text-primary-foreground"
      >
        {t("notFoundButton")}
      </Link>
    </div>
  );
}
