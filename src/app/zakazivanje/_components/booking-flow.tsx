"use client";

/**
 * Public booking wizard: 1 type → 2 date → 3 time → 4 details → 5 review & send.
 *
 * UI only. All rules stay in src/lib/booking (unchanged):
 * - getBookableDays / getSlotsForDate apply opening hours, exceptions (closed days, special hours),
 *   blocks, minimum notice, capacity, shared resources, and treat CONFIRMED and non-expired
 *   PENDING bookings as holding their place, so a taken slot is never offered again.
 * - createBooking re-reads the latest data and re-checks the slot right before saving.
 * - bookingRequestSchema validates the request (the same schema must run on the server later).
 */
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type ReactNode, type RefObject } from "react";
import { getBookableDays, getSlotsForDate } from "@/lib/booking/availability";
import { createBooking, useDemoState, useNow } from "@/lib/booking/demo-store";
import { formatDateLong, fromDateKey, isoWeekday, toDateKey, WEEKDAY_SHORT } from "@/lib/booking/time";
import type { Booking, SessionType, Slot } from "@/lib/booking/types";
import { bookingRequestSchema } from "@/lib/booking/validation";
import { ExampleBadge } from "@/components/ui/example-badge";
import { buttonClass } from "@/components/ui/button-link";

type Fields = { customerName: string; customerPhone: string; customerEmail: string; customerNote: string; consent: boolean; website: string };
const emptyFields: Fields = { customerName: "", customerPhone: "", customerEmail: "", customerNote: "", consent: false, website: "" };
type Errors = Partial<Record<keyof Fields | "form", string>>;

const STEPS = ["Trening", "Datum", "Termin", "Podaci", "Pregled"] as const;
type Step = 1 | 2 | 3 | 4 | 5;

const WEEKDAYS = [1, 2, 3, 4, 5, 6, 7] as const;
const detailsSchema = bookingRequestSchema.pick({ customerName: true, customerPhone: true, customerEmail: true, customerNote: true });

const inputClass =
  "w-full border-0 border-b border-foreground/25 bg-transparent px-0 py-3 text-base outline-none transition-colors duration-300 placeholder:text-foreground/30 focus:border-foreground";

const formatLabel = (t: SessionType) => (t.defaultCapacity === 1 ? "Individualno" : `Grupa do ${t.defaultCapacity}`);
const monthTitle = (d: Date) => new Intl.DateTimeFormat("sr-Latn", { month: "long", year: "numeric" }).format(d);

function collectErrors(issues: { path: PropertyKey[]; message: string }[]): Errors {
  const next: Errors = {};
  for (const issue of issues) {
    const key = issue.path[0] as keyof Fields;
    if (key && !next[key]) next[key] = issue.message;
  }
  return next;
}

