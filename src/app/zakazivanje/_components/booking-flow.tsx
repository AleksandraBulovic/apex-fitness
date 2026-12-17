"use client";

import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";
import { getBookableDays, getSlotsForDate } from "@/lib/booking/availability";
import { createBooking, useDemoState, useNow } from "@/lib/booking/demo-store";
import { formatDateLong, formatDateShort, fromDateKey, isoWeekday, WEEKDAY_SHORT } from "@/lib/booking/time";
import type { Booking, Slot } from "@/lib/booking/types";
import { bookingRequestSchema } from "@/lib/booking/validation";
import { ExampleBadge } from "@/components/ui/example-badge";
import { buttonClass } from "@/components/ui/button-link";

type Fields = { customerName: string; customerPhone: string; customerEmail: string; customerNote: string; consent: boolean; website: string };
const emptyFields: Fields = { customerName: "", customerPhone: "", customerEmail: "", customerNote: "", consent: false, website: "" };

const WEEKDAYS = [1, 2, 3, 4, 5, 6, 7] as const;

const inputClass =
  "w-full border-0 border-b border-foreground/25 bg-transparent px-0 py-3 text-base outline-none transition-colors focus:border-accent-text";

export function BookingFlow() {
  const state = useDemoState();
  const now = useNow();

  const [typeId, setTypeId] = useState<string | null>(null);
  const [chosenDate, setChosenDate] = useState<string | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [fields, setFields] = useState<Fields>(emptyFields);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields | "form", string>>>({});
  const [done, setDone] = useState<Booking | null>(null);

  if (!state || !now) {
    return <p className="py-20 text-center text-foreground/70">Učitavanje termina…</p>;
  }

  const { config, bookings } = state;
  const activeTypes = config.sessionTypes.filter((t) => t.isActive);
  const type = activeTypes.find((t) => t.id === typeId) ?? activeTypes[0];

  if (!type) {
    return <p className="py-20 text-center">Trenutno nema termina za zakazivanje. Javi nam se direktno.</p>;
  }

  if (done) {
    return <Confirmation booking={done} typeName={type.name} onNew={() => { setDone(null); setSlot(null); }} />;
  }

  const days = getBookableDays(config, bookings, type.id, now);
  const date = chosenDate && days.some((d) => d.dateKey === chosenDate) ? chosenDate : days.find((d) => d.hasFreeSlot)?.dateKey ?? days[0].dateKey;
  const slots = getSlotsForDate(config, bookings, type.id, date, now);
  // If the chosen slot was taken meanwhile (e.g. in another tab), drop the selection.
  const selected = slot && slots.find((s) => s.startsAt === slot.startsAt && s.state === "available") ? slot : null;

  const set = <K extends keyof Fields>(key: K, value: Fields[K]) => setFields((f) => ({ ...f, [key]: value }));

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!selected) return;
    const parsed = bookingRequestSchema.safeParse({ ...fields, sessionTypeId: type.id, startsAt: selected.startsAt });
    if (!parsed.success) {
      const next: typeof errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof Fields;
        if (key && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }
    if (parsed.data.website) return; // honeypot filled: silently ignore bots
    const result = createBooking(parsed.data);
    if (!result.ok) {
      setErrors({ form: "Ovaj termin je upravo zauzet. Izaberi drugi termin, tvoji podaci su sačuvani." });
      setSlot(null);
      return;
    }
    setErrors({});
    setFields(emptyFields);
    setDone(result.booking);
  }

  return (
    <div className="grid gap-14">
      <p className="border border-dashed border-foreground/25 p-4 text-sm text-foreground/70">
        <strong className="text-foreground">Demo verzija.</strong> Termini i rezervacije su primeri i čuvaju se samo u
        ovom pregledaču. Pravo zakazivanje radiće preko baze podataka.
      </p>

      {/* 1. Session type */}
      <section aria-labelledby="step-type">
        <StepTitle id="step-type" n={1}>Vrsta termina</StepTitle>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {activeTypes.map((t) => {
            const active = t.id === type.id;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={active}
                onClick={() => { setTypeId(t.id); setChosenDate(null); setSlot(null); }}
                className={`border p-5 text-left transition-colors ${active ? "border-accent bg-accent/10" : "border-foreground/15 hover:border-foreground/50"}`}
              >
                <span className="block font-heading text-base font-extrabold uppercase">{t.name}</span>
                <span className="mt-2 block text-sm text-foreground/70">
                  {t.durationMinutes} min · {t.defaultCapacity === 1 ? "individualno" : `grupa do ${t.defaultCapacity}`}
                </span>
                {t.isExample && <ExampleBadge className="mt-3" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Date */}
      <section aria-labelledby="step-date">
        <StepTitle id="step-date" n={2}>Datum</StepTitle>
        {/* Month-style calendar: 7 columns, wraps into rows, never scrolls sideways */}
        <div className="max-w-xl">
          <div className="mb-2 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold tracking-wider text-foreground/60 uppercase sm:gap-2">
            {WEEKDAYS.map((w) => <span key={w}>{WEEKDAY_SHORT[w]}</span>)}
          </div>
          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {/* empty cells so the first day lands under its weekday */}
            {Array.from({ length: isoWeekday(fromDateKey(days[0].dateKey)) - 1 }, (_, i) => <span key={`pad-${i}`} />)}
            {days.map((d, i) => {
              const disabled = !!d.closedReason || !d.hasFreeSlot;
              const active = d.dateKey === date;
              const day = fromDateKey(d.dateKey).getDate();
              const showMonth = i === 0 || day === 1;
              const status = d.closedReason ? "Zatvoreno" : d.hasFreeSlot ? "Slobodno" : "Popunjeno";
              return (
                <button
                  key={d.dateKey}
                  type="button"
                  disabled={disabled}
                  aria-pressed={active}
                  aria-label={`${formatDateLong(d.dateKey)}, ${status.toLowerCase()}`}
                  title={d.closedReason ?? status}
                  onClick={() => { setChosenDate(d.dateKey); setSlot(null); }}
                  className={`flex aspect-square min-w-0 flex-col items-center justify-center border text-center transition-colors ${
                    active
                      ? "border-accent bg-accent text-white"
                      : disabled
                        ? "border-foreground/5 text-foreground/30"
                        : "border-foreground/25 hover:border-accent-text"
                  }`}
                >
                  <span className="text-sm font-bold sm:text-base">{day}</span>
                  {showMonth && <span className="text-[9px] leading-none uppercase sm:text-[10px]">{formatDateShort(d.dateKey).split(" ")[1]}</span>}
                  {!active && !disabled && <span className="mt-1 h-1 w-1 rounded-full bg-accent-text" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
          <p className="mt-3 flex items-center gap-2 text-xs text-foreground/60">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-text" aria-hidden="true" /> ima slobodnih termina · sivo: zatvoreno ili popunjeno
          </p>
        </div>
      </section>

      {/* 3. Slot */}
      <section aria-labelledby="step-slot">
        <StepTitle id="step-slot" n={3}>Termin · {formatDateLong(date)}</StepTitle>
        <Legend />
        {slots.length === 0 ? (
          <p className="text-foreground/70">Za ovaj dan nema termina. Izaberi drugi datum.</p>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
            {slots.map((s) => {
              const isSelected = selected?.startsAt === s.startsAt;
              const available = s.state === "available";
              return (
                <button
                  key={s.startsAt}
                  type="button"
                  disabled={!available}
                  aria-pressed={isSelected}
                  onClick={() => setSlot(s)}
                  className={`border px-3 py-3 text-left transition-colors ${
                    isSelected
                      ? "border-accent bg-accent text-white"
                      : available
                        ? "border-foreground/30 hover:border-accent-text"
                        : "border-foreground/10 text-foreground/40 line-through decoration-foreground/30"
                  }`}
                >
                  <span className="block text-lg font-bold no-underline">{s.time}</span>
                  <span className="block text-[11px]">
                    {available
                      ? s.capacity > 1 && config.settings.showRemainingPlaces
                        ? `Još ${s.remaining} ${s.remaining === 1 ? "mesto" : "mesta"}`
                        : "Slobodno"
                      : s.reason}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. Contact details */}
      {selected && (
        <section aria-labelledby="step-form">
          <StepTitle id="step-form" n={4}>Tvoji podaci</StepTitle>
          <p className="mb-6 text-foreground/80">
            {type.name}, {formatDateLong(date)} u {selected.time} ({type.durationMinutes} min)
          </p>
          <form onSubmit={submit} noValidate className="grid max-w-2xl gap-6">
            <Field label="Ime i prezime" error={errors.customerName}>
              <input className={inputClass} autoComplete="name" value={fields.customerName} onChange={(e) => set("customerName", e.target.value)} />
            </Field>
            <div className="grid gap-6 sm:grid-cols-2">
              <Field label="Telefon" error={errors.customerPhone}>
                <input className={inputClass} type="tel" autoComplete="tel" placeholder="060 123 4567" value={fields.customerPhone} onChange={(e) => set("customerPhone", e.target.value)} />
              </Field>
              <Field label="E-mail" error={errors.customerEmail}>
                <input className={inputClass} type="email" autoComplete="email" value={fields.customerEmail} onChange={(e) => set("customerEmail", e.target.value)} />
              </Field>
            </div>
            <Field label="Napomena (nije obavezno)" error={errors.customerNote}>
              <textarea className={`${inputClass} min-h-24 resize-y`} value={fields.customerNote} onChange={(e) => set("customerNote", e.target.value)} />
            </Field>

            {/* Honeypot: hidden from people, bots fill it in */}
            <div aria-hidden="true" className="absolute left-[-9999px]">
              <label>Website<input tabIndex={-1} autoComplete="off" value={fields.website} onChange={(e) => set("website", e.target.value)} /></label>
            </div>

            <div>
              <label className="flex items-start gap-3 text-sm text-foreground/80">
                <input type="checkbox" className="mt-1 h-4 w-4 accent-[var(--color-apex-red)]" checked={fields.consent} onChange={(e) => set("consent", e.target.checked)} />
                <span>
                  Slažem se da APEX Fitness koristi moje podatke da bi me kontaktirao u vezi sa ovim terminom, u skladu sa{" "}
                  <Link href="/politika-privatnosti" className="underline hover:text-accent-text">politikom privatnosti</Link>.
                </span>
              </label>
              {errors.consent && <p className="mt-2 text-sm text-accent-text">{errors.consent}</p>}
            </div>

            {errors.form && <p role="alert" className="border border-accent p-4 text-sm">{errors.form}</p>}

            <div>
              <button type="submit" className={buttonClass("primary")}>Pošalji zahtev</button>
              <p className="mt-3 text-xs text-foreground/60">
                {type.requiresApproval
                  ? "Ovo je zahtev. Termin je rezervisan za tebe dok ga ne potvrdimo."
                  : "Termin se potvrđuje odmah."}
              </p>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}

function StepTitle({ id, n, children }: { id: string; n: number; children: ReactNode }) {
  return (
    <h2 id={id} className="mb-6 flex items-baseline gap-3 text-xl md:text-2xl">
      <span className="font-body text-sm font-bold text-accent-text">0{n}</span>
      {children}
    </h2>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-semibold tracking-[0.2em] text-foreground/70 uppercase">{label}</span>
      {children}
      {error && <span className="mt-2 block text-sm text-accent-text">{error}</span>}
    </label>
  );
}

function Legend() {
  return (
    <ul className="mb-5 flex flex-wrap gap-5 text-xs text-foreground/70">
      <li className="flex items-center gap-2"><span className="h-3 w-3 border border-foreground/40" /> Slobodno</li>
      <li className="flex items-center gap-2"><span className="h-3 w-3 bg-accent" /> Izabrano</li>
      <li className="flex items-center gap-2"><span className="h-3 w-3 border border-foreground/10 bg-foreground/5" /> Popunjeno / nedostupno</li>
    </ul>
  );
}

function Confirmation({ booking, typeName, onNew }: { booking: Booking; typeName: string; onNew: () => void }) {
  const date = booking.startsAt.slice(0, 10);
  const time = booking.startsAt.slice(11);
  return (
    <div role="status" className="mx-auto max-w-2xl border border-accent p-8 md:p-12">
      <p className="text-xs font-semibold tracking-[0.35em] text-accent-text uppercase">
        {booking.status === "PENDING" ? "Zahtev je poslat" : "Termin je potvrđen"}
      </p>
      <h2 className="mt-4 text-3xl md:text-4xl">Hvala, {booking.customerName.split(" ")[0]}!</h2>
      <p className="mt-6 text-foreground/80">
        {booking.status === "PENDING"
          ? "Primili smo tvoj zahtev. Termin je sačuvan za tebe dok ga ne potvrdimo. Javićemo ti se uskoro."
          : "Vidimo se na treningu!"}
      </p>
      <dl className="mt-8 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
        <dt className="text-foreground/60">Trening</dt><dd>{typeName}</dd>
        <dt className="text-foreground/60">Datum</dt><dd>{formatDateLong(date)}</dd>
        <dt className="text-foreground/60">Vreme</dt><dd>{time}</dd>
        <dt className="text-foreground/60">Telefon</dt><dd>{booking.customerPhone}</dd>
      </dl>
      <button type="button" onClick={onNew} className={`${buttonClass("outline")} mt-10`}>Zakaži još jedan termin</button>
    </div>
  );
}
