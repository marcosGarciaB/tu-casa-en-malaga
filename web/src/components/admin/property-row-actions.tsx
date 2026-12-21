"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Archive, ExternalLink, MoreHorizontal, Pencil } from "lucide-react";
import { toast } from "sonner";
import { setPropertyStatus } from "@/actions/properties";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { statusLabel, statusValues } from "@/lib/property-schema";
import { ArchivePropertyDialog } from "./archive-property-dialog";

type Props = {
  id: string;
  slug: string;
  title: string;
  status: (typeof statusValues)[number];
};

export function PropertyRowActions({ id, slug, title, status }: Props) {
  const [pending, startTransition] = useTransition();
  const [confirmArchive, setConfirmArchive] = useState(false);

  const changeStatus = (next: (typeof statusValues)[number]) =>
    startTransition(async () => {
      const result = await setPropertyStatus(id, next);
      if (result.ok) toast.success(`"${title}" ahora está: ${statusLabel[next].toLowerCase()}.`);
      else toast.error(result.message);
    });

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          disabled={pending}
          aria-label={`Acciones de ${title}`}
          className="grid size-11 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-50"
        >
          <MoreHorizontal className="size-5" aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60 rounded-2xl p-1.5">
          <DropdownMenuItem
            render={<Link href={`/admin/propiedades/${id}`} />}
            className="min-h-10 rounded-xl px-3"
          >
            <Pencil /> Editar
          </DropdownMenuItem>
          {status === "published" && (
            <DropdownMenuItem
              render={<Link href={`/propiedades/${slug}`} target="_blank" />}
              className="min-h-10 rounded-xl px-3"
            >
              <ExternalLink /> Ver en la web
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuLabel className="px-3">Cambiar estado</DropdownMenuLabel>
            {statusValues
              .filter((s) => s !== status)
              .map((s) => (
                <DropdownMenuItem
                  key={s}
                  onClick={() => changeStatus(s)}
                  className="min-h-10 rounded-xl px-3"
                >
                  {s === "published" ? "Publicar" : `Pasar a ${statusLabel[s].toLowerCase()}`}
                </DropdownMenuItem>
              ))}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onClick={() => setConfirmArchive(true)}
            className="min-h-10 rounded-xl px-3"
          >
            <Archive /> Quitar (archivar)
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ArchivePropertyDialog
        id={id}
        title={title}
        open={confirmArchive}
        onOpenChange={setConfirmArchive}
      />
    </>
  );
}
