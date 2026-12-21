import "server-only";
import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  lte,
  ne,
  sql,
  type SQL,
} from "drizzle-orm";
import { db } from "@/db";
import { properties, propertyImages } from "@/db/schema";
import { PAGE_SIZE, type Search } from "@/lib/search";

// Toda consulta pública parte de aquí: solo casas publicadas y no archivadas.
const isPublished = and(
  eq(properties.status, "published"),
  eq(properties.isActive, true),
)!;

// Foto de portada (o, si no hay, la primera) de cada casa, en la misma consulta.
// (Nombres de tabla escritos a mano: dentro de sql`` Drizzle no los añade y
// "id" se confundiría con el id de la foto.)
const coverUrl = sql<string | null>`(
  select pi.url from property_images pi
  where pi.property_id = "properties"."id"
  order by pi.is_cover desc, pi.position asc
  limit 1
)`;

const cardFields = {
  id: properties.id,
  slug: properties.slug,
  title: properties.title,
  titleEn: properties.titleEn,
  operation: properties.operation,
  type: properties.type,
  price: properties.price,
  bedrooms: properties.bedrooms,
  bathrooms: properties.bathrooms,
  areaM2: properties.areaM2,
  zone: properties.zone,
  energyRating: properties.energyRating,
  coverUrl,
};

export async function getFeaturedProperties(limit = 6) {
  return db
    .select(cardFields)
    .from(properties)
    .where(and(isPublished, eq(properties.featured, true)))
    .orderBy(desc(properties.updatedAt))
    .limit(limit);
}

export type PropertyCardData = Awaited<
  ReturnType<typeof getFeaturedProperties>
>[number];

export async function getLatestProperties(limit = 6) {
  return db
    .select(cardFields)
    .from(properties)
    .where(isPublished)
    .orderBy(desc(properties.createdAt))
    .limit(limit);
}

// Cada palabra buscada tiene que aparecer en algún texto de la casa
// (título, zona, tipo, dirección, descripción, textos en inglés o
// características), sin
// distinguir mayúsculas ni tildes.
function textCondition(q: string): SQL[] {
  const words = q.split(/\s+/).filter((w) => w.length >= 2).slice(0, 6);
  const haystack = sql`public.f_unaccent(lower(
    ${properties.title} || ' ' || ${properties.zone} || ' ' || ${properties.type} || ' ' ||
    coalesce(${properties.address}, '') || ' ' || ${properties.description} || ' ' ||
    coalesce(${properties.titleEn}, '') || ' ' || coalesce(${properties.descriptionEn}, '') || ' ' ||
    array_to_string(${properties.features}, ' ')
  ))`;
  return words.map((w) => {
    // % y _ son comodines en LIKE: se escapan para buscarlos literalmente.
    const escaped = w.replace(/[\\%_]/g, (c) => "\\" + c);
    return sql`${haystack} like public.f_unaccent(lower(${`%${escaped}%`}))`;
  });
}

function filtersToWhere(search: Search): SQL | undefined {
  const conditions: SQL[] = [isPublished];
  if (search.q) conditions.push(...textCondition(search.q));
  if (search.operacion)
    conditions.push(
      eq(properties.operation, search.operacion === "venta" ? "sale" : "rent"),
    );
  if (search.zona) conditions.push(eq(properties.zone, search.zona));
  if (search.tipo) conditions.push(eq(properties.type, search.tipo));
  if (search.precioMax) conditions.push(lte(properties.price, search.precioMax));
  if (search.dormitorios)
    conditions.push(gte(properties.bedrooms, search.dormitorios));
  return and(...conditions);
}

export async function searchProperties(search: Search) {
  const where = filtersToWhere(search);
  const page = search.pagina ?? 1;
  const order =
    search.orden === "precio-asc"
      ? asc(properties.price)
      : search.orden === "precio-desc"
        ? desc(properties.price)
        : desc(properties.createdAt);

  const [items, totals] = await Promise.all([
    db
      .select(cardFields)
      .from(properties)
      .where(where)
      .orderBy(order, asc(properties.id))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db.select({ total: count() }).from(properties).where(where),
  ]);

  const total = totals[0]?.total ?? 0;
  return {
    items,
    total,
    page,
    pages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}

// Zonas y tipos que existen entre las casas publicadas, para los desplegables.
export async function getFilterOptions() {
  const [zones, types] = await Promise.all([
    db
      .selectDistinct({ value: properties.zone })
      .from(properties)
      .where(isPublished)
      .orderBy(properties.zone),
    db
      .selectDistinct({ value: properties.type })
      .from(properties)
      .where(isPublished)
      .orderBy(properties.type),
  ]);
  return {
    zones: zones.map((z) => z.value),
    types: types.map((t) => t.value),
  };
}

// Casas visibles en la web, solo con lo que necesita el sitemap.
export async function getPublishedSlugs() {
  return db
    .select({ slug: properties.slug, updatedAt: properties.updatedAt })
    .from(properties)
    .where(isPublished);
}

export async function getPropertyBySlug(slug: string) {
  const [property] = await db
    .select()
    .from(properties)
    .where(and(isPublished, eq(properties.slug, slug)))
    .limit(1);
  if (!property) return null;

  const images = await db
    .select({ id: propertyImages.id, url: propertyImages.url })
    .from(propertyImages)
    .where(eq(propertyImages.propertyId, property.id))
    .orderBy(desc(propertyImages.isCover), asc(propertyImages.position));

  return { ...property, images };
}

export async function getSimilarProperties(
  property: { id: string; operation: "sale" | "rent"; zone: string },
  limit = 3,
) {
  return (
    db
      .select(cardFields)
      .from(properties)
      .where(
        and(
          isPublished,
          ne(properties.id, property.id),
          eq(properties.operation, property.operation),
        ),
      )
      // Primero las de la misma zona.
      .orderBy(
        desc(sql`${properties.zone} = ${property.zone}`),
        desc(properties.createdAt),
      )
      .limit(limit)
  );
}
