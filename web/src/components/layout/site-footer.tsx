import { Mail, MapPin, Phone } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { localePath } from "@/i18n/routing";
import { phoneUrl, site } from "@/lib/site";
import { Logo } from "./logo";
import { navItems } from "./site-header";

export async function SiteFooter() {
  const locale = await getLocale();
  const t = await getTranslations("footer");
  const tn = await getTranslations("nav");
  const ts = await getTranslations("site");

  return (
    <footer className="mt-24 border-t border-border/60 bg-secondary/40">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="space-y-4">
          <Logo href={localePath("/", locale)} homeLabel={ts("home")} />
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">{ts("description")}</p>
        </div>

        <div>
          <h2 className="mb-4 font-sans text-sm font-semibold tracking-normal">{t("explore")}</h2>
          <ul className="space-y-1 text-sm text-muted-foreground">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex min-h-11 items-center hover:text-foreground">
                  {tn(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-4 font-sans text-sm font-semibold tracking-normal">{t("contact")}</h2>
          <ul className="space-y-1 text-sm text-muted-foreground">
            <li>
              <a href={phoneUrl()} className="inline-flex min-h-11 items-center gap-2 hover:text-foreground">
                <Phone className="size-4" aria-hidden /> {site.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${site.email}`} className="inline-flex min-h-11 items-center gap-2 hover:text-foreground">
                <Mail className="size-4" aria-hidden /> {site.email}
              </a>
            </li>
            <li className="inline-flex min-h-11 items-center gap-2">
              <MapPin className="size-4" aria-hidden /> {site.city}
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border/60">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 text-xs text-muted-foreground sm:px-6">
          <p>
            © {new Date().getFullYear()} {site.name} · TCM Real Estate
          </p>
          <nav aria-label={t("legal")}>
            <ul className="flex flex-wrap justify-end gap-x-4">
              {(
                [
                  ["/legal/aviso-legal", "legalNotice"],
                  ["/legal/privacidad", "privacy"],
                  ["/legal/cookies", "cookies"],
                ] as const
              ).map(([href, key]) => (
                <li key={href}>
                  <Link href={href} className="inline-flex min-h-11 items-center hover:text-foreground">
                    {t(key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
