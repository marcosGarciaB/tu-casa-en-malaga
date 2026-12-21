"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { reservations } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { toFieldErrors, type FormState } from "@/lib/public-forms";

// Datos del cliente que reserva una casa. Son datos personales: solo los ve
// el administrador y se pueden borrar cuando ya no hagan falta.

const reservationSchema = z.object({
  propertyId: z.uuid(),
  clientName: z.string().trim().min(2, "Escribe el nombre del cliente.").max(120),
  clientPhone: z
    .string()
    .trim()
    .max(25)
    .regex(/^[+\d\s().-]*$/, "Escribe solo números en el teléfono.")
    .transform((v) => v || null),
  clientEmail: z
    .union([z.literal(""), z.email("Ese email no parece correcto.").trim().toLowerCase()])
    .transform((v) => v || null),
  deposit: z
    .string()
    .trim()
    .regex(/^\d*$/, "La señal va en euros, sin decimales.")
    .transform((v) => (v ? Number(v) : null)),
  reservedOn: z
    .string()
    .regex(/^(\d{4}-\d{2}-\d{2})?$/, "Fecha no válida.")
    .transform((v) => v || null),
  notes: z.string().trim().max(2000).transform((v) => v || null),
});

export async function saveReservation(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const parsed = reservationSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: "Revisa los campos marcados.", fieldErrors: toFieldErrors(parsed.error), values: raw };
  }
  const { propertyId, ...data } = parsed.data;
  await db
    .insert(reservations)
    .values({ propertyId, ...data })
    .onConflictDoUpdate({ target: reservations.propertyId, set: data });
  revalidatePath(`/admin/propiedades/${propertyId}`);
  revalidatePath("/admin/propiedades");
  return { ok: true, values: raw };
}

export async function deleteReservation(propertyId: string) {
  await requireAdmin();
  if (!z.uuid().safeParse(propertyId).success) return;
  await db.delete(reservations).where(eq(reservations.propertyId, propertyId));
  revalidatePath(`/admin/propiedades/${propertyId}`);
  revalidatePath("/admin/propiedades");
}
