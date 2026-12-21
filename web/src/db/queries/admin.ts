import "server-only";
import { and, asc, count, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { properties, reservations } from "@/db/schema";
import type { statusValues } from "@/lib/property-schema";

// Consultas del panel: aquí sí se ven todas las casas, en cualquier estado.
// Solo se llaman desde páginas que ya han comprobado requireAdmin().

type Status = (typeof statusValues)[number];

export async function listAdminProperties(filter: {
  status?: Status;
  q?: string;
  archived?: boolean;
}) {
  // Por defecto solo las activas; la pestaña "Archivadas" muestra las otras.
  const conditions: (SQL | undefined)[] = [eq(properties.isActive, !filter.archived)];
  if (filter.status) conditions.push(eq(properties.status, filter.status));
  if (filter.q) {
    const like = `%${filter.q}%`;
    conditions.push(
      or(ilike(properties.title, like), ilike(properties.zone, like), ilike(properties.slug, like)),
    );
  }

  return db
    .select({
      id: properties.id,
      slug: properties.slug,
      title: properties.title,
      operation: properties.operation,
      status: properties.status,
      price: properties.price,
      zone: properties.zone,
      type: properties.type,
      featured: properties.featured,
      energyRating: properties.energyRating,
      isActive: properties.isActive,
      reservedBy: reservations.clientName,
      updatedAt: properties.updatedAt,
      photos: sql<number>`(select count(*)::int from property_images pi where pi.property_id = "properties"."id")`,
    })
    .from(properties)
    .leftJoin(reservations, eq(reservations.propertyId, properties.id))
    .where(and(...conditions))
    .orderBy(desc(properties.updatedAt));
}

export async function countByStatus() {
  const [rows, [archived]] = await Promise.all([
    db
      .select({ status: properties.status, n: count() })
      .from(properties)
      .where(eq(properties.isActive, true))
      .groupBy(properties.status),
    db.select({ n: count() }).from(properties).where(eq(properties.isActive, false)),
  ]);
  return {
    byStatus: Object.fromEntries(rows.map((r) => [r.status, r.n])) as Partial<Record<Status, number>>,
    archived: archived?.n ?? 0,
  };
}

export async function getAdminProperty(id: string) {
  const [row] = await db.select().from(properties).where(eq(properties.id, id)).limit(1);
  return row ?? null;
}

// Valores ya usados, para sugerirlos en el formulario.
export async function getSuggestions() {
  const [zones, types, features] = await Promise.all([
    db.selectDistinct({ v: properties.zone }).from(properties).orderBy(asc(properties.zone)),
    db.selectDistinct({ v: properties.type }).from(properties).orderBy(asc(properties.type)),
    db.execute<{ v: string }>(
      sql`select distinct unnest(${properties.features}) as v from ${properties} order by v`,
    ),
  ]);
  return {
    zones: zones.map((r) => r.v),
    types: types.map((r) => r.v),
    features: Array.from(features, (r) => r.v),
  };
}

export async function getReservation(propertyId: string) {
  const [row] = await db
    .select({
      clientName: reservations.clientName,
      clientPhone: reservations.clientPhone,
      clientEmail: reservations.clientEmail,
      deposit: reservations.deposit,
      reservedOn: reservations.reservedOn,
      notes: reservations.notes,
    })
    .from(reservations)
    .where(eq(reservations.propertyId, propertyId));
  return row ?? null;
}
