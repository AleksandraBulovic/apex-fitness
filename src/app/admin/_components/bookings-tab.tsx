"use client";

import { useState } from "react";
import { isPendingExpired } from "@/lib/booking/availability";
import { changeBookingStatus } from "@/lib/booking/demo-store";
import { ACTION_LABELS, STATUS_LABELS, TRANSITIONS } from "@/lib/booking/status";
import { formatDateLong, fromLocalDateTime } from "@/lib/booking/time";
import { BOOKING_STATUSES, type Booking, type BookingConfig, type BookingStatus } from "@/lib/booking/types";
import { ExampleBadge } from "@/components/ui/example-badge";
import { dangerButton, fieldClass, Labeled, Panel, primaryButton, smallButton } from "./admin-ui";
import { ManualBookingForm } from "./manual-booking-form";

const STATUS_STYLE: Record<BookingStatus, string> = {
  PENDING: "border-amber-400 text-amber-300",
  CONFIRMED: "border-emerald-500 text-emerald-400",
  REJECTED: "border-foreground/30 text-foreground/60",
  CANCELLED: "border-foreground/30 text-foreground/60",
  COMPLETED: "border-sky-500 text-sky-400",
};

export function BookingsTab({ config, bookings, now }: { config: BookingConfig; bookings: Booking[]; now: Date }) {
  const [status, setStatus] = useState<BookingStatus | "ALL">("ALL");
  const [upcomingOnly, setUpcomingOnly] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const typeName = (id: string) => config.sessionTypes.find((t) => t.id === id)?.name ?? "Nepoznato";
  const isPast = (b: Booking) => fromLocalDateTime(b.endsAt) <= now;

  const visible = bookings
    .filter((b) => status === "ALL" || b.status === status)
    .filter((b) => !upcomingOnly || !isPast(b))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));

  const byDay = new Map<string, Booking[]>();
  for (const b of visible) {
    const day = b.startsAt.slice(0, 10);
    byDay.set(day, [...(byDay.get(day) ?? []), b]);
  }

  const pendingCount = bookings.filter((b) => b.status === "PENDING" && !isPendingExpired(b, now)).length;
  const pastConfirmed = bookings.filter((b) => b.status === "CONFIRMED" && isPast(b));

  function act(b: Booking, to: BookingStatus) {
    if ((to === "REJECTED" || to === "CANCELLED") && !window.confirm(`${ACTION_LABELS[to]} rezervaciju za ${b.customerName}?`)) return;
    const result = changeBookingStatus(b.id, to);
    setMessage(result.ok ? `${b.customerName}: ${STATUS_LABELS[to].toLowerCase()}.` : result.error);
  }

  function completePast() {
    pastConfirmed.forEach((b) => changeBookingStatus(b.id, "COMPLETED"));
    setMessage(`${pastConfirmed.length} prošlih termina označeno kao održano.`);
  }

  return (
    <Panel title="Rezervacije" description={`Zahteva na čekanju: ${pendingCount}. Zahtev na čekanju čuva mesto ${config.settings.pendingExpiryHours} h, posle toga ističe.`}>
      <div className="mb-6">
        <button type="button" className={adding ? smallButton : primaryButton} onClick={() => setAdding((a) => !a)} aria-expanded={adding}>
          {adding ? "Zatvori unos" : "+ Dodaj rezervaciju ručno"}
        </button>
      </div>
      {adding && (
        <ManualBookingForm
          config={config}
          bookings={bookings}
          now={now}
          onDone={(msg) => { setAdding(false); setMessage(msg); }}
        />
      )}

      <div className="mb-6 flex flex-wrap items-end gap-4">
        <Labeled label="Status">
          <select className={fieldClass} value={status} onChange={(e) => setStatus(e.target.value as BookingStatus | "ALL")}>
            <option value="ALL">Svi</option>
            {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
          </select>
        </Labeled>
        <label className="flex items-center gap-2 pb-2 text-sm">
          <input type="checkbox" checked={upcomingOnly} onChange={(e) => setUpcomingOnly(e.target.checked)} /> Samo predstojeći
        </label>
        {pastConfirmed.length > 0 && (
          <button type="button" className={smallButton} onClick={completePast}>
            Označi prošle potvrđene kao održane ({pastConfirmed.length})
          </button>
        )}
      </div>

      {message && <p role="status" className="mb-6 border-l-2 border-accent pl-3 text-sm">{message}</p>}

      {visible.length === 0 && <p className="text-sm text-foreground/60">Nema rezervacija za izabrani filter.</p>}

      <div className="grid gap-8">
        {[...byDay.entries()].map(([day, items]) => (
          <div key={day}>
            <h3 className="mb-3 border-b border-foreground/10 pb-2 font-body text-sm font-bold tracking-wider normal-case">
              {formatDateLong(day)}
            </h3>
            <ul className="grid gap-3">
              {items.map((b) => {
                const expired = isPendingExpired(b, now);
                return (
                  <li key={b.id} className="grid gap-4 border border-foreground/10 bg-graphite p-4 md:grid-cols-[110px_1fr_auto] md:items-start">
                    <div>
                      <p className="text-xl font-bold">{b.startsAt.slice(11)}</p>
                      <p className="text-xs text-foreground/60">do {b.endsAt.slice(11)}</p>
                    </div>
                    <div className="text-sm">
                      <p className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">{typeName(b.sessionTypeId)}</span>
                        <span className={`border px-2 py-0.5 text-[11px] font-semibold uppercase ${STATUS_STYLE[b.status]}`}>
                          {STATUS_LABELS[b.status]}{expired && " · isteklo"}
                        </span>
                        {b.isExample && <ExampleBadge />}
                        {b.source === "admin" && (
                          <span className="border border-foreground/30 px-2 py-0.5 text-[11px] font-semibold text-foreground/70 uppercase">Uneto ručno</span>
                        )}
                      </p>
                      <p className="mt-2 text-base">{b.customerName}</p>
                      <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-foreground/80">
                        {b.customerPhone && <a className="underline hover:text-accent-text" href={`tel:${b.customerPhone}`}>{b.customerPhone}</a>}
                        {b.customerEmail && <a className="underline hover:text-accent-text" href={`mailto:${b.customerEmail}`}>{b.customerEmail}</a>}
                      </p>
                      {b.customerNote && <p className="mt-2 text-foreground/70">„{b.customerNote}”</p>}
                      <p className="mt-2 text-xs text-foreground/50">{b.source === "admin" ? "Uneto" : "Poslato"} {b.createdAt.replace("T", " u ")}</p>
                    </div>
                    <div className="flex flex-wrap gap-2 md:justify-end">
                      {TRANSITIONS[b.status].map((to) => (
                        <button
                          key={to}
                          type="button"
                          onClick={() => act(b, to)}
                          className={to === "CONFIRMED" ? primaryButton : to === "COMPLETED" ? smallButton : dangerButton}
                        >
                          {ACTION_LABELS[to]}
                        </button>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </Panel>
  );
}
