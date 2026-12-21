import "server-only";
import { eq, lt } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "@/db";
import { loginAttempts } from "@/db/schema";
import { recentCount } from "@/lib/rate-limit";

// Freno al "probar contraseñas": si alguien falla varias veces seguidas, se le
// bloquea un rato. Se guardan solo los intentos FALLIDOS (email, IP y hora).
//
// Dos límites, en una ventana de 15 minutos:
// - POR IP: 5 fallos. Frena a quien prueba contraseñas desde su conexión.
// - POR EMAIL: 10 fallos. Frena un ataque repartido entre muchas IPs, pero es más alto
//   a propósito: si fuera bajo, cualquiera podría dejarte fuera del panel escribiendo
//   tu email mal a posta (el bloqueo dura solo 15 minutos, pero molesta).
const WINDOW_MS = 15 * 60 * 1000;
const MAX_PER_IP = 5;
const MAX_PER_EMAIL = 10;

// IP de quien hace la petición. En Vercel la cabecera x-forwarded-for la pone Vercel
// (no se puede falsear desde fuera). Si no hay IP, solo se aplica el límite por email.
export async function getClientIp() {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || h.get("x-real-ip")?.trim() || null;
}

// Si el contador falla (por ejemplo, falta ejecutar `npm run db:push` y la tabla no
// existe), NO se bloquea el login: es mejor perder el freno que quedarte sin entrar al panel.
export async function isLoginBlocked(email: string, ip: string | null) {
  try {
    return await checkBlocked(email, ip);
  } catch (error) {
    console.error("login-throttle: no se pudo comprobar el límite de intentos", error);
    return false;
  }
}

async function checkBlocked(email: string, ip: string | null) {
  const [byEmail, byIp] = await Promise.all([
    recentCount(loginAttempts, loginAttempts.createdAt, WINDOW_MS, eq(loginAttempts.email, email)),
    ip
      ? recentCount(loginAttempts, loginAttempts.createdAt, WINDOW_MS, eq(loginAttempts.ip, ip))
      : Promise.resolve(0),
  ]);
  return byEmail >= MAX_PER_EMAIL || byIp >= MAX_PER_IP;
}

export async function recordFailedLogin(email: string, ip: string | null) {
  try {
    await db.insert(loginAttempts).values({ email, ip });
    // Limpieza: lo de hace más de un día ya no sirve para nada.
    await db
      .delete(loginAttempts)
      .where(lt(loginAttempts.createdAt, new Date(Date.now() - 24 * 60 * 60 * 1000)));
  } catch (error) {
    console.error("login-throttle: no se pudo guardar el intento fallido", error);
  }
}
