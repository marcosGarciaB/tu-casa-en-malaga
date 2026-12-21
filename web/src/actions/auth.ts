"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getAdmin } from "@/lib/auth";
import { getClientIp, isLoginBlocked, recordFailedLogin } from "@/lib/login-throttle";
import { createSupabaseServer } from "@/lib/supabase/server";

export type LoginState = { error?: string; email?: string };

const loginSchema = z.object({
  email: z.email("Escribe un email válido.").trim().toLowerCase(),
  password: z.string().min(1, "Escribe la contraseña."),
  next: z.string().optional(),
});

// Solo se permite volver a una página del panel (nunca a otra web).
function safeNext(next?: string) {
  return next && next.startsWith("/admin/") && !next.startsWith("//")
    ? next
    : "/admin/propiedades";
}

export async function signIn(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  const email = String(formData.get("email") ?? "");
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message, email };
  }

  // Demasiados fallos seguidos: se corta antes de mirar la contraseña.
  const ip = await getClientIp();
  if (await isLoginBlocked(parsed.data.email, ip)) {
    return { error: "Demasiados intentos fallidos. Espera 15 minutos y vuelve a probar.", email };
  }

  const supabase = await createSupabaseServer();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error) {
    await recordFailedLogin(parsed.data.email, ip);
    // Mismo mensaje para email o contraseña incorrectos: no damos pistas.
    return { error: "Email o contraseña incorrectos.", email };
  }

  if (!(await getAdmin())) {
    await recordFailedLogin(parsed.data.email, ip);
    await supabase.auth.signOut();
    return { error: "Esta cuenta no tiene acceso al panel.", email };
  }

  redirect(safeNext(parsed.data.next));
}

export async function signOut() {
  const supabase = await createSupabaseServer();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
