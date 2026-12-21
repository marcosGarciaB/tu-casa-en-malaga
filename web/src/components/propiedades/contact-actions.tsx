import { Mail, MessageCircle, Phone } from "lucide-react";
import { useTranslations } from "next-intl";
import { AgentLine } from "@/components/layout/agent";
import { phoneUrl, site, whatsappUrl } from "@/lib/site";

// Columna lateral de la ficha en tablet y ordenador.
// `title` es el título en el idioma de la página.
export function ContactCard({ title, slug }: { title: string; slug: string }) {
  const t = useTranslations("property");
  const ts = useTranslations("site");
  return (
    <div className="rounded-3xl border border-border/70 bg-card p-6 shadow-[0_20px_60px_-30px_rgba(20,35,80,0.22)]">
      <AgentLine role={ts("agentRole")} fallback={t("agentFallback")} />
      <div className="my-5 h-px bg-border/70" />
      <p className="font-heading text-xl">{t("interested")}</p>
      <p className="mt-1 text-sm text-muted-foreground">{t("interestedSub")}</p>
      <div className="mt-5 flex flex-col gap-2">
        <a
          href={whatsappUrl(t("whatsappMessage", { title, slug }))}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <MessageCircle className="size-4" aria-hidden />
          WhatsApp
        </a>
        <a
          href={phoneUrl()}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-border font-medium transition-colors hover:bg-secondary"
        >
          <Phone className="size-4" aria-hidden />
          {site.phone}
        </a>
        <a
          href="#pregunta"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full text-sm font-medium text-primary transition-colors hover:bg-accent"
        >
          <Mail className="size-4" aria-hidden />
          {t("askEmail")}
        </a>
      </div>
    </div>
  );
}

// Barra fija abajo en móvil: llamar o escribir siempre a mano del pulgar.
export function MobileContactBar({ title, slug }: { title: string; slug: string }) {
  const t = useTranslations("property");
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border/70 bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
      <div className="mx-auto flex max-w-md gap-2">
        <a
          href={phoneUrl()}
          className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full border border-border bg-card font-medium"
        >
          <Phone className="size-4" aria-hidden />
          {t("call")}
        </a>
        <a
          href="#pregunta"
          aria-label={t("askEmail")}
          className="grid size-12 shrink-0 place-items-center rounded-full border border-border bg-card"
        >
          <Mail className="size-4" aria-hidden />
        </a>
        <a
          href={whatsappUrl(t("whatsappMessage", { title, slug }))}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-primary font-medium text-primary-foreground"
        >
          <MessageCircle className="size-4" aria-hidden />
          WhatsApp
        </a>
      </div>
    </div>
  );
}
