import Link from "next/link";
import { Star } from "lucide-react";
import { ReviewModeration } from "@/components/admin/review-moderation";
import { Stars } from "@/components/reviews/stars";
import { countReviewsByStatus, listReviewsForAdmin } from "@/db/queries/inbox";
import { requireAdmin } from "@/lib/auth";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const tabs = [
  { key: "pending", label: "Pendientes" },
  { key: "approved", label: "Publicadas" },
  { key: "rejected", label: "Rechazadas" },
] as const;

const dateFmt = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", year: "numeric" });

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string }>;
}) {
  await requireAdmin();
  const { estado } = await searchParams;
  const status = tabs.find((t) => t.key === estado)?.key ?? "pending";
  const [items, counts] = await Promise.all([listReviewsForAdmin(status), countReviewsByStatus()]);

  return (
    <>
      <h1 className="text-3xl font-normal sm:text-4xl">Reseñas</h1>
      <p className="mt-1 text-muted-foreground">
        Las reseñas no salen en la web hasta que las publicas. Publica también las negativas
        si son reales: da confianza y lo exige la normativa de consumo.
      </p>

      <nav className="mt-6 flex gap-1 overflow-x-auto [scrollbar-width:none]">
        {tabs.map((t) => (
          <Link
            key={t.key}
            href={t.key === "pending" ? "/admin/resenas" : `/admin/resenas?estado=${t.key}`}
            aria-current={t.key === status ? "page" : undefined}
            className={cn(
              "inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm transition-colors",
              t.key === status ? "bg-foreground text-background" : "bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
            <span className="text-xs tabular-nums opacity-70">{counts[t.key] ?? 0}</span>
          </Link>
        ))}
      </nav>

      {items.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <Star className="size-10 text-muted-foreground" strokeWidth={1.25} aria-hidden />
          <p className="mt-4 font-heading text-xl">
            {status === "pending" ? "No hay reseñas pendientes" : "No hay reseñas aquí"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Los clientes las dejan en la página «Opiniones» de la web.
          </p>
        </div>
      ) : (
        <ul className="mt-6 grid gap-3 md:grid-cols-2">
          {items.map((r) => (
            <li key={r.id} className="flex flex-col rounded-3xl border border-border/70 bg-card p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{r.name}</p>
                  {r.email && <p className="text-sm text-muted-foreground">{r.email}</p>}
                </div>
                <time className="shrink-0 text-sm text-muted-foreground">{dateFmt.format(r.createdAt)}</time>
              </div>
              <Stars value={r.rating} className="mt-3" />
              <p className="mt-3 flex-1 leading-relaxed whitespace-pre-line">{r.text}</p>
              <div className="mt-4">
                <ReviewModeration id={r.id} status={r.status} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
