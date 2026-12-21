"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Loader2, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { restoreProperty } from "@/actions/properties";
import { cn } from "@/lib/utils";

export function RestoreButton({
  id,
  title,
  className,
}: {
  id: string;
  title: string;
  className?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const result = await restoreProperty(id);
          if (!result.ok) return void toast.error(result.message);
          toast.success(`"${title}" restaurada como borrador.`);
          router.refresh();
        })
      }
      className={cn(
        "inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-sm font-medium hover:bg-secondary disabled:opacity-60",
        className,
      )}
    >
      {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <RotateCcw className="size-4" aria-hidden />}
      Restaurar
    </button>
  );
}
