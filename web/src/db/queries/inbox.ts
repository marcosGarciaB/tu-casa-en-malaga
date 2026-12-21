import "server-only";
import { count, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { inquiries, properties, reviews } from "@/db/schema";

// Mensajes y reseñas para el panel. Solo se llaman tras requireAdmin().

export async function listInquiries(filter: { unreadOnly?: boolean }) {
  return db
    .select({
      id: inquiries.id,
      reason: inquiries.reason,
      name: inquiries.name,
      email: inquiries.email,
      phone: inquiries.phone,
      message: inquiries.message,
      isRead: inquiries.isRead,
      createdAt: inquiries.createdAt,
      propertyId: inquiries.propertyId,
      propertyTitle: properties.title,
      propertySlug: properties.slug,
    })
    .from(inquiries)
    .leftJoin(properties, eq(properties.id, inquiries.propertyId))
    .where(filter.unreadOnly ? eq(inquiries.isRead, false) : undefined)
    .orderBy(desc(inquiries.createdAt))
    .limit(200);
}

// Contadores para los avisos del menú del panel.
export async function getInboxCounts() {
  const [[unread], [pending]] = await Promise.all([
    db.select({ n: count() }).from(inquiries).where(eq(inquiries.isRead, false)),
    db.select({ n: count() }).from(reviews).where(eq(reviews.status, "pending")),
  ]);
  return { unreadMessages: unread?.n ?? 0, pendingReviews: pending?.n ?? 0 };
}

export async function listReviewsForAdmin(status: "pending" | "approved" | "rejected") {
  return db
    .select({
      id: reviews.id,
      name: reviews.name,
      email: reviews.email,
      rating: reviews.rating,
      text: reviews.text,
      status: reviews.status,
      createdAt: reviews.createdAt,
    })
    .from(reviews)
    .where(eq(reviews.status, status))
    .orderBy(desc(reviews.createdAt))
    .limit(200);
}

export async function countReviewsByStatus() {
  const rows = await db
    .select({ status: reviews.status, n: count() })
    .from(reviews)
    .groupBy(reviews.status);
  return Object.fromEntries(rows.map((r) => [r.status, r.n])) as Partial<
    Record<"pending" | "approved" | "rejected", number>
  >;
}
