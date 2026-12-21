import "server-only";
import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase/server";

function adminEmails() {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

// Devuelve el administrador conectado, o null.
// Hace falta las dos cosas: sesión válida en Supabase Y email en ADMIN_EMAILS.
// Así, aunque alguien consiguiera crear una cuenta, no entraría al panel.
export async function getAdmin() {
  const supabase = await createSupabaseServer();
  const { data, error } = await supabase.auth.getUser();
  const email = data.user?.email?.toLowerCase();
  if (error || !email || !adminEmails().includes(email)) return null;
  return { id: data.user!.id, email };
}

// Para páginas y acciones del panel: si no es administrador, al login.
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
