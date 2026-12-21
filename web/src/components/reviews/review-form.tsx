"use client";

import { useActionState, useState } from "react";
import { CheckCircle2, Loader2, Star } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { submitReview } from "@/actions/reviews";
import { ConsentCheckbox, Honeypot, PublicField, publicInput } from "@/components/forms/public-fields";
import { Link } from "@/i18n/navigation";
import type { FormState } from "@/lib/public-forms";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";


export function ReviewForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(submitReview, {});
  const t = useTranslations("reviews");
  const tf = useTranslations("forms");
  const locale = useLocale();
  const ratingLabels = ["", t("r1"), t("r2"), t("r3"), t("r4"), t("r5")];
  const [rating, setRating] = useState(Number(state.values?.rating) || 0);
  const [hover, setHover] = useState(0);
  const fe = state.fieldErrors ?? {};
  const v = state.values ?? {};
  const shown = hover || rating;

  if (state.ok) {
    return (
      <div className="flex flex-col items-center rounded-3xl bg-accent px-6 py-10 text-center">
        <CheckCircle2 className="size-10 text-primary" strokeWidth={1.5} aria-hidden />
        <p className="mt-3 font-heading text-xl">{t("okTitle")}</p>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          {t("okText")}
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="relative flex flex-col gap-5" noValidate>
      <Honeypot label={tf("honeypot")} />
      <input type="hidden" name="locale" value={locale} />

      <fieldset>
        <legend className="mb-2 text-sm font-medium">{t("yourRating")}</legend>
        <div className="flex items-center gap-3">
          <div role="radiogroup" aria-label={t("rating")} className="flex" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={rating === n}
                aria-label={t("star", { count: n })}
                onClick={() => setRating(n)}
                onMouseEnter={() => setHover(n)}
                className="grid size-11 place-items-center rounded-full transition-transform outline-none hover:scale-110 focus-visible:ring-3 focus-visible:ring-ring/40"
              >
                <Star
                  className={cn("size-7 transition-colors", n <= shown ? "text-(--gold)" : "text-border")}
                  fill="currentColor"
                  strokeWidth={0}
                  aria-hidden
                />
              </button>
            ))}
          </div>
          <span className="text-sm text-muted-foreground">{ratingLabels[shown]}</span>
        </div>
        <input type="hidden" name="rating" value={rating || ""} />
        {fe.rating && <p role="alert" className="mt-1 text-sm text-destructive">{fe.rating}</p>}
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <PublicField label={tf("name")} name="name" error={fe.name}>
          <input id="name" name="name" autoComplete="name" defaultValue={v.name} placeholder={t("namePlaceholder")} aria-invalid={!!fe.name} className={`${publicInput} h-12`} />
        </PublicField>
        <PublicField label={tf("email")} name="email" optional={tf("optional")} error={fe.email}>
          <input id="email" name="email" type="email" inputMode="email" autoComplete="email" defaultValue={v.email} placeholder={t("emailPlaceholder")} aria-invalid={!!fe.email} className={`${publicInput} h-12`} />
        </PublicField>
      </div>

      <PublicField label={t("text")} name="text" error={fe.text}>
        <textarea id="text" name="text" rows={5} defaultValue={v.text} placeholder={t("textPlaceholder")} aria-invalid={!!fe.text} className={`${publicInput} min-h-32 py-3 leading-relaxed`} />
      </PublicField>

      <ConsentCheckbox
        error={fe.consent}
        text={t.rich("consent", {
          name: site.name,
          link: (chunks) => (
            <Link href="/legal/privacidad" target="_blank" className="font-medium text-foreground underline underline-offset-2">
              {chunks}
            </Link>
          ),
        })}
      />

      {state.error && (
        <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-70 sm:self-start"
      >
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
        {t("send")}
      </button>
    </form>
  );
}
