import { MessageCircle } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { localePath } from "@/i18n/routing";
import { site, whatsappUrl } from "@/lib/site";
import { AccountLink } from "./account-link";
import { LocaleSwitcher } from "./locale-switcher";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";

// Solo se enlazan páginas que ya existen. Vender, Servicios, Contacto y las
// páginas legales se añaden en la fase 5.
export const navItems = [
  { href: "/propiedades?operacion=venta", key: "buy" },
  { href: "/alquiler", key: "rent" },
  { href: "/propiedades", key: "all" },
  { href: "/opiniones", key: "reviews" },
] as const;

export async function SiteHeader() {
  const locale = await getLocale();
  const t = await getTranslations("nav");
  const ts = await getTranslations("site");

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Logo href={localePath("/", locale)} homeLabel={ts("home")} />

        <nav aria-label={t("main")} className="hidden items-center gap-0.5 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-3 py-2 text-sm whitespace-nowrap text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {t(item.key)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-0.5 sm:gap-1">
          <LocaleSwitcher />
          <span className="hidden md:inline-flex">
            <AccountLink />
          </span>
          <a
            href={whatsappUrl(ts("whatsappHello", { name: site.name }))}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-1 hidden h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 sm:inline-flex"
          >
            <MessageCircle className="size-4" aria-hidden />
            {t("contact")}
          </a>
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
