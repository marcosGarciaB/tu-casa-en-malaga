import Link from "next/link";
import { Inbox } from "lucide-react";
import { InquiryActions } from "@/components/admin/inquiry-actions";
import { listInquiries } from "@/db/queries/inbox";
import { requireAdmin } from "@/lib/auth";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const dateFmt = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ ver?: string }>;
}) {
  await requireAdmin();
  const { ver } = await searchParams;
  const unreadOnly = ver !== "todos";
  const items = await listInquiries({ unreadOnly });

  return (
    <>
      <h1 className="text-3xl font-normal sm:text-4xl">Mensajes</h1>
      <p className="mt-1 text-muted-foreground">
        Preguntas que llegan desde la web. Responde por email, teléfono o WhatsApp.
      </p>

      <nav className="mt-6 flex gap-1">
        {[
          { key: undefined, label: "Sin leer" },
          { key: "todos", label: "Todos" },
        ].map((t) => {
          const active = (t.key === "todos") === !unreadOnly;
          return (
            <Link
              key={t.label}
              href={t.key ? `/admin/mensajes?ver=${t.key}` : "/admin/mensajes"}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex h-10 items-center rounded-full px-4 text-sm transition-colors",
                active ? "bg-foreground text-background" : "bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {t.label}
            </Link>
          );
        })}
      </nav>

      {items.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <Inbox className="size-10 text-muted-foreground" strokeWidth={1.25} aria-hidden />
          <p className="mt-4 font-heading text-xl">
            {unreadOnly ? "No hay mensajes sin leer" : "Todavía no ha llegado ningún mensaje"}
          </p>
        </div>
      ) : (
        <ul className="mt-6 flex flex-col gap-3">
          {items.map((m) => (
            <li
              key={m.id}
              className={cn(
                "rounded-3xl border bg-card p-5 sm:p-6",
                m.isRead ? "border-border/70" : "border-primary/40 shadow-[0_8px_30px_-18px_rgba(20,35,80,0.35)]",
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="flex items-center gap-2 font-medium">
                    {!m.isRead && <span className="size-2 rounded-full bg-primary" aria-label="Sin leer" />}
                    {m.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {m.email}
                    {m.phone ? ` · ${m.phone}` : ""}
                  </p>
                </div>
                <time className="text-sm text-muted-foreground" dateTime={m.createdAt.toISOString()}>
                  {dateFmt.format(m.createdAt)}
                </time>
              </div>

              {m.propertyTitle ? (
                <p className="mt-3 text-sm">
                  Pregunta por{" "}
                  <Link href={`/admin/propiedades/${m.propertyId}`} className="font-medium text-primary hover:underline">
                    {m.propertyTitle}
                  </Link>
                </p>
              ) : (
                <p className="mt-3 text-sm text-muted-foreground">{m.reason}</p>
              )}

              {m.message && (
                <p className="mt-3 rounded-2xl bg-secondary/60 px-4 py-3 leading-relaxed whitespace-pre-line">
                  {m.message}
                </p>
              )}

              <div className="mt-4">
                <InquiryActions
                  id={m.id}
                  name={m.name}
                  email={m.email}
                  phone={m.phone}
                  isRead={m.isRead}
                  propertyTitle={m.propertyTitle}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
