import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PropertyForm } from "@/components/admin/property-form";
import { getSuggestions } from "@/db/queries/admin";
import { requireAdmin } from "@/lib/auth";
import { emptyProperty, type PropertyInput } from "@/lib/property-schema";

export const dynamic = "force-dynamic";

export default async function NewPropertyPage() {
  await requireAdmin();
  const suggestions = await getSuggestions();

  // Precio y superficie empiezan vacíos (no a 0) para que no se queden sin rellenar.
  const initial = {
    ...emptyProperty,
    price: undefined,
    areaM2: undefined,
  } as unknown as PropertyInput;

  return (
    <>
      <Link
        href="/admin/propiedades"
        className="mb-4 inline-flex min-h-11 items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden /> Casas
      </Link>
      <h1 className="mb-8 text-3xl font-normal sm:text-4xl">Nueva casa</h1>
      <PropertyForm mode="create" initial={initial} suggestions={suggestions} />
    </>
  );
}
