"use client";

import { useState } from "react";
import { Menu, MessageCircle, Phone } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Link } from "@/i18n/navigation";
import { phoneUrl, site, whatsappUrl } from "@/lib/site";
import { AccountLink } from "./account-link";

const links = [
  { href: "/", key: "home" },
  { href: "/propiedades?operacion=venta", key: "buy" },
  { href: "/alquiler", key: "rent" },
  { href: "/propiedades", key: "all" },
  { href: "/opiniones", key: "reviews" },
] as const;

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const t = useTranslations("nav");
  const ts = useTranslations("site");

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        className="grid size-11 place-items-center rounded-full text-foreground transition-colors hover:bg-secondary lg:hidden"
        aria-label={t("openMenu")}
      >
        <Menu className="size-5" aria-hidden />
      </SheetTrigger>
      <SheetContent side="right" className="w-[85%] max-w-sm bg-background p-0">
        <SheetHeader className="border-b border-border/60 px-6 py-5">
          <SheetTitle className="text-xl">{site.name}</SheetTitle>
        </SheetHeader>
        <nav aria-label={t("mobileMenu")} className="flex flex-col px-3 py-2">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="flex min-h-12 items-center rounded-xl px-3 text-lg transition-colors hover:bg-secondary"
            >
              {t(link.key)}
            </Link>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-2 border-t border-border/60 p-6">
          <a
            href={whatsappUrl(ts("whatsappHello", { name: site.name }))}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 items-center justify-center gap-2 rounded-full bg-primary font-medium text-primary-foreground"
          >
            <MessageCircle className="size-4" aria-hidden />
            {t("whatsapp")}
          </a>
          <a
            href={phoneUrl()}
            className="flex h-12 items-center justify-center gap-2 rounded-full border border-border font-medium"
          >
            <Phone className="size-4" aria-hidden />
            {site.phone}
          </a>
          <AccountLink variant="menu" />
        </div>
      </SheetContent>
    </Sheet>
  );
}
