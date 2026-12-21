import "server-only";
import { and, count, gte, type SQL } from "drizzle-orm";
import type { PgColumn, PgTable } from "drizzle-orm/pg-core";
import { db } from "@/db";

// Límites de los formularios públicos (contacto y opiniones).
//
// Cómo funciona: antes de guardar un mensaje se cuentan los que ya hay en la
// base de datos de la última hora (o del último día). Si se pasa del límite, no
// se guarda y se le dice a la persona que lo intente más tarde. No hace falta
// ningún servicio externo ni tablas nuevas: se usa la fecha (created_at) que ya
// tiene cada mensaje.
//
// Dos límites distintos:
// - POR EMAIL: frena a quien envía el mismo formulario una y otra vez.
// - EN TOTAL: es un "cortacircuitos". Si alguien cambia de email en cada envío,
//   la web como mucho guarda N mensajes por hora, así que no se puede llenar la
//   base de datos ni (cuando se añadan avisos por correo) inundarte la bandeja.
//   Si saltara de verdad por un ataque, el panel te sigue enseñando los N
//   mensajes ya guardados.
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

export const LIMITS = {
  inquiry: { perEmail: 3, perEmailWindowMs: HOUR, total: 30, totalWindowMs: HOUR },
  review: { perEmail: 2, perEmailWindowMs: DAY, total: 10, totalWindowMs: HOUR },
} as const;

// Cuántas filas de la tabla se crearon en los últimos `windowMs` milisegundos
// (opcionalmente, solo las que cumplen `extraWhere`, por ejemplo "este email").
export async function recentCount(
  table: PgTable,
  createdAt: PgColumn,
  windowMs: number,
  extraWhere?: SQL,
) {
  const since = new Date(Date.now() - windowMs);
  const [row] = await db
    .select({ n: count() })
    .from(table)
    .where(and(gte(createdAt, since), extraWhere));
  return row?.n ?? 0;
}
