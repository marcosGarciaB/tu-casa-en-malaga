import Link from "next/link";
import { ExternalLink, LogOut, Plus } from "lucide-react";
import { signOut } from "@/actions/auth";
import { AdminTabs } from "@/components/admin/admin-tabs";
import { Logo } from "@/components/layout/logo";
import { getInboxCounts } from "@/db/queries/inbox";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const counts = await getInboxCounts();

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Logo compact />
          </div>
          <nav className="flex items-center gap-1">
            <Link
              href="/admin/propiedades/nueva"
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="size-4" aria-hidden />
              <span className="hidden sm:inline">Nueva casa</span>
              <span className="sm:hidden">Nueva</span>
            </Link>
            <Link
              href="/"
              target="_blank"
              title="Ver la web"
              className="grid size-11 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <ExternalLink className="size-4" aria-hidden />
              <span className="sr-only">Ver la web</span>
            </Link>
            <form action={signOut}>
              <button
                type="submit"
                title={`Salir (${admin.email})`}
                className="grid size-11 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <LogOut className="size-4" aria-hidden />
                <span className="sr-only">Salir</span>
              </button>
            </form>
          </nav>
        </div>
        <div className="border-t border-border/50">
          <AdminTabs unread={counts.unreadMessages} pendingReviews={counts.pendingReviews} />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">{children}</main>
    </>
  );
}
