"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

// Pantalla de error de la web pública: sale cuando algo falla al cargar una página
// (por ejemplo, si la base de datos no responde). No enseña el detalle técnico.
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("error");

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center px-4 text-center">
      <h1 className="text-3xl font-normal sm:text-4xl">{t("title")}</h1>
      <p className="mt-3 text-muted-foreground">{t("text")}</p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-12 items-center rounded-full bg-primary px-6 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          {t("retry")}
        </button>
        <Link
          href="/"
          className="inline-flex h-12 items-center rounded-full border border-border px-6 font-medium transition-colors hover:bg-secondary"
        >
          {t("home")}
        </Link>
      </div>
      {error.digest && (
        <p className="mt-8 text-xs text-muted-foreground">
          {t("reference")}: {error.digest}
        </p>
      )}
    </main>
  );
}
