"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { inquiries, properties } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { makeInquirySchema, toFieldErrors, type FormState } from "@/lib/public-forms";
import { LIMITS, recentCount } from "@/lib/rate-limit";

// Mensajes de error en el idioma del formulario (campo oculto "locale").
async function formMessages(formData: FormData) {
  const raw = String(formData.get("locale") ?? "");
  const locale = hasLocale(routing.locales, raw) ? raw : routing.defaultLocale;
  const t = await getTranslations({ locale, namespace: "forms" });
  const keys = ["errName", "errEmail", "errEmailOptional", "errPhone", "errMessage", "errConsent", "errRating", "errReview", "tooLong", "checkFields", "tooManyRequests"] as const;
  return Object.fromEntries(keys.map((k) => [k, t(k)])) as Record<(typeof keys)[number], string>;
}


// Formulario público "Pregunta por esta casa". Guarda el mensaje para que
// salga en Mensajes del panel. (El aviso por email al administrador queda
// pendiente: hace falta un servicio de envío de correo, ver README.)
export async function submitInquiry(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const values = { name: raw.name ?? "", email: raw.email ?? "", phone: raw.phone ?? "", message: raw.message ?? "" };
  const m = await formMessages(formData);
  const parsed = makeInquirySchema(m).safeParse(raw);
  if (!parsed.success) {
    // Si solo ha fallado el campo trampa, es un robot: se le dice que todo fue bien.
    if (parsed.error.issues.every((i) => i.path[0] === "website")) return { ok: true };
    return { error: m.checkFields, fieldErrors: toFieldErrors(parsed.error), values };
  }
  const { name, email, phone, message, propertyId } = parsed.data;

  // Límite de envíos (ver lib/rate-limit.ts): por email y en total.
  const L = LIMITS.inquiry;
  const [fromThisEmail, fromAnyone] = await Promise.all([
    recentCount(inquiries, inquiries.createdAt, L.perEmailWindowMs, eq(inquiries.email, email)),
    recentCount(inquiries, inquiries.createdAt, L.totalWindowMs),
  ]);
  if (fromThisEmail >= L.perEmail || fromAnyone >= L.total) {
    return { error: m.tooManyRequests, values };
  }

  let reason = "Consulta general";
  if (propertyId) {
    const [p] = await db
      .select({ id: properties.id })
      .from(properties)
      .where(and(eq(properties.id, propertyId), eq(properties.isActive, true)));
    if (p) reason = "Pregunta por una casa";
  }

  await db.insert(inquiries).values({
    reason,
    name,
    email,
    phone,
    message,
    propertyId: reason === "Pregunta por una casa" ? propertyId : null,
  });
  revalidatePath("/admin/mensajes");
  return { ok: true };
}

export async function setInquiryRead(id: string, isRead: boolean) {
  await requireAdmin();
  if (!z.uuid().safeParse(id).success) return;
  await db.update(inquiries).set({ isRead }).where(eq(inquiries.id, id));
  revalidatePath("/admin/mensajes");
  revalidatePath("/admin", "layout");
}
