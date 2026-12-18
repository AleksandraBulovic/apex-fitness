"use client";

import { useState } from "react";
import { holdsPlace } from "@/lib/booking/availability";
import { addManualBooking } from "@/lib/booking/demo-store";
import { addMinutes, formatDateLong, fromDateKey, fromLocalDateTime, isoWeekday, minutesToTime, timeToMinutes, toDateKey } from "@/lib/booking/time";
import type { Booking, BookingConfig } from "@/lib/booking/types";
import { manualBookingSchema, type ManualBookingInput } from "@/lib/booking/validation";
import { fieldClass, Labeled, primaryButton, smallButton } from "./admin-ui";

type Errors = Partial<Record<keyof ManualBookingInput, string>>;

/** Start times from the weekly schedule for this type and day, with how full each one is. */
function scheduleTimes(config: BookingConfig, bookings: Booking[], typeId: string, date: string, now: Date) {
  const type = config.sessionTypes.find((t) => t.id === typeId);
  if (!type || !date) return [];
  const weekday = isoWeekday(fromDateKey(date));
  const times = new Set<number>();
  for (const s of config.schedules) {
    if (s.sessionTypeId !== typeId || s.weekday !== weekday) continue;
    const step = Math.max(5, s.stepMinutes || type.durationMinutes);
    for (let m = timeToMinutes(s.startTime); m + type.durationMinutes <= timeToMinutes(s.endTime); m += step) times.add(m);
  }
  return [...times].sort((a, b) => a - b).map((m) => {
    const time = minutesToTime(m);
    const start = fromLocalDateTime(`${date}T${time}`);
    const end = addMinutes(start, type.durationMinutes);
    const taken = bookings.filter(
      (b) => b.sessionTypeId === typeId && holdsPlace(b, now) && fromLocalDateTime(b.startsAt) < end && start < fromLocalDateTime(b.endsAt),
    ).length;
    return { time, taken, capacity: type.defaultCapacity };
  });
}

