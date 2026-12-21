"use server";

import { and, asc, count, eq, max } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { properties, propertyImages } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { MAX_PHOTOS } from "@/lib/photos";
import { createSupabaseServer } from "@/lib/supabase/server";

// Fotos de las casas. El navegador sube el archivo a Supabase Storage y estas
// acciones guardan, ordenan o quitan la referencia en la base de datos.

const BUCKET = "propiedades";

export type AdminImage = { id: string; url: string; isCover: boolean; position: number };
export type ImagesResult = { ok: true; images: AdminImage[] } | { ok: false; message: string };

const uuid = z.uuid();

function publicUrl(path: string) {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${path}`;
}

// Ruta dentro del bucket a partir de la URL guardada (null si no es de Storage,
// por ejemplo las fotos de demostración de /public/demo).
function storagePath(url: string) {
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const i = url.indexOf(marker);
  return i === -1 ? null : url.slice(i + marker.length);
}

async function listImages(propertyId: string): Promise<AdminImage[]> {
  return db
    .select({
      id: propertyImages.id,
      url: propertyImages.url,
      isCover: propertyImages.isCover,
      position: propertyImages.position,
    })
    .from(propertyImages)
    .where(eq(propertyImages.propertyId, propertyId))
    .orderBy(asc(propertyImages.position));
}

async function refresh(propertyId: string) {
  const [p] = await db
    .select({ slug: properties.slug })
    .from(properties)
    .where(eq(properties.id, propertyId));
  revalidatePath("/");
  revalidatePath("/propiedades");
  revalidatePath("/alquiler");
  if (p) revalidatePath(`/propiedades/${p.slug}`);
  revalidatePath(`/admin/propiedades/${propertyId}`);
}

// Deja las posiciones seguidas (0, 1, 2...) y garantiza que hay una portada.
async function normalize(propertyId: string) {
  const images = await db
    .select({ id: propertyImages.id, isCover: propertyImages.isCover })
    .from(propertyImages)
    .where(eq(propertyImages.propertyId, propertyId))
    .orderBy(asc(propertyImages.position), asc(propertyImages.id));
  const hasCover = images.some((i) => i.isCover);
  await db.transaction(async (tx) => {
    for (const [position, img] of images.entries()) {
      await tx
        .update(propertyImages)
        .set({ position, isCover: hasCover ? img.isCover : position === 0 })
        .where(eq(propertyImages.id, img.id));
    }
  });
}

export async function addPropertyImages(propertyId: string, paths: string[]): Promise<ImagesResult> {
  await requireAdmin();
  if (!uuid.safeParse(propertyId).success) return { ok: false, message: "Casa no válida." };

  // Solo se aceptan rutas con el formato que genera el panel: <casa>/<uuid>.<ext>
  const pathRe = new RegExp(`^${propertyId}/[0-9a-f-]{36}\\.(webp|jpg)$`);
  if (paths.length === 0 || !paths.every((p) => pathRe.test(p))) {
    return { ok: false, message: "Fotos no válidas." };
  }

  const [{ n }] = await db
    .select({ n: count() })
    .from(propertyImages)
    .where(eq(propertyImages.propertyId, propertyId));
  if (n + paths.length > MAX_PHOTOS) {
    return { ok: false, message: `Máximo ${MAX_PHOTOS} fotos por casa (ya tiene ${n}).` };
  }

  const [{ last }] = await db
    .select({ last: max(propertyImages.position) })
    .from(propertyImages)
    .where(eq(propertyImages.propertyId, propertyId));
  const start = (last ?? -1) + 1;

  await db.insert(propertyImages).values(
    paths.map((path, i) => ({
      propertyId,
      url: publicUrl(path),
      position: start + i,
      isCover: false,
    })),
  );
  await normalize(propertyId);
  await refresh(propertyId);
  return { ok: true, images: await listImages(propertyId) };
}

export async function deletePropertyImage(imageId: string): Promise<ImagesResult> {
  await requireAdmin();
  if (!uuid.safeParse(imageId).success) return { ok: false, message: "Foto no válida." };

  const [img] = await db
    .delete(propertyImages)
    .where(eq(propertyImages.id, imageId))
    .returning({ propertyId: propertyImages.propertyId, url: propertyImages.url });
  if (!img) return { ok: false, message: "Esta foto ya no existe." };

  // Se borra también el archivo, para no ocupar espacio.
  const path = storagePath(img.url);
  if (path) {
    const supabase = await createSupabaseServer();
    const { error } = await supabase.storage.from(BUCKET).remove([path]);
    if (error) console.error("No se pudo borrar el archivo de Storage:", error.message);
  }

  await normalize(img.propertyId);
  await refresh(img.propertyId);
  return { ok: true, images: await listImages(img.propertyId) };
}

export async function setCoverImage(imageId: string): Promise<ImagesResult> {
  await requireAdmin();
  if (!uuid.safeParse(imageId).success) return { ok: false, message: "Foto no válida." };

  const [img] = await db
    .select({ propertyId: propertyImages.propertyId })
    .from(propertyImages)
    .where(eq(propertyImages.id, imageId));
  if (!img) return { ok: false, message: "Esta foto ya no existe." };

  await db.transaction(async (tx) => {
    await tx
      .update(propertyImages)
      .set({ isCover: false })
      .where(eq(propertyImages.propertyId, img.propertyId));
    await tx.update(propertyImages).set({ isCover: true }).where(eq(propertyImages.id, imageId));
  });
  await refresh(img.propertyId);
  return { ok: true, images: await listImages(img.propertyId) };
}

// Nuevo orden completo: lista con los ids de todas las fotos de la casa.
export async function reorderImages(propertyId: string, orderedIds: string[]): Promise<ImagesResult> {
  await requireAdmin();
  if (!uuid.safeParse(propertyId).success) return { ok: false, message: "Casa no válida." };

  const current = await db
    .select({ id: propertyImages.id })
    .from(propertyImages)
    .where(eq(propertyImages.propertyId, propertyId));
  const same =
    current.length === orderedIds.length &&
    new Set(orderedIds).size === orderedIds.length &&
    current.every((c) => orderedIds.includes(c.id));
  if (!same) return { ok: false, message: "La lista de fotos ha cambiado. Recarga la página." };

  await db.transaction(async (tx) => {
    for (const [position, id] of orderedIds.entries()) {
      await tx
        .update(propertyImages)
        .set({ position })
        .where(and(eq(propertyImages.id, id), eq(propertyImages.propertyId, propertyId)));
    }
  });
  await refresh(propertyId);
  return { ok: true, images: await listImages(propertyId) };
}

// Para la página de edición.
export async function getAdminImages(propertyId: string) {
  await requireAdmin();
  return listImages(propertyId);
}
