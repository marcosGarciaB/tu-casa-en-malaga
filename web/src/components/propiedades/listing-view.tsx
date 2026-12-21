import { SearchX } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { getFilterOptions, searchProperties } from "@/db/queries/properties";
import { Link } from "@/i18n/navigation";
import type { Search } from "@/lib/search";
import { Pagination, SortLinks } from "./listing-controls";
import { MobileFilters } from "./mobile-filters";
import { PropertyGrid } from "./property-card";
import { SearchForm } from "./search-form";

type Props = {
  search: Search;
  basePath: string;
  title: string;
  subtitle: string;
  fixedOperation?: "venta" | "alquiler";
};

// Listado común de /propiedades y /alquiler: filtros a la izquierda en
// ordenador y en un panel "Filtrar" en móvil.
export async function ListingView({ search, basePath, title, subtitle, fixedOperation }: Props) {
  const [result, options, t, ts] = await Promise.all([
    searchProperties(search),
    getFilterOptions(),
    getTranslations("listing"),
    getTranslations("search"),
  ]);
  const bold = (chunks: React.ReactNode) => <strong className="font-medium text-foreground">{chunks}</strong>;

  const activeCount = [search.q, search.zona, search.tipo, search.precioMax, search.dormitorios].filter(
    Boolean,
  ).length + (fixedOperation ? 0 : search.operacion ? 1 : 0);

  const formProps = {
    zones: options.zones,
    types: options.types,
    initial: search,
    fixedOperation,
    action: basePath,
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="mb-8">
        <h1 className="text-3xl font-normal sm:text-5xl">{title}</h1>
        <p className="mt-2 text-muted-foreground">
          {search.q ? t.rich("resultsFor", { q: search.q, b: bold }) : subtitle}
        </p>
      </header>

      <div className="lg:grid lg:grid-cols-[260px_1fr] lg:gap-12">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-3xl border border-border/70 bg-card p-5">
            <h2 className="mb-4 font-sans text-sm font-semibold tracking-normal">{ts("filters")}</h2>
            <SearchForm {...formProps} variant="panel" />
            {activeCount > 0 && (
              <Link
                href={basePath}
                className="mt-3 flex h-10 items-center justify-center text-sm text-muted-foreground hover:text-foreground"
              >
                {ts("clearFilters")}
              </Link>
            )}
          </div>
        </aside>

        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {t.rich("found", { count: result.total, b: bold })}
            </p>
            <div className="flex w-full items-center gap-2 sm:w-auto">
              <MobileFilters {...formProps} activeCount={activeCount} />
              <SortLinks search={search} basePath={basePath} />
            </div>
          </div>

          {result.items.length > 0 ? (
            <>
              {/* Dos columnas: en ordenador el panel de filtros ocupa la tercera. */}
              <PropertyGrid properties={result.items} priorityCount={2} twoColumns />
              <Pagination
                search={search}
                basePath={basePath}
                page={result.page}
                pages={result.pages}
              />
            </>
          ) : (
            <div className="flex flex-col items-center rounded-3xl border border-dashed border-border px-6 py-16 text-center">
              <SearchX className="size-10 text-muted-foreground" strokeWidth={1.25} aria-hidden />
              <p className="mt-4 font-heading text-xl">{t("emptyTitle")}</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                {t("emptyText")}
              </p>
              <Link
                href={basePath}
                className="mt-6 inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground"
              >
                {t("emptyButton")}
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
