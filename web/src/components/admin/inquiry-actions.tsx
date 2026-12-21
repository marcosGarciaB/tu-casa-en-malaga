"use client";

import { useTransition } from "react";
import { Mail, MailOpen, MessageCircle, Phone } from "lucide-react";
import { setInquiryRead } from "@/actions/inquiries";
import { cn } from "@/lib/utils";

const btn =
  "inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-sm font-medium transition-colors hover:bg-secondary";

export function InquiryActions({
  id,
  name,
  email,
  phone,
  isRead,
  propertyTitle,
}: {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  isRead: boolean;
  propertyTitle: string | null;
}) {
  const [pending, startTransition] = useTransition();
  const markRead = (value: boolean) => startTransition(() => setInquiryRead(id, value));

  const subject = propertyTitle ? `Re: ${propertyTitle}` : "Re: tu consulta";
  const mailto = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`Hola ${name.split(" ")[0]},\n\n`)}`;
  const phoneDigits = phone?.replace(/[^\d+]/g, "") ?? "";
  const waNumber = phoneDigits.replace(/^\+/, "").replace(/^(?=[6789]\d{8}$)/, "34");

  return (
    <div className={cn("flex flex-wrap gap-2", pending && "opacity-60")}>
      {/* Al responder se marca como leído. */}
      <a href={mailto} onClick={() => !isRead && markRead(true)} className={cn(btn, "border-primary bg-primary text-primary-foreground hover:bg-primary/90")}>
        <Mail className="size-4" aria-hidden /> Responder por email
      </a>
      {phoneDigits && (
        <>
          <a href={`tel:${phoneDigits}`} className={btn}>
            <Phone className="size-4" aria-hidden /> Llamar
          </a>
          <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noopener noreferrer" className={btn}>
            <MessageCircle className="size-4" aria-hidden /> WhatsApp
          </a>
        </>
      )}
      <button type="button" disabled={pending} onClick={() => markRead(!isRead)} className={cn(btn, "text-muted-foreground")}>
        <MailOpen className="size-4" aria-hidden />
        {isRead ? "Marcar como no leído" : "Marcar como leído"}
      </button>
    </div>
  );
}
