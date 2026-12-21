import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

// Página 404 de la web pública (en el idioma de la página).
export default function NotFound() {
  const t = useTranslations("notFound");
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center px-4 text-center">
      <h1 className="text-3xl font-normal sm:text-4xl">{t("title")}</h1>
      <p className="mt-3 text-muted-foreground">{t("text")}</p>
      <Link href="/" className="mt-8 inline-flex h-12 items-center rounded-full bg-primary px-6 font-medium text-primary-foreground">
        {t("button")}
      </Link>
    </main>
  );
}
