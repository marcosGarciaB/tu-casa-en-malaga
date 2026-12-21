"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { properties } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { propertySchema, statusValues } from "@/lib/property-schema";

// Acciones del panel. Cada una comprueba primero que quien la llama es
// administrador: no basta con que la página esté protegida.

export type SaveResult =
  | { ok: true; id: string; slug: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

const idSchema = z.uuid();

function isUniqueViolation(error: unknown) {
  const e = error as { code?: string; cause?: { code?: string } };
  return e?.code === "23505" || e?.cause?.code === "23505";
}

function fieldErrorsFrom(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}

function refreshPublicPages(slug?: string) {
  revalidatePath("/");
  revalidatePath("/propiedades");
  revalidatePath("/alquiler");
  if (slug) revalidatePath(`/propiedades/${slug}`);
  revalidatePath("/admin/propiedades");
}

export async function createProperty(input: unknown): Promise<SaveResult> {
  await requireAdmin();
  const parsed = propertySchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Revisa los campos marcados.", fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  try {
    const [row] = await db
      .insert(properties)
      .values(parsed.data)
      .returning({ id: properties.id, slug: properties.slug });
    refreshPublicPages(row.slug);
    return { ok: true, ...row };
  } catch (error) {
    if (isUniqueViolation(error)) {
      return {
        ok: false,
        message: "Ya hay otra casa con esa dirección web.",
        fieldErrors: { slug: "Ya existe: cámbiala un poco (por ejemplo, añade la zona)." },
      };
    }
    console.error(error);
    return { ok: false, message: "No se ha podido guardar. Inténtalo otra vez." };
  }
}

export async function updateProperty(id: string, input: unknown): Promise<SaveResult> {
  await requireAdmin();
  if (!idSchema.safeParse(id).success) return { ok: false, message: "Casa no válida." };

  const parsed = propertySchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Revisa los campos marcados.", fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  try {
    const [previous] = await db
      .select({ slug: properties.slug })
      .from(properties)
      .where(eq(properties.id, id));
    if (!previous) return { ok: false, message: "Esta casa ya no existe." };

    const [row] = await db
      .update(properties)
      .set(parsed.data)
      .where(eq(properties.id, id))
      .returning({ id: properties.id, slug: properties.slug });

    refreshPublicPages(row.slug);
    if (previous.slug !== row.slug) revalidatePath(`/propiedades/${previous.slug}`);
    return { ok: true, ...row };
  } catch (error) {
    if (isUniqueViolation(error)) {
      return {
        ok: false,
        message: "Ya hay otra casa con esa dirección web.",
        fieldErrors: { slug: "Ya existe: cámbiala un poco." },
      };
    }
    console.error(error);
    return { ok: false, message: "No se ha podido guardar. Inténtalo otra vez." };
  }
}

// Cambio rápido de estado desde la lista (publicar, reservar, retirar...).
export async function setPropertyStatus(id: string, status: string): Promise<SaveResult> {
  await requireAdmin();
  const parsedId = idSchema.safeParse(id);
  const parsedStatus = z.enum(statusValues).safeParse(status);
  if (!parsedId.success || !parsedStatus.success) return { ok: false, message: "Datos no válidos." };

  const [current] = await db
    .select({ energyRating: properties.energyRating })
    .from(properties)
    .where(eq(properties.id, id));
  if (!current) return { ok: false, message: "Esta casa ya no existe." };
  if (parsedStatus.data === "published" && !current.energyRating) {
    return { ok: false, message: "Para publicarla, primero añade la etiqueta energética." };
  }

  const [row] = await db
    .update(properties)
    .set({ status: parsedStatus.data })
    .where(eq(properties.id, id))
    .returning({ id: properties.id, slug: properties.slug });
  refreshPublicPages(row.slug);
  return { ok: true, ...row };
}

// "Borrar" desde el panel = archivar (borrado lógico). La casa sale de la web
// y del panel normal, pero no se pierde: se puede restaurar.
export async function archiveProperty(id: string): Promise<SaveResult> {
  await requireAdmin();
  if (!idSchema.safeParse(id).success) return { ok: false, message: "Casa no válida." };
  const [row] = await db
    .update(properties)
    .set({ isActive: false })
    .where(eq(properties.id, id))
    .returning({ id: properties.id, slug: properties.slug });
  if (!row) return { ok: false, message: "Esta casa ya no existe." };
  refreshPublicPages(row.slug);
  return { ok: true, ...row };
}

export async function restoreProperty(id: string): Promise<SaveResult> {
  await requireAdmin();
  if (!idSchema.safeParse(id).success) return { ok: false, message: "Casa no válida." };
  // Vuelve como borrador, para revisarla antes de publicarla otra vez.
  const [row] = await db
    .update(properties)
    .set({ isActive: true, status: "draft" })
    .where(eq(properties.id, id))
    .returning({ id: properties.id, slug: properties.slug });
  if (!row) return { ok: false, message: "Esta casa ya no existe." };
  refreshPublicPages(row.slug);
  return { ok: true, ...row };
}
