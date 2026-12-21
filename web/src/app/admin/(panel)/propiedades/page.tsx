import Link from "next/link";
import { Camera, Plus, Search, Star } from "lucide-react";
import { FlashToast } from "@/components/admin/flash-toast";
import { PropertyRowActions } from "@/components/admin/property-row-actions";
import { RestoreButton } from "@/components/admin/restore-button";
import { StatusBadge } from "@/components/admin/status-badge";
import { EnergyBadge } from "@/components/propiedades/energy-badge";
import { countByStatus, listAdminProperties } from "@/db/queries/admin";
import { requireAdmin } from "@/lib/auth";
import { formatPrice, operationLabel } from "@/lib/format";
import { statusValues } from "@/lib/property-schema";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{
  estado?: string;
  q?: string;
  guardada?: string;
  creada?: string;
}>;

const tabLabel: Record<(typeof statusValues)[number], string> = {
  published: "Publicadas",
  draft: "Borradores",
  reserved: "Reservadas",
  sold: "Vendidas",
};

const dateFmt = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short" });

export default async function AdminPropertiesPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const params = await searchParams;
  const archived = params.estado === "archivadas";
  const status = statusValues.find((s) => s === params.estado);
  const q = params.q?.trim().slice(0, 80) || undefined;

  const [rows, counts] = await Promise.all([
    listAdminProperties({ status, q, archived }),
    countByStatus(),
  ]);
  const byStatus = counts.byStatus;
  const total = Object.values(byStatus).reduce((a, b) => a + (b ?? 0), 0);

  const flash = params.creada
    ? "Casa creada."
    : params.guardada
      ? "Cambios guardados."
      : undefined;

  const tabHref = (s?: string) => {
    const qs = new URLSearchParams();
    if (s) qs.set("estado", s);
    if (q) qs.set("q", q);
    const str = qs.toString();
    return `/admin/propiedades${str ? `?${str}` : ""}`;
  };

  return (
    <>
      <FlashToast message={flash} />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-normal sm:text-4xl">Casas</h1>
          <p className="mt-1 text-muted-foreground">
            {total} activas · {byStatus.published ?? 0} publicadas en la web
          </p>
        </div>
        <form action="/admin/propiedades" className="relative w-full sm:w-72">
          {(status || archived) && (
            <input type="hidden" name="estado" value={archived ? "archivadas" : status} />
          )}
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Buscar por título, zona o referencia"
            aria-label="Buscar casas"
            className="h-11 w-full rounded-full border border-input bg-card pr-4 pl-10 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
          />
        </form>
      </div>

      <nav aria-label="Filtrar por estado" className="mt-6 -mx-4 flex gap-1 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0">
        {[undefined, ...statusValues, "archivadas" as const].map((s) => {
          const active = s === "archivadas" ? archived : !archived && s === status;
          const n = s === "archivadas" ? counts.archived : s ? (byStatus[s] ?? 0) : total;
          return (
            <Link
              key={s ?? "todas"}
              href={tabHref(s)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm transition-colors",
                active ? "bg-foreground text-background" : "bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {s === "archivadas" ? "Archivadas" : s ? tabLabel[s] : "Todas"}
              <span className={cn("text-xs tabular-nums", active ? "text-background/70" : "text-muted-foreground/70")}>{n}</span>
            </Link>
          );
        })}
      </nav>

      {rows.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <p className="font-heading text-xl">
            {archived
              ? "No hay casas archivadas"
              : q || status
                ? "No hay casas con este filtro"
                : "Todavía no hay casas"}
          </p>
          <Link
            href="/admin/propiedades/nueva"
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground"
          >
            <Plus className="size-4" aria-hidden /> Añadir una casa
          </Link>
        </div>
      ) : (
        <ul className="mt-6 overflow-hidden rounded-3xl border border-border/70 bg-card">
          {/* Cabecera de la tabla, solo en ordenador. */}
          <li
            aria-hidden
            className={cn(
              "hidden gap-4 border-b border-border/70 px-5 py-3 text-xs font-medium tracking-wide text-muted-foreground uppercase md:grid",
              archived ? "grid-cols-[1fr_140px_130px_90px_70px_120px]" : "grid-cols-[1fr_140px_130px_90px_70px_44px]",
            )}
          >
            <span>Casa</span>
            <span>Precio</span>
            <span>Estado</span>
            <span>Energía</span>
            <span>Cambio</span>
            <span />
          </li>
          {rows.map((p) => (
            <li
              key={p.id}
              className={cn(
                "relative grid items-center gap-x-4 gap-y-2 border-b border-border/60 px-5 py-4 transition-colors last:border-0 hover:bg-secondary/40",
                archived
                  ? "grid-cols-[1fr_auto] md:grid-cols-[1fr_140px_130px_90px_70px_120px]"
                  : "grid-cols-[1fr_44px] md:grid-cols-[1fr_140px_130px_90px_70px_44px]",
              )}
            >
              <div className="min-w-0">
                <Link
                  href={`/admin/propiedades/${p.id}`}
                  className="line-clamp-1 font-medium hover:text-primary"
                >
                  {p.title}
                </Link>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
                  <span>{operationLabel[p.operation]} · {p.type} · {p.zone}</span>
                  {p.featured && (
                    <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                      <Star className="size-3.5 fill-current" aria-hidden /> Destacada
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1" title="Fotos">
                    <Camera className="size-3.5" aria-hidden /> {p.photos}
                  </span>
                </p>
              </div>

              {/* En móvil: precio, estado y energía en una línea debajo del título. */}
              <div className="col-span-2 row-start-2 flex flex-wrap items-center gap-3 md:contents">
                <span className="font-semibold tabular-nums md:font-medium">
                  {formatPrice(p.price, p.operation)}
                </span>
                <span className="flex flex-col gap-1">
                  <StatusBadge status={p.status} />
                  {p.status === "reserved" && p.reservedBy && (
                    <span className="text-xs text-muted-foreground">por {p.reservedBy}</span>
                  )}
                </span>
                <span>
                  {p.energyRating ? (
                    <EnergyBadge rating={p.energyRating} />
                  ) : (
                    <span className="text-xs text-amber-700 dark:text-amber-300">Sin etiqueta</span>
                  )}
                </span>
                <span className="hidden text-sm text-muted-foreground md:inline">
                  {dateFmt.format(p.updatedAt)}
                </span>
              </div>

              <div className="col-start-2 row-start-1 md:col-start-auto md:row-start-auto">
                {p.isActive ? (
                  <PropertyRowActions id={p.id} slug={p.slug} title={p.title} status={p.status} />
                ) : (
                  <RestoreButton id={p.id} title={p.title} className="px-3" />
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
