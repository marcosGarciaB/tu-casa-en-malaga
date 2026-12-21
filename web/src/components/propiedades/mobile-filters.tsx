"use client";

import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { Search } from "@/lib/search";
import { SearchForm } from "./search-form";

// En móvil los filtros van en un panel que se abre con el botón "Filtrar".
export function MobileFilters(props: {
  zones: string[];
  types: string[];
  initial: Search;
  fixedOperation?: "venta" | "alquiler";
  action: string;
  activeCount: number;
}) {
  const [open, setOpen] = useState(false);
  const t = useTranslations("search");
  const { activeCount, ...formProps } = props;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-medium shadow-sm lg:hidden">
        <SlidersHorizontal className="size-4" aria-hidden />
        {t("filter")}
        {activeCount > 0 && (
          <span className="grid size-5 place-items-center rounded-full bg-primary text-[11px] text-primary-foreground">
            {activeCount}
          </span>
        )}
      </SheetTrigger>
      <SheetContent
        side="bottom"
        className="max-h-[90dvh] overflow-y-auto rounded-t-3xl bg-background px-5 pb-8"
      >
        <SheetHeader className="px-0 pt-6">
          <SheetTitle className="text-xl">{t("filterTitle")}</SheetTitle>
        </SheetHeader>
        <SearchForm
          {...formProps}
          variant="panel"
          onSubmitted={() => setOpen(false)}
        />
      </SheetContent>
    </Sheet>
  );
}
