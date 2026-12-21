import type { Metadata } from "next";
import { Toaster } from "@/components/ui/sonner";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { fraunces, geist } from "../fonts";
import "../globals.css";

// Layout raíz del panel (solo en español). El panel nunca debe salir en Google.
export const metadata: Metadata = {
  title: { default: "Inicio de sesión", template: `%s · ${site.name}` },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="es"
      className={cn("font-sans", geist.variable, fraunces.variable)}
    >
      <body className="min-h-dvh bg-background text-foreground antialiased">
        <div className="min-h-dvh bg-secondary/50">
          {children}
          <Toaster position="top-center" richColors closeButton />
        </div>
      </body>
    </html>
  );
}
