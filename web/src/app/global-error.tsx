"use client";

// Último recurso: sale solo si falla el diseño base de la web (más grave que un error
// de página). Sustituye a todo el documento, así que no puede usar el idioma, los
// estilos ni la fuente de la web: va con estilos mínimos y en los dos idiomas.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="es">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 16px",
          textAlign: "center",
          fontFamily: "system-ui, sans-serif",
          color: "#1a1a1a",
        }}
      >
        <h1 style={{ fontSize: 28, fontWeight: 500, margin: 0 }}>Algo ha ido mal</h1>
        <p style={{ marginTop: 12, color: "#666", maxWidth: 420 }}>
          Ha ocurrido un error inesperado. Vuelve a intentarlo en unos momentos.
        </p>
        <p style={{ marginTop: 4, color: "#666", maxWidth: 420 }}>
          Something went wrong. Please try again in a moment.
        </p>
        <button
          type="button"
          onClick={reset}
          style={{
            marginTop: 28,
            height: 48,
            padding: "0 24px",
            borderRadius: 999,
            border: 0,
            background: "#1a1a1a",
            color: "#fff",
            fontSize: 16,
            cursor: "pointer",
          }}
        >
          Reintentar / Retry
        </button>
      </body>
    </html>
  );
}
