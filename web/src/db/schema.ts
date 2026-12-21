import { sql } from "drizzle-orm";
// Todas las tablas llevan .enableRLS(): Row Level Security activado y sin
// políticas, así nadie puede leerlas ni escribirlas por la API pública de
// Supabase. La web entra con la conexión directa (usuario postgres), que no
// está sujeta a RLS. Sin esto, "drizzle-kit push" desactivaba RLS.
import {
  boolean,
  check,
  date,
  doublePrecision,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const operationEnum = pgEnum("operation", ["sale", "rent"]);
export const statusEnum = pgEnum("property_status", [
  "draft",
  "published",
  "reserved",
  "sold",
]);
export const energyRatingEnum = pgEnum("energy_rating", [
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "G",
]);

export const properties = pgTable(
  "properties",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    // Versión en inglés (opcional). Si falta, la web en inglés usa la española.
    titleEn: text("title_en"),
    descriptionEn: text("description_en"),
    operation: operationEnum("operation").notNull(),
    type: text("type").notNull(),
    status: statusEnum("status").notNull().default("draft"),
    price: integer("price").notNull(),
    bedrooms: integer("bedrooms").notNull().default(0),
    bathrooms: integer("bathrooms").notNull().default(0),
    areaM2: integer("area_m2").notNull(),
    zone: text("zone").notNull(),
    address: text("address"),
    lat: doublePrecision("lat"),
    lng: doublePrecision("lng"),
    energyRating: energyRatingEnum("energy_rating"),
    features: text("features").array().notNull().default([]),
    featured: boolean("featured").notNull().default(false),
    // Borrado lógico: "borrar" desde el panel pone esto a false. La casa
    // desaparece de la web y del panel normal, pero sigue en la base de datos
    // y se puede restaurar desde "Archivadas".
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("properties_status_idx").on(t.status, t.isActive),
    // Regla legal: una casa no se puede publicar sin etiqueta energética.
    check(
      "published_requires_energy_rating",
      sql`${t.status} <> 'published' or ${t.energyRating} is not null`,
    ),
  ],
).enableRLS();

export const propertyImages = pgTable(
  "property_images",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    propertyId: uuid("property_id")
      .notNull()
      .references(() => properties.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    position: integer("position").notNull().default(0),
    isCover: boolean("is_cover").notNull().default(false),
  },
  (t) => [index("property_images_property_idx").on(t.propertyId)],
).enableRLS();

export const inquiries = pgTable("inquiries", {
  id: uuid("id").primaryKey().defaultRandom(),
  reason: text("reason").notNull(),
  name: text("name").notNull(),
  // Teléfono opcional: quien escribe por la web a veces solo deja el email.
  phone: text("phone"),
  email: text("email").notNull(),
  message: text("message"),
  wantsCall: boolean("wants_call").notNull().default(false),
  propertyId: uuid("property_id").references(() => properties.id, {
    onDelete: "set null",
  }),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
}).enableRLS();

// Datos del cliente que ha reservado una casa. Solo los ve el administrador.
// Una fila por casa (si la casa se vuelve a reservar, se sobrescribe).
export const reservations = pgTable("reservations", {
  id: uuid("id").primaryKey().defaultRandom(),
  propertyId: uuid("property_id")
    .notNull()
    .unique()
    .references(() => properties.id, { onDelete: "cascade" }),
  clientName: text("client_name").notNull(),
  clientPhone: text("client_phone"),
  clientEmail: text("client_email"),
  deposit: integer("deposit"), // señal entregada, en euros
  reservedOn: date("reserved_on", { mode: "string" }),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
}).enableRLS();

export const reviewStatusEnum = pgEnum("review_status", ["pending", "approved", "rejected"]);

// Reseñas de clientes. Solo las "approved" se ven en la web.
export const reviews = pgTable(
  "reviews",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    email: text("email"), // privado: para comprobar que es un cliente real
    rating: integer("rating").notNull(),
    text: text("text").notNull(),
    propertyId: uuid("property_id").references(() => properties.id, { onDelete: "set null" }),
    status: reviewStatusEnum("status").notNull().default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("rating_between_1_and_5", sql`${t.rating} between 1 and 5`),
    index("reviews_status_idx").on(t.status),
  ],
).enableRLS();

// Intentos FALLIDOS de entrar al panel. Sirven para frenar a quien prueba contraseñas
// una tras otra (ver src/lib/login-throttle.ts). No guarda contraseñas.
export const loginAttempts = pgTable(
  "login_attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull(),
    ip: text("ip"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("login_attempts_created_idx").on(t.createdAt)],
).enableRLS();

export type Property = typeof properties.$inferSelect;
export type NewProperty = typeof properties.$inferInsert;