export function BookingFlow() {
  const state = useDemoState();
  const now = useNow();

  const [step, setStep] = useState<Step>(1);
  const [typeId, setTypeId] = useState<string | null>(null);
  const [chosenDate, setChosenDate] = useState<string | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [fields, setFields] = useState<Fields>(emptyFields);
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [done, setDone] = useState<Booking | null>(null);
  const [monthOffset, setMonthOffset] = useState(0);

  // Move focus to the new step's heading, and bring it into view (keyboard and screen readers follow).
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.closest("[data-booking]")?.scrollIntoView({ block: "start" });
  }, [step, done]);

  if (!state || !now) {
    return <p className="py-20 text-center text-foreground/70">Učitavanje termina…</p>;
  }

  const { config, bookings } = state;
  const activeTypes = config.sessionTypes.filter((t) => t.isActive);
  const type = activeTypes.find((t) => t.id === typeId) ?? null;

  if (activeTypes.length === 0) {
    return <p className="py-20 text-center">Trenutno nema termina za zakazivanje. Javi nam se direktno.</p>;
  }

  if (done) {
    const doneType = config.sessionTypes.find((t) => t.id === done.sessionTypeId);
    return (
      <div data-booking className="scroll-mt-28">
        <Confirmation booking={done} type={doneType} headingRef={headingRef} onNew={() => { setDone(null); setSlot(null); setChosenDate(null); setTypeId(null); setStep(1); }} />
      </div>
    );
  }

  // Availability for the chosen type (pure functions, recomputed from the latest stored data).
  const days = type ? getBookableDays(config, bookings, type.id, now) : [];
  const date = chosenDate && days.some((d) => d.dateKey === chosenDate && d.hasFreeSlot) ? chosenDate : null;
  const slots = type && date ? getSlotsForDate(config, bookings, type.id, date, now) : [];
  // If the chosen slot was taken meanwhile (another tab, the admin, time passing), drop it.
  const selected = slot && slots.find((s) => s.startsAt === slot.startsAt && s.state === "available") ? slot : null;

  // Never sit on a step whose inputs are gone.
  const reachable: Step = !type ? 1 : !date ? 2 : !selected ? 3 : step;
  const current: Step = (Math.min(step, reachable) as Step);
  if (current !== step) {
    setStep(current);
    if (step > 3 && current <= 3) setNotice("Izabrani termin više nije slobodan. Izaberi drugi, tvoji podaci su sačuvani.");
  }

  const set = <K extends keyof Fields>(key: K, value: Fields[K]) => setFields((f) => ({ ...f, [key]: value }));
  const goTo = (s: Step) => { setErrors((e) => ({ ...e, form: undefined })); setStep(s); };

  function continueFromDetails(e: FormEvent) {
    e.preventDefault();
    const parsed = detailsSchema.safeParse(fields);
    if (!parsed.success) { setErrors(collectErrors(parsed.error.issues)); return; }
    setErrors({});
    goTo(5);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!selected || !type) return;
    const parsed = bookingRequestSchema.safeParse({ ...fields, sessionTypeId: type.id, startsAt: selected.startsAt });
    if (!parsed.success) {
      const next = collectErrors(parsed.error.issues);
      setErrors(next);
      if (next.customerName || next.customerPhone || next.customerEmail || next.customerNote) setStep(4);
      return;
    }
    if (parsed.data.website) return; // honeypot filled: silently ignore bots
    const result = createBooking(parsed.data);
    if (!result.ok) {
      setSlot(null);
      setNotice("Ovaj termin je upravo zauzet. Izaberi drugi termin, tvoji podaci su sačuvani.");
      setStep(3);
      return;
    }
    setErrors({});
    setNotice(null);
    setFields(emptyFields);
    setDone(result.booking);
  }

  return (
    <div data-booking className="scroll-mt-28">
      <p className="mb-12 flex gap-4 border-l-2 border-accent bg-surface px-5 py-4 text-sm leading-relaxed text-foreground/70">
        <span><strong className="font-semibold text-foreground">Demo verzija.</strong> Termini i rezervacije su primeri i čuvaju se samo u
        ovom pregledaču. Pravo zakazivanje radiće preko baze podataka.</span>
      </p>

      <Stepper current={current} reachable={reachable} onGo={goTo} />

      <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Current step */}
        <div key={current} className="min-w-0 motion-safe:animate-hero-fade lg:col-span-8">
          {notice && current <= 3 && (
            <p role="alert" className="mb-8 border-l-2 border-accent bg-accent/10 px-5 py-4 text-sm">{notice}</p>
          )}

          {current === 1 && (
            <StepSection n={1} title="Izaberi trening" headingRef={headingRef}>
              <div className="grid gap-3 sm:grid-cols-2">
                {activeTypes.map((t) => {
                  const active = t.id === type?.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => { setTypeId(t.id); setChosenDate(null); setSlot(null); setNotice(null); setMonthOffset(0); goTo(2); }}
                      className={`group relative flex min-h-36 flex-col justify-between border p-6 text-left transition-colors duration-300 ${
                        active ? "border-foreground bg-foreground/[0.04]" : "border-foreground/15 hover:border-foreground/50"
                      }`}
                    >
                      {active && <span aria-hidden="true" className="absolute top-0 left-0 h-0.5 w-full bg-accent" />}
                      <span className="flex items-start justify-between gap-4">
                        <span className="font-heading text-lg leading-tight font-extrabold uppercase">{t.name}</span>
                        <span aria-hidden="true" className="transition-transform duration-500 ease-premium group-hover:translate-x-1">→</span>
                      </span>
                      <span className="mt-6 flex flex-wrap items-center gap-3 text-[0.6875rem] font-semibold tracking-[0.25em] text-foreground/60 uppercase">
                        {t.durationMinutes} min <span aria-hidden="true" className="h-px w-4 bg-foreground/25" /> {formatLabel(t)}
                        {t.isExample && <ExampleBadge />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </StepSection>
          )}

          {current === 2 && type && (
            <StepSection n={2} title="Izaberi datum" headingRef={headingRef}>
              <Calendar
                days={days}
                selected={date}
                monthOffset={monthOffset}
                onMonth={setMonthOffset}
                onPick={(key) => { setChosenDate(key); setSlot(null); setNotice(null); goTo(3); }}
              />
              <StepNav onBack={() => goTo(1)} />
            </StepSection>
          )}

          {current === 3 && type && date && (
            <StepSection n={3} title={formatDateLong(date)} headingRef={headingRef}>
              <SlotPicker
                slots={slots}
                selected={selected}
                showRemaining={config.settings.showRemainingPlaces}
                onPick={(s) => { setSlot(s); setNotice(null); goTo(4); }}
              />
              <StepNav onBack={() => goTo(2)} />
            </StepSection>
          )}

          {current === 4 && (
            <StepSection n={4} title="Tvoji podaci" headingRef={headingRef}>
              <form onSubmit={continueFromDetails} noValidate className="grid max-w-2xl gap-7">
                <Field label="Ime i prezime" error={errors.customerName}>
                  <input className={inputClass} autoComplete="name" value={fields.customerName} onChange={(e) => set("customerName", e.target.value)} />
                </Field>
                <div className="grid gap-7 sm:grid-cols-2">
                  <Field label="Telefon" error={errors.customerPhone}>
                    <input className={inputClass} type="tel" inputMode="tel" autoComplete="tel" placeholder="060 123 4567" value={fields.customerPhone} onChange={(e) => set("customerPhone", e.target.value)} />
                  </Field>
                  <Field label="E-mail" error={errors.customerEmail}>
                    <input className={inputClass} type="email" inputMode="email" autoComplete="email" value={fields.customerEmail} onChange={(e) => set("customerEmail", e.target.value)} />
                  </Field>
                </div>
                <Field label="Napomena (nije obavezno)" error={errors.customerNote}>
                  <textarea className={`${inputClass} min-h-24 resize-y`} value={fields.customerNote} onChange={(e) => set("customerNote", e.target.value)} />
                </Field>
                <StepNav onBack={() => goTo(3)} next={<button type="submit" className={buttonClass("light")}>Dalje: pregled <span aria-hidden="true" className="ml-2">→</span></button>} />
              </form>
            </StepSection>
          )}

          {current === 5 && type && date && selected && (
            <StepSection n={5} title="Pregled i slanje" headingRef={headingRef}>
              <form onSubmit={submit} noValidate className="grid max-w-2xl gap-8">
                <dl className="border-t border-foreground/15">
                  <ReviewRow label="Trening" onEdit={() => goTo(1)}>{type.name}</ReviewRow>
                  <ReviewRow label="Datum" onEdit={() => goTo(2)}>{formatDateLong(date)}</ReviewRow>
                  <ReviewRow label="Vreme" onEdit={() => goTo(3)}>{selected.time} · {type.durationMinutes} min</ReviewRow>
                  <ReviewRow label="Ime" onEdit={() => goTo(4)}>{fields.customerName}</ReviewRow>
                  <ReviewRow label="Telefon" onEdit={() => goTo(4)}>{fields.customerPhone}</ReviewRow>
                  <ReviewRow label="E-mail" onEdit={() => goTo(4)}>{fields.customerEmail}</ReviewRow>
                  {fields.customerNote.trim() && <ReviewRow label="Napomena" onEdit={() => goTo(4)}>{fields.customerNote}</ReviewRow>}
                </dl>

                {/* Honeypot: hidden from people, bots fill it in */}
                <div aria-hidden="true" className="absolute left-[-9999px]">
                  <label>Website<input tabIndex={-1} autoComplete="off" value={fields.website} onChange={(e) => set("website", e.target.value)} /></label>
                </div>

                <div>
                  <label className="flex items-start gap-3 text-sm text-foreground/80">
                    <input type="checkbox" className="mt-1 size-4 shrink-0 accent-[var(--color-apex-red)]" checked={fields.consent} onChange={(e) => set("consent", e.target.checked)} />
                    <span>
                      Slažem se da APEX Fitness koristi moje podatke da bi me kontaktirao u vezi sa ovim terminom, u skladu sa{" "}
                      <Link href="/politika-privatnosti" className="underline underline-offset-4 hover:text-foreground">politikom privatnosti</Link>.
                    </span>
                  </label>
                  {errors.consent && <p className="mt-2 text-sm text-accent-text">{errors.consent}</p>}
                </div>

                {errors.form && <p role="alert" className="border-l-2 border-accent bg-accent/10 px-5 py-4 text-sm">{errors.form}</p>}

                <div>
                  <StepNav onBack={() => goTo(4)} next={<button type="submit" className={buttonClass("primary")}>Pošalji zahtev</button>} />
                  <p className="mt-4 text-xs text-foreground/55">
                    {type.requiresApproval
                      ? "Ovo je zahtev. Termin je rezervisan za tebe dok ga ne potvrdimo."
                      : "Termin se potvrđuje odmah."}
                  </p>
                </div>
              </form>
            </StepSection>
          )}
        </div>

        {/* Summary: sticky beside the steps on desktop, compact above them on mobile is the stepper */}
        <aside aria-label="Tvoj izbor" className="hidden lg:col-span-4 lg:block">
          <div className="sticky top-28 border border-foreground/10 bg-surface p-8">
            <p className="text-[0.6875rem] font-semibold tracking-[0.4em] text-foreground/55 uppercase">Tvoj termin</p>
            <dl className="mt-6 grid gap-5 text-sm">
              <SummaryItem label="Trening" value={type?.name} />
              <SummaryItem label="Datum" value={date ? formatDateLong(date) : null} />
              <SummaryItem label="Vreme" value={selected && type ? `${selected.time} · ${type.durationMinutes} min` : null} />
              <SummaryItem label="Format" value={type ? formatLabel(type) : null} />
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ---------- Stepper ---------- */

function Stepper({ current, reachable, onGo }: { current: Step; reachable: Step; onGo: (s: Step) => void }) {
  return (
    <nav aria-label="Koraci zakazivanja">
      {/* Mobile: one line + progress bar */}
      <div className="sm:hidden">
        <p className="flex items-baseline justify-between text-[0.6875rem] font-semibold tracking-[0.3em] uppercase">
          <span>Korak {current} / {STEPS.length}</span>
          <span className="text-foreground/60">{STEPS[current - 1]}</span>
        </p>
        <div className="mt-3 h-px bg-foreground/15">
          <div className="h-px bg-foreground transition-[width] duration-700 ease-premium" style={{ width: `${(current / STEPS.length) * 100}%` }} />
        </div>
      </div>
      {/* Tablet and up: all steps; finished ones are links back */}
      <ol className="hidden grid-cols-5 border-t border-foreground/15 sm:grid">
        {STEPS.map((label, i) => {
          const n = (i + 1) as Step;
          const isCurrent = n === current;
          const canGo = n < current || (n <= reachable && n !== current);
          const content = (
            <>
              <span className={`block text-[0.6875rem] font-semibold tracking-[0.3em] ${isCurrent ? "text-accent-text" : "text-foreground/40"}`}>0{n}</span>
              <span className={`mt-2 block text-[0.6875rem] font-semibold tracking-[0.25em] uppercase ${isCurrent ? "text-foreground" : n < current ? "text-foreground/75" : "text-foreground/40"}`}>
                {label}
              </span>
            </>
          );
          return (
            <li key={label} className={`relative pt-4 ${isCurrent ? "before:absolute before:-top-px before:left-0 before:h-px before:w-full before:bg-foreground" : ""}`}>
              {canGo ? (
                <button type="button" onClick={() => onGo(n)} className="text-left transition-opacity hover:opacity-80">{content}</button>
              ) : (
                <span aria-current={isCurrent ? "step" : undefined}>{content}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* ---------- Calendar ---------- */

type Day = { dateKey: string; closedReason: string | null; hasFreeSlot: boolean };

function Calendar({
  days,
  selected,
  monthOffset,
  onMonth,
  onPick,
}: {
  days: Day[];
  selected: string | null;
  monthOffset: number;
  onMonth: (n: number) => void;
  onPick: (dateKey: string) => void;
}) {
  const byKey = new Map(days.map((d) => [d.dateKey, d]));
  const first = fromDateKey(days[0].dateKey);
  const last = fromDateKey(days[days.length - 1].dateKey);
  const monthCount = (last.getFullYear() - first.getFullYear()) * 12 + last.getMonth() - first.getMonth() + 1;
  const offset = Math.min(Math.max(monthOffset, 0), monthCount - 1);
  const month = new Date(first.getFullYear(), first.getMonth() + offset, 1);
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const lead = isoWeekday(month) - 1;
  const anyFree = days.some((d) => d.hasFreeSlot);

  const arrow =
    "flex size-10 items-center justify-center border border-foreground/20 transition-colors duration-300 hover:border-foreground disabled:pointer-events-none disabled:opacity-25";

  return (
    <div className="max-w-xl">
      <div className="mb-6 flex items-center justify-between">
        <p aria-live="polite" className="font-heading text-xl font-extrabold uppercase">{monthTitle(month)}</p>
        <div className="flex gap-2">
          <button type="button" className={arrow} onClick={() => onMonth(offset - 1)} disabled={offset === 0} aria-label="Prethodni mesec">←</button>
          <button type="button" className={arrow} onClick={() => onMonth(offset + 1)} disabled={offset >= monthCount - 1} aria-label="Sledeći mesec">→</button>
        </div>
      </div>

      <div className="mb-2 grid grid-cols-7 gap-1 text-center text-[0.625rem] font-semibold tracking-[0.2em] text-foreground/50 uppercase sm:gap-2">
        {WEEKDAYS.map((w) => <span key={w}>{WEEKDAY_SHORT[w]}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {Array.from({ length: lead }, (_, i) => <span key={`pad-${i}`} />)}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const key = toDateKey(new Date(month.getFullYear(), month.getMonth(), i + 1));
          const d = byKey.get(key);
          const available = !!d && !d.closedReason && d.hasFreeSlot;
          const active = key === selected;
          const status = !d ? "van perioda za zakazivanje" : d.closedReason ? d.closedReason.toLowerCase() : d.hasFreeSlot ? "ima slobodnih termina" : "popunjeno";
          return (
            <button
              key={key}
              type="button"
              disabled={!available}
              aria-pressed={active}
              aria-label={`${formatDateLong(key)}, ${status}`}
              title={d?.closedReason ?? (d && !d.hasFreeSlot ? "Popunjeno" : undefined)}
              onClick={() => onPick(key)}
              className={`relative flex aspect-square min-w-0 flex-col items-center justify-center text-sm tabular-nums transition-colors duration-300 sm:text-base ${
                active
                  ? "bg-foreground font-bold text-graphite"
                  : available
                    ? "border border-foreground/20 font-semibold hover:border-foreground"
                    : d
                      ? "text-foreground/25 line-through decoration-foreground/20"
                      : "text-foreground/15"
              }`}
            >
              {i + 1}
              {available && !active && <span aria-hidden="true" className="absolute bottom-[18%] size-1 bg-accent" />}
            </button>
          );
        })}
      </div>

      <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-foreground/60">
        <li className="flex items-center gap-2"><span aria-hidden="true" className="relative size-4 border border-foreground/30"><span className="absolute bottom-0.5 left-1/2 size-1 -translate-x-1/2 bg-accent" /></span> Slobodni termini</li>
        <li className="flex items-center gap-2"><span aria-hidden="true" className="size-4 bg-foreground" /> Izabrano</li>
        <li className="flex items-center gap-2"><span aria-hidden="true" className="text-foreground/30 line-through">12</span> Zatvoreno ili popunjeno</li>
      </ul>
      {!anyFree && <p className="mt-6 text-sm text-foreground/70">Trenutno nema slobodnih termina za ovaj trening. Izaberi drugi trening ili nam se javi.</p>}
    </div>
  );
}

/* ---------- Time slots ---------- */

const PARTS = [
  { label: "Jutro", test: (h: number) => h < 12 },
  { label: "Popodne", test: (h: number) => h >= 12 && h < 17 },
  { label: "Veče", test: (h: number) => h >= 17 },
];

function SlotPicker({
  slots,
  selected,
  showRemaining,
  onPick,
}: {
  slots: Slot[];
  selected: Slot | null;
  showRemaining: boolean;
  onPick: (s: Slot) => void;
}) {
  if (slots.length === 0) return <p className="text-foreground/70">Za ovaj dan nema termina. Izaberi drugi datum.</p>;
  return (
    <div className="grid gap-10">
      {PARTS.map((part) => {
        const group = slots.filter((s) => part.test(Number(s.time.slice(0, 2))));
        if (!group.length) return null;
        return (
          <div key={part.label}>
            <p className="mb-4 text-[0.6875rem] font-semibold tracking-[0.35em] text-foreground/50 uppercase">{part.label}</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
              {group.map((s) => {
                const isSelected = selected?.startsAt === s.startsAt;
                const available = s.state === "available";
                return (
                  <button
                    key={s.startsAt}
                    type="button"
                    disabled={!available}
                    aria-pressed={isSelected}
                    aria-label={`${s.time}, ${available ? "slobodno" : s.reason ?? "nedostupno"}`}
                    onClick={() => onPick(s)}
                    className={`group px-4 py-4 text-left transition-colors duration-300 ${
                      isSelected
                        ? "bg-foreground text-graphite"
                        : available
                          ? "border border-foreground/25 hover:border-foreground"
                          : "border border-foreground/[0.06] bg-foreground/[0.02] text-foreground/30"
                    }`}
                  >
                    <span className={`block text-lg font-bold tabular-nums ${available ? "" : "line-through decoration-foreground/25"}`}>{s.time}</span>
                    <span className="mt-1 block text-[0.6875rem]">
                      {available
                        ? s.capacity > 1 && showRemaining
                          ? `Još ${s.remaining} ${s.remaining === 1 ? "mesto" : "mesta"}`
                          : "Slobodno"
                        : s.reason}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
      <ul className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-foreground/60">
        <li className="flex items-center gap-2"><span aria-hidden="true" className="size-4 border border-foreground/30" /> Slobodno</li>
        <li className="flex items-center gap-2"><span aria-hidden="true" className="size-4 bg-foreground" /> Izabrano</li>
        <li className="flex items-center gap-2"><span aria-hidden="true" className="size-4 border border-foreground/10 bg-foreground/[0.03]" /> Popunjeno / nedostupno</li>
      </ul>
    </div>
  );
}

/* ---------- Small parts ---------- */

function StepSection({ n, title, headingRef, children }: { n: number; title: string; headingRef: RefObject<HTMLHeadingElement | null>; children: ReactNode }) {
  return (
    <section aria-labelledby={`korak-${n}`}>
      <h2 id={`korak-${n}`} ref={headingRef} tabIndex={-1} className="mb-8 flex items-baseline gap-4 text-2xl outline-none md:text-3xl">
        <span className="font-body text-[0.6875rem] font-semibold tracking-[0.3em] text-foreground/45">0{n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function StepNav({ onBack, next }: { onBack: () => void; next?: ReactNode }) {
  return (
    <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-foreground/10 pt-8">
      {next}
      <button type="button" onClick={onBack} className="group flex items-center gap-3 text-[0.6875rem] font-semibold tracking-[0.3em] text-foreground/70 uppercase transition-colors hover:text-foreground">
        <span aria-hidden="true" className="transition-transform duration-500 ease-premium group-hover:-translate-x-1">←</span> Nazad
      </button>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="text-[0.6875rem] font-semibold tracking-[0.25em] text-foreground/60 uppercase">{label}</span>
      {children}
      {error && <span className="mt-2 block text-sm text-accent-text">{error}</span>}
    </label>
  );
}

function ReviewRow({ label, onEdit, children }: { label: string; onEdit: () => void; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 border-b border-foreground/10 py-4 sm:grid-cols-[8rem_1fr_auto]">
      <dt className="text-[0.6875rem] font-semibold tracking-[0.25em] text-foreground/55 uppercase">{label}</dt>
      <dd className="col-start-1 break-words sm:col-start-auto">{children}</dd>
      <dd className="col-start-2 row-span-2 row-start-1 sm:col-start-auto sm:row-span-1">
        <button type="button" onClick={onEdit} className="text-[0.6875rem] font-semibold tracking-[0.25em] text-foreground/60 uppercase underline-offset-4 hover:text-foreground hover:underline">
          Izmeni
        </button>
      </dd>
    </div>
  );
}

function SummaryItem({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="border-b border-foreground/10 pb-4 last:border-0 last:pb-0">
      <dt className="text-[0.6875rem] font-semibold tracking-[0.25em] text-foreground/50 uppercase">{label}</dt>
      <dd className={`mt-1.5 ${value ? "" : "text-foreground/30"}`}>{value ?? "—"}</dd>
    </div>
  );
}

function Confirmation({
  booking,
  type,
  headingRef,
  onNew,
}: {
  booking: Booking;
  type?: SessionType;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onNew: () => void;
}) {
  const date = booking.startsAt.slice(0, 10);
  const time = booking.startsAt.slice(11);
  const pending = booking.status === "PENDING";
  return (
    <div role="status" className="relative mx-auto max-w-3xl border border-foreground/15 bg-surface px-6 py-12 motion-safe:animate-hero-fade sm:px-12 md:py-16">
      <span aria-hidden="true" className="absolute top-0 left-0 h-0.5 w-full bg-accent" />
      <p className="flex items-center gap-4 text-[0.6875rem] font-semibold tracking-[0.4em] text-foreground/65 uppercase">
        <span aria-hidden="true" className="flex size-8 items-center justify-center border border-foreground/30 text-sm tracking-normal">✓</span>
        {pending ? "Zahtev je poslat" : "Termin je potvrđen"}
      </p>
      <h2 ref={headingRef} tabIndex={-1} className="mt-8 text-4xl outline-none md:text-5xl">
        Hvala,<br /><span className="font-light">{booking.customerName.split(" ")[0]}!</span>
      </h2>
      <p className="mt-6 max-w-lg text-foreground/75">
        {pending
          ? "Primili smo tvoj zahtev. Termin je sačuvan za tebe dok ga ne potvrdimo. Javićemo ti se uskoro."
          : "Vidimo se na treningu!"}
      </p>
      <dl className="mt-10 grid border-t border-foreground/15 sm:grid-cols-2">
        {[
          ["Trening", type?.name ?? "—"],
          ["Datum", formatDateLong(date)],
          ["Vreme", type ? `${time} · ${type.durationMinutes} min` : time],
          ["Telefon", booking.customerPhone],
        ].map(([label, value]) => (
          <div key={label} className="border-b border-foreground/10 py-4 sm:odd:pr-6">
            <dt className="text-[0.6875rem] font-semibold tracking-[0.25em] text-foreground/55 uppercase">{label}</dt>
            <dd className="mt-1.5">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3">
        <button type="button" onClick={onNew} className={buttonClass("light")}>Zakaži još jedan termin</button>
        <Link href="/" className={buttonClass("text")}>Početna</Link>
      </div>
    </div>
  );
}
