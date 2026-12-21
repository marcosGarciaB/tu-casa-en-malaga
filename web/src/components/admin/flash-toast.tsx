"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";

// Muestra un aviso que llega en la URL (?guardada=1, ?borrada=1...) y lo quita
// de la URL para que no se repita al recargar.
export function FlashToast({ message }: { message?: string }) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!message) return;
    toast.success(message);
    router.replace(pathname, { scroll: false });
  }, [message, pathname, router]);

  return null;
}
