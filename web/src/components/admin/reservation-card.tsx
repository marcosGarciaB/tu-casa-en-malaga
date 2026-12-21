"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { CalendarCheck, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteReservation, saveReservation } from "@/actions/reservations";
import type { FormState } from "@/lib/public-forms";
import { Field, inputClass } from "./form-parts";

type Reservation = {
  clientName: string;
  clientPhone: string | null;
  clientEmail: string | null;
  deposit: number | null;
  reservedOn: string | null;
  notes: string | null;
};

// Datos del cliente que ha reservado la casa. Va en un formulario aparte del
// de la casa, y solo lo ve el administrador.
export function ReservationCard({
  propertyId,
  reservation,
}: {
  propertyId: string;
  reservation: Reservation | null;
}) {
  const [state, action, saving] = useActionState<FormState, FormData>(saveReservation, {});
  const [removing, startRemoving] = useTransition();
  const [confirm, setConfirm] = useState(false);
  const fe = state.fieldErrors ?? {};
  const v = state.values;

  useEffect(() => {
    if (state.ok) toast.success("Datos de la reserva guardados.");
    else if (state.error) toast.error(state.error);
  }, [state]);

  const val = (key: keyof Reservation) =>
    v?.[key] ?? (reservation?.[key] != null ? String(reservation[key]) : "");

  return (
    <section className="mb-6 rounded-3xl border border-amber-300/70 bg-amber-50/60 dark:border-amber-400/25 dark:bg-amber-400/5 p-5 sm:p-7">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300">
          <CalendarCheck className="size-5" aria-hidden />
        </span>
        <div>
          <h2 className="text-xl font-normal">Datos de la reserva</h2>
          <p className="text-sm text-muted-foreground">
            Privados: solo se ven aquí. Bórralos cuando ya no hagan falta.
          </p>
        </div>
      </div>

      <form action={action} className="mt-5 grid gap-4 sm:grid-cols-2" noValidate>
        <input type="hidden" name="propertyId" value={propertyId} />
        <Field label="Nombre del cliente" htmlFor="clientName" error={fe.clientName}>
          <input id="clientName" name="clientName" defaultValue={val("clientName")} autoComplete="off" className={inputClass} aria-invalid={!!fe.clientName} />
        </Field>
        <Field label="Teléfono" htmlFor="clientPhone" error={fe.clientPhone}>
          <input id="clientPhone" name="clientPhone" type="tel" inputMode="tel" defaultValue={val("clientPhone")} autoComplete="off" className={inputClass} aria-invalid={!!fe.clientPhone} />
        </Field>
        <Field label="Email" htmlFor="clientEmail" error={fe.clientEmail}>
          <input id="clientEmail" name="clientEmail" type="email" inputMode="email" defaultValue={val("clientEmail")} autoComplete="off" className={inputClass} aria-invalid={!!fe.clientEmail} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Señal (€)" htmlFor="deposit" error={fe.deposit}>
            <input id="deposit" name="deposit" inputMode="numeric" defaultValue={val("deposit")} className={inputClass} aria-invalid={!!fe.deposit} />
          </Field>
          <Field label="Fecha" htmlFor="reservedOn" error={fe.reservedOn}>
            <input id="reservedOn" name="reservedOn" type="date" defaultValue={val("reservedOn")} className={inputClass} aria-invalid={!!fe.reservedOn} />
          </Field>
        </div>
        <Field label="Notas" htmlFor="notes" error={fe.notes} className="sm:col-span-2">
          <textarea id="notes" name="notes" rows={3} defaultValue={val("notes")} placeholder="Condiciones, fecha prevista de firma, financiación…" className={`${inputClass} h-auto min-h-24 py-3`} />
        </Field>

        <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2">
          {reservation ? (
            confirm ? (
              <span className="flex items-center gap-2 text-sm">
                ¿Borrar los datos del cliente?
                <button type="button" onClick={() => setConfirm(false)} className="h-10 rounded-full border border-border bg-card px-4">
                  No
                </button>
                <button
                  type="button"
                  disabled={removing}
                  onClick={() =>
                    startRemoving(async () => {
                      await deleteReservation(propertyId);
                      setConfirm(false);
                      toast.success("Datos del cliente borrados.");
                    })
                  }
                  className="h-10 rounded-full bg-destructive px-4 font-medium text-white"
                >
                  Sí, borrar
                </button>
              </span>
            ) : (
              <button type="button" onClick={() => setConfirm(true)} className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm text-destructive hover:bg-destructive/10">
                <Trash2 className="size-4" aria-hidden /> Borrar datos del cliente
              </button>
            )
          ) : (
            <span />
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-6 text-sm font-medium text-background hover:bg-foreground/90 disabled:opacity-70"
          >
            {saving && <Loader2 className="size-4 animate-spin" aria-hidden />}
            Guardar datos de la reserva
          </button>
        </div>
      </form>
    </section>
  );
}
