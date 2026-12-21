"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { reviews } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { makeReviewSchema, toFieldErrors, type FormState } from "@/lib/public-forms";
import { LIMITS, recentCount } from "@/lib/rate-limit";

// Mensajes de error en el idioma del formulario (campo oculto "locale").
async function formMessages(formData: FormData) {
  const raw = String(formData.get("locale") ?? "");
  const locale = hasLocale(routing.locales, raw) ? raw : routing.defaultLocale;
  const t = await getTranslations({ locale, namespace: "forms" });
  const keys = ["errName", "errEmail", "errEmailOptional", "errPhone", "errMessage", "errConsent", "errRating", "errReview", "tooLong", "checkFields", "tooManyRequests"] as const;
  return Object.fromEntries(keys.map((k) => [k, t(k)])) as Record<(typeof keys)[number], string>;
}


// Reseña enviada desde la web: llega como "pendiente" y no se publica hasta
// que el administrador la aprueba en el panel.
export async function submitReview(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const values = { name: raw.name ?? "", email: raw.email ?? "", rating: raw.rating ?? "", text: raw.text ?? "" };
  const m = await formMessages(formData);
  const parsed = makeReviewSchema(m).safeParse(raw);
  if (!parsed.success) {
    if (parsed.error.issues.every((i) => i.path[0] === "website")) return { ok: true };
    return { error: m.checkFields, fieldErrors: toFieldErrors(parsed.error), values };
  }
  const { name, email, rating, text } = parsed.data;

  // Límite de envíos (ver lib/rate-limit.ts). La reseña pide el email como
  // opcional: si no lo han puesto, solo se aplica el límite total.
  const L = LIMITS.review;
  const [fromThisEmail, fromAnyone] = await Promise.all([
    email ? recentCount(reviews, reviews.createdAt, L.perEmailWindowMs, eq(reviews.email, email)) : 0,
    recentCount(reviews, reviews.createdAt, L.totalWindowMs),
  ]);
  if (fromThisEmail >= L.perEmail || fromAnyone >= L.total) {
    return { error: m.tooManyRequests, values };
  }

  await db.insert(reviews).values({ name, email, rating, text });
  revalidatePath("/admin/resenas");
  return { ok: true };
}

const statusSchema = z.enum(["pending", "approved", "rejected"]);

export async function setReviewStatus(id: string, status: string) {
  await requireAdmin();
  const parsedStatus = statusSchema.safeParse(status);
  if (!z.uuid().safeParse(id).success || !parsedStatus.success) return;
  await db.update(reviews).set({ status: parsedStatus.data }).where(eq(reviews.id, id));
  revalidatePath("/admin/resenas");
  revalidatePath("/admin", "layout");
  revalidatePath("/");
  revalidatePath("/opiniones");
}
