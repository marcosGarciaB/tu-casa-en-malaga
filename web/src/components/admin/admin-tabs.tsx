"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Mail, Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function AdminTabs({ unread, pendingReviews }: { unread: number; pendingReviews: number }) {
  const pathname = usePathname();
  const tabs = [
    { href: "/admin/propiedades", label: "Casas", icon: Home, badge: 0 },
    { href: "/admin/mensajes", label: "Mensajes", icon: Mail, badge: unread },
    { href: "/admin/resenas", label: "Reseñas", icon: Star, badge: pendingReviews },
  ];

  return (
    <nav aria-label="Secciones del panel" className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 [scrollbar-width:none] sm:px-6">
      {tabs.map(({ href, label, icon: Icon, badge }) => {
        const active = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative inline-flex h-12 shrink-0 items-center gap-2 px-3 text-sm transition-colors",
              active ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="size-4" aria-hidden />
            {label}
            {badge > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground tabular-nums">
                {badge}
              </span>
            )}
            {active && <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-primary" aria-hidden />}
          </Link>
        );
      })}
    </nav>
  );
}
