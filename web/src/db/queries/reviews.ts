import "server-only";
import { avg, count, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { reviews } from "@/db/schema";

// Reseñas públicas: solo las aprobadas. Nunca se muestra el email.
export async function getApprovedReviews(limit = 50) {
  return db
    .select({
      id: reviews.id,
      name: reviews.name,
      rating: reviews.rating,
      text: reviews.text,
      createdAt: reviews.createdAt,
    })
    .from(reviews)
    .where(eq(reviews.status, "approved"))
    .orderBy(desc(reviews.createdAt))
    .limit(limit);
}

export async function getReviewStats() {
  const [row] = await db
    .select({ total: count(), average: avg(reviews.rating) })
    .from(reviews)
    .where(eq(reviews.status, "approved"));
  return { total: row?.total ?? 0, average: row?.average ? Number(row.average) : 0 };
}

export type PublicReview = Awaited<ReturnType<typeof getApprovedReviews>>[number];
