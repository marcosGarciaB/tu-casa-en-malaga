"use client";

import { useTransition } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import { toast } from "sonner";
import { setReviewStatus } from "@/actions/reviews";
import { cn } from "@/lib/utils";

const btn =
  "inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-colors disabled:opacity-60";

export function ReviewModeration({ id, status }: { id: string; status: "pending" | "approved" | "rejected" }) {
  const [pending, startTransition] = useTransition();
  const set = (next: "pending" | "approved" | "rejected", message: string) =>
    startTransition(async () => {
      await setReviewStatus(id, next);
      toast.success(message);
    });

  return (
    <div className="flex flex-wrap gap-2">
      {status !== "approved" && (
        <button type="button" disabled={pending} onClick={() => set("approved", "Reseña publicada en la web.")} className={cn(btn, "bg-primary text-primary-foreground hover:bg-primary/90")}>
          <Check className="size-4" aria-hidden /> Publicar
        </button>
      )}
      {status !== "rejected" && (
        <button type="button" disabled={pending} onClick={() => set("rejected", "Reseña rechazada: no se publicará.")} className={cn(btn, "border border-border bg-card hover:bg-secondary")}>
          <X className="size-4" aria-hidden /> {status === "approved" ? "Retirar de la web" : "Rechazar"}
        </button>
      )}
      {status !== "pending" && (
        <button type="button" disabled={pending} onClick={() => set("pending", "Reseña devuelta a pendientes.")} className={cn(btn, "text-muted-foreground hover:bg-secondary")}>
          <RotateCcw className="size-4" aria-hidden /> A pendientes
        </button>
      )}
    </div>
  );
}
