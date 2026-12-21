"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { archiveProperty } from "@/actions/properties";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

// "Borrar" una casa = archivarla (activo = 0). No se pierde: se puede restaurar.
export function ArchivePropertyDialog({
  id,
  title,
  open,
  onOpenChange,
  redirectTo,
}: {
  id: string;
  title: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** A dónde ir después (por ejemplo, desde la página de edición vuelve a la lista). */
  redirectTo?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const archive = () =>
    startTransition(async () => {
      const result = await archiveProperty(id);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      onOpenChange(false);
      toast.success(`"${title}" se ha quitado. Está en Archivadas por si la necesitas.`);
      if (redirectTo) router.push(redirectTo);
      router.refresh();
    });

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="rounded-3xl p-6 sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-heading text-xl font-normal">
            ¿Quitar esta casa?
          </AlertDialogTitle>
          <AlertDialogDescription>
            <strong className="text-foreground">{title}</strong> dejará de verse en la web
            y en la lista de casas. No se borra: queda en <em>Archivadas</em> con sus fotos
            y se puede restaurar cuando quieras.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="-mx-6 -mb-6 rounded-b-3xl p-4 sm:px-6">
          <AlertDialogCancel className="h-11 rounded-full px-5">Cancelar</AlertDialogCancel>
          <button
            type="button"
            disabled={pending}
            onClick={archive}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-destructive px-5 text-sm font-medium text-white hover:bg-destructive/90 disabled:opacity-70"
          >
            {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
            Sí, quitar
          </button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