export function ManualBookingForm({
  config,
  bookings,
  now,
  onDone,
}: {
  config: BookingConfig;
  bookings: Booking[];
  now: Date;
  onDone: (message: string) => void;
}) {
  const types = config.sessionTypes;
  const [form, setForm] = useState<ManualBookingInput>({
    sessionTypeId: types.find((t) => t.isActive)?.id ?? types[0]?.id ?? "",
    date: toDateKey(now),
    time: "",
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    customerNote: "",
    status: "COMPLETED", // only used when the time is already past
  });
  const [errors, setErrors] = useState<Errors>({});
  const [warnings, setWarnings] = useState<string[] | null>(null);

  const set = <K extends keyof ManualBookingInput>(key: K, value: ManualBookingInput[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setWarnings(null);
  };

  const type = types.find((t) => t.id === form.sessionTypeId);
  const isPast = !!form.date && !!form.time && fromLocalDateTime(`${form.date}T${form.time}`) <= now;
  const status = isPast ? form.status : "CONFIRMED";
  const times = scheduleTimes(config, bookings, form.sessionTypeId, form.date, now);

  function save(force: boolean) {
    const parsed = manualBookingSchema.safeParse({ ...form, status });
    if (!parsed.success) {
      const next: Errors = {};
      for (const i of parsed.error.issues) {
        const k = i.path[0] as keyof ManualBookingInput;
        if (!next[k]) next[k] = i.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    const result = addManualBooking(parsed.data, force);
    if (result.ok) {
      onDone(`Dodato: ${result.booking.customerName}, ${formatDateLong(form.date)} u ${form.time}. Termin je zauzet i na sajtu.`);
      return;
    }
    if ("warnings" in result) setWarnings(result.warnings);
    else setErrors({ date: result.error });
  }

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); save(false); }}
      noValidate
      className="mb-8 grid gap-5 border border-foreground/15 bg-graphite p-5 md:p-6"
      aria-labelledby="manual-title"
    >
      <div>
        <h3 id="manual-title" className="font-body text-base font-bold normal-case">Dodaj rezervaciju ručno</h3>
        <p className="mt-1 text-sm text-foreground/65">
          Za treninge dogovorene uživo, telefonom ili preko Instagrama. Termin odmah postaje zauzet na sajtu.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Labeled label="Vrsta treninga">
          <select className={fieldClass} value={form.sessionTypeId} onChange={(e) => set("sessionTypeId", e.target.value)}>
            {types.map((t) => (
              <option key={t.id} value={t.id}>{t.name}{t.isActive ? "" : " (neaktivno)"}</option>
            ))}
          </select>
        </Labeled>
        <Labeled label="Datum">
          <input type="date" className={fieldClass} value={form.date} onChange={(e) => set("date", e.target.value)} />
          {errors.date && <span className="mt-1 block text-xs text-accent-text">{errors.date}</span>}
        </Labeled>
        <Labeled label={`Vreme${type ? ` (traje ${type.durationMinutes} min)` : ""}`}>
          <input type="time" step={300} className={fieldClass} value={form.time} onChange={(e) => set("time", e.target.value)} />
          {errors.time && <span className="mt-1 block text-xs text-accent-text">{errors.time}</span>}
        </Labeled>
      </div>

      {times.length > 0 && (
        <div>
          <p className="mb-2 text-[11px] font-semibold tracking-[0.15em] text-foreground/60 uppercase">Termini iz rasporeda</p>
          <div className="flex flex-wrap gap-2">
            {times.map((t) => {
              const full = t.taken >= t.capacity;
              const active = form.time === t.time;
              return (
                <button
                  key={t.time}
                  type="button"
                  onClick={() => set("time", t.time)}
                  aria-pressed={active}
                  className={`border px-3 py-2 text-xs tabular-nums transition-colors ${
                    active ? "border-foreground bg-foreground text-graphite" : full ? "border-foreground/10 text-foreground/40 line-through" : "border-foreground/30 hover:border-foreground"
                  }`}
                >
                  {t.time} · {t.taken}/{t.capacity}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <Labeled label="Ime klijenta">
          <input className={fieldClass} value={form.customerName} onChange={(e) => set("customerName", e.target.value)} />
          {errors.customerName && <span className="mt-1 block text-xs text-accent-text">{errors.customerName}</span>}
        </Labeled>
        <Labeled label="Telefon (preporučeno)">
          <input type="tel" className={fieldClass} placeholder="060 123 4567" value={form.customerPhone} onChange={(e) => set("customerPhone", e.target.value)} />
          {errors.customerPhone && <span className="mt-1 block text-xs text-accent-text">{errors.customerPhone}</span>}
        </Labeled>
        <Labeled label="E-mail (nije obavezno)">
          <input type="email" className={fieldClass} value={form.customerEmail} onChange={(e) => set("customerEmail", e.target.value)} />
          {errors.customerEmail && <span className="mt-1 block text-xs text-accent-text">{errors.customerEmail}</span>}
        </Labeled>
      </div>
      <p className="-mt-2 text-xs text-foreground/50">Sa brojem telefona trening se povezuje sa klijentom, npr. za APEX 45 izazov.</p>

      <Labeled label="Napomena (nije obavezno)">
        <input className={fieldClass} placeholder="npr. dogovoreno telefonom" value={form.customerNote} onChange={(e) => set("customerNote", e.target.value)} />
      </Labeled>

      {isPast && (
        <fieldset className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <legend className="mb-2 text-[11px] font-semibold tracking-[0.15em] text-foreground/60 uppercase">Trening je već prošao</legend>
          <label className="flex items-center gap-2">
            <input type="radio" name="manual-status" checked={form.status === "COMPLETED"} onChange={() => set("status", "COMPLETED")} /> Održan
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="manual-status" checked={form.status === "CONFIRMED"} onChange={() => set("status", "CONFIRMED")} /> Samo potvrđen
          </label>
        </fieldset>
      )}

      {warnings && (
        <div role="alert" className="border-l-2 border-amber-400 bg-amber-400/10 p-4 text-sm">
          <p className="font-semibold">Pažnja:</p>
          <ul className="mt-1 list-disc pl-5">{warnings.map((w) => <li key={w}>{w}</li>)}</ul>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className={primaryButton} onClick={() => save(true)}>Ipak dodaj</button>
            <button type="button" className={smallButton} onClick={() => setWarnings(null)}>Promeni</button>
          </div>
        </div>
      )}

      {!warnings && (
        <div>
          <button type="submit" className={primaryButton}>Sačuvaj rezervaciju</button>
        </div>
      )}
    </form>
  );
}
