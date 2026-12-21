import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { toQueryString, type Search } from "@/lib/search";
import { cn } from "@/lib/utils";

const sortOptions = [
  { value: undefined, key: "newest" },
  { value: "precio-asc", key: "priceAsc" },
  { value: "precio-desc", key: "priceDesc" },
] as const;

export function SortLinks({ search, basePath }: { search: Search; basePath: string }) {
  const t = useTranslations("listing");
  return (
    <nav aria-label={t("sort")} className="flex gap-1 overflow-x-auto [scrollbar-width:none]">
      {sortOptions.map((opt) => {
        const active = search.orden === opt.value;
        return (
          <Link
            key={opt.key}
            href={`${basePath}${toQueryString({ ...search, orden: opt.value, pagina: undefined })}`}
            aria-current={active ? "true" : undefined}
            scroll={false}
            className={cn(
              "inline-flex h-10 shrink-0 items-center rounded-full px-4 text-sm transition-colors",
              active
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground",
            )}
          >
            {t(opt.key)}
          </Link>
        );
      })}
    </nav>
  );
}

export function Pagination({
  search,
  basePath,
  page,
  pages,
}: {
  search: Search;
  basePath: string;
  page: number;
  pages: number;
}) {
  const t = useTranslations("listing");
  if (pages <= 1) return null;
  const href = (p: number) =>
    `${basePath}${toQueryString({ ...search, pagina: p === 1 ? undefined : p })}`;

  const linkClass =
    "inline-flex h-11 min-w-11 items-center justify-center gap-1 rounded-full px-4 text-sm transition-colors hover:bg-secondary";

  return (
    <nav aria-label={t("pages")} className="mt-14 flex items-center justify-center gap-1">
      {page > 1 && (
        <Link href={href(page - 1)} className={linkClass}>
          <ChevronLeft className="size-4" aria-hidden /> {t("previous")}
        </Link>
      )}
      {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
        <Link
          key={p}
          href={href(p)}
          aria-current={p === page ? "page" : undefined}
          className={cn(linkClass, "px-0", p === page && "bg-foreground text-background hover:bg-foreground")}
        >
          {p}
        </Link>
      ))}
      {page < pages && (
        <Link href={href(page + 1)} className={linkClass}>
          {t("next")} <ChevronRight className="size-4" aria-hidden />
        </Link>
      )}
    </nav>
  );
}
