"use client";

import { useEffect } from "react";

// Pantalla de error del panel (solo en español). Se queda dentro del panel, así que
// el menú sigue visible y se puede volver a otra sección.
export default function PanelError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">Algo ha fallado en el panel</h1>
      <p className="mt-3 text-muted-foreground">
        No se ha podido cargar esta sección. Prueba otra vez; si sigue igual, avisa a quien mantiene la web.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 inline-flex h-11 items-center rounded-full bg-primary px-6 font-medium text-primary-foreground"
      >
        Reintentar
      </button>
      {error.digest && (
        <p className="mt-6 text-xs text-muted-foreground">Referencia: {error.digest}</p>
      )}
    </div>
  );
}
