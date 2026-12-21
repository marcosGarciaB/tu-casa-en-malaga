import { redirect } from "next/navigation";
import { Logo } from "@/components/layout/logo";
import { getAdmin } from "@/lib/auth";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const configured =
    !!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY &&
    !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.startsWith("PEGA_AQUI");

  // Si ya hay sesión de administrador, directo al panel.
  if (configured && (await getAdmin())) redirect("/admin/propiedades");
  const { next } = await searchParams;

  return (
    <main className="grid min-h-dvh place-items-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <div className="rounded-3xl border border-border/70 bg-card p-6 shadow-[0_20px_60px_-30px_rgba(20,35,80,0.25)] sm:p-8">
          <h1 className="text-2xl font-normal">Inicio de sesión</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Entra para añadir, editar o quitar casas.
          </p>
          {configured ? (
            <LoginForm next={next} />
          ) : (
            <p className="mt-6 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 dark:bg-amber-400/10 dark:text-amber-200">
              El login todavía no está configurado: falta la clave de Supabase en{" "}
              <code>.env.local</code> (ver README).
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
