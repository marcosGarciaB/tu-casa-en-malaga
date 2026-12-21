import { z } from "zod";

// Esquemas de los formularios públicos (consultas y reseñas). Los mensajes
// de error llegan ya traducidos (español o inglés) desde quien los usa.

export type FormMessages = {
  errName: string;
  errEmail: string;
  errEmailOptional: string;
  errPhone: string;
  errMessage: string;
  errConsent: string;
  errRating: string;
  errReview: string;
  tooLong: string;
};

// Campo trampa invisible: las personas lo dejan vacío; muchos robots lo rellenan.
const honeypot = z.string().max(0).optional();

function parts(m: FormMessages) {
  return {
    name: z.string().trim().min(2, m.errName).max(80, m.tooLong),
    phone: z
      .string()
      .trim()
      .max(25, m.tooLong)
      .regex(/^[+\d\s().-]*$/, m.errPhone)
      .optional()
      .transform((v) => v || null),
    consent: z.literal("on", { error: m.errConsent }),
  };
}

export function makeInquirySchema(m: FormMessages) {
  const p = parts(m);
  return z.object({
    name: p.name,
    email: z.email(m.errEmail).trim().toLowerCase().max(120, m.tooLong),
    phone: p.phone,
    message: z.string().trim().min(5, m.errMessage).max(2000, m.tooLong),
    propertyId: z.uuid().optional().or(z.literal("").transform(() => undefined)),
    consent: p.consent,
    website: honeypot,
  });
}

export function makeReviewSchema(m: FormMessages) {
  const p = parts(m);
  return z.object({
    name: p.name.max(60, m.tooLong),
    email: z
      .union([z.literal(""), z.email(m.errEmailOptional).trim().toLowerCase().max(120, m.tooLong)])
      .optional()
      .transform((v) => v || null),
    rating: z.coerce.number({ error: m.errRating }).int().min(1, m.errRating).max(5, m.errRating),
    text: z.string().trim().min(10, m.errReview).max(1500, m.tooLong),
    consent: p.consent,
    website: honeypot,
  });
}

export type FormState = {
  ok?: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
};

export function toFieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) out[String(issue.path[0])] ??= issue.message;
  return out;
}
