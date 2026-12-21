import Link from "next/link";
import { notFound } from "next/navigation";
import { Archive, ArrowLeft, ExternalLink } from "lucide-react";
import { getAdminImages } from "@/actions/images";
import { FlashToast } from "@/components/admin/flash-toast";
import { PhotoManager } from "@/components/admin/photo-manager";
import { PropertyForm } from "@/components/admin/property-form";
import { ReservationCard } from "@/components/admin/reservation-card";
import { RestoreButton } from "@/components/admin/restore-button";
import { StatusBadge } from "@/components/admin/status-badge";
import { getAdminProperty, getReservation, getSuggestions } from "@/db/queries/admin";
import { requireAdmin } from "@/lib/auth";
import type { PropertyInput } from "@/lib/property-schema";

export const dynamic = "force-dynamic";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditPropertyPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ creada?: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const { creada } = await searchParams;
  if (!uuid.test(id)) notFound();

  const [property, suggestions, images, reservation] = await Promise.all([
    getAdminProperty(id),
    getSuggestions(),
    getAdminImages(id),
    getReservation(id),
  ]);
  if (!property) notFound();

  const initial: PropertyInput = {
    title: property.title,
    slug: property.slug,
    description: property.description,
    titleEn: property.titleEn ?? "",
    descriptionEn: property.descriptionEn ?? "",
    operation: property.operation,
    type: property.type,
    status: property.status,
    price: property.price,
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms,
    areaM2: property.areaM2,
    zone: property.zone,
    address: property.address ?? "",
    lat: property.lat,
    lng: property.lng,
    energyRating: property.energyRating,
    features: property.features,
    featured: property.featured,
  };

  return (
    <>
      <FlashToast message={creada ? "Casa creada. Ahora puedes añadir las fotos." : undefined} />
      <Link
        href={property.isActive ? "/admin/propiedades" : "/admin/propiedades?estado=archivadas"}
        className="mb-4 inline-flex min-h-11 items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden /> Casas
      </Link>

      {!property.isActive && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-amber-300/60 bg-amber-50 px-5 py-4 text-amber-900 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-200">
          <p className="inline-flex items-center gap-2 text-sm">
            <Archive className="size-4" aria-hidden />
            Esta casa está archivada: no se ve en la web.
          </p>
          <RestoreButton id={property.id} title={property.title} />
        </div>
      )}

      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-normal sm:text-4xl">{property.title}</h1>
          <div className="mt-2">
            <StatusBadge status={property.status} />
          </div>
        </div>
        {property.status === "published" && property.isActive && (
          <Link
            href={`/propiedades/${property.slug}`}
            target="_blank"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-medium hover:bg-secondary"
          >
            <ExternalLink className="size-4" aria-hidden /> Ver en la web
          </Link>
        )}
      </div>

      {(property.status === "reserved" || reservation) && (
        <ReservationCard propertyId={property.id} reservation={reservation} />
      )}

      <PropertyForm
        mode="edit"
        id={property.id}
        isActive={property.isActive}
        initial={initial}
        suggestions={suggestions}
        photos={<PhotoManager propertyId={property.id} initialImages={images} />}
      />
    </>
  );
}
