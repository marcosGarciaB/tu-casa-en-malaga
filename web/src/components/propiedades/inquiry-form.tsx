"use client";

import { useActionState } from "react";
import { CheckCircle2, Loader2, Mail } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { submitInquiry } from "@/actions/inquiries";
import { ConsentCheckbox, Honeypot, PublicField, publicInput } from "@/components/forms/public-fields";
import { Link } from "@/i18n/navigation";
import type { FormState } from "@/lib/public-forms";
import { site } from "@/lib/site";

// "Pregunta por esta casa": para quien prefiere escribir un email en vez de
// llamar o usar WhatsApp. Respondemos al email que deje.
export function InquiryForm({ propertyId, title }: { propertyId?: string; title?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitInquiry, {});
  const t = useTranslations("forms");
  const locale = useLocale();
  const fe = state.fieldErrors ?? {};
  const v = state.values ?? {};

  if (state.ok) {
    return (
      <div className="flex flex-col items-center rounded-3xl bg-accent px-6 py-10 text-center">
        <CheckCircle2 className="size-10 text-primary" strokeWidth={1.5} aria-hidden />
        <p className="mt-3 font-heading text-xl">{t("inquiryOkTitle")}</p>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          {t("inquiryOkText")}
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="relative flex flex-col gap-4" noValidate>
      <Honeypot label={t("honeypot")} />
      <input type="hidden" name="locale" value={locale} />
      {propertyId && <input type="hidden" name="propertyId" value={propertyId} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <PublicField label={t("name")} name="name" error={fe.name}>
          <input id="name" name="name" autoComplete="name" defaultValue={v.name} aria-invalid={!!fe.name} className={`${publicInput} h-12`} />
        </PublicField>
        <PublicField label={t("email")} name="email" error={fe.email}>
          <input id="email" name="email" type="email" inputMode="email" autoComplete="email" defaultValue={v.email} aria-invalid={!!fe.email} className={`${publicInput} h-12`} />
        </PublicField>
      </div>
      <PublicField label={t("phone")} name="phone" optional={t("optional")} error={fe.phone}>
        <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" defaultValue={v.phone} aria-invalid={!!fe.phone} className={`${publicInput} h-12`} />
      </PublicField>
      <PublicField label={t("message")} name="message" error={fe.message}>
        <textarea
          id="message"
          name="message"
          rows={4}
          defaultValue={v.message ?? (title ? t("inquiryPrefill", { title }) : "")}
          aria-invalid={!!fe.message}
          className={`${publicInput} min-h-28 py-3 leading-relaxed`}
        />
      </PublicField>

      <ConsentCheckbox
        error={fe.consent}
        text={t.rich("inquiryConsent", {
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
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Mail className="size-4" aria-hidden />}
        {t("inquirySend")}
      </button>
    </form>
  );
}
