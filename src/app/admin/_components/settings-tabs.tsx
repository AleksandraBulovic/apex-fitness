"use client";

import { useState, type FormEvent } from "react";
import { holdsPlace } from "@/lib/booking/availability";
import { updateConfig } from "@/lib/booking/demo-store";
import { formatDateLong, fromLocalDateTime, WEEKDAY_NAMES } from "@/lib/booking/time";
import type { Booking, BookingConfig, DateException, SessionType, SlotBlock, Weekday } from "@/lib/booking/types";
import { ExampleBadge } from "@/components/ui/example-badge";
import { dangerButton, fieldClass, Labeled, newId, Panel, primaryButton, smallButton } from "./admin-ui";

const WEEKDAYS: Weekday[] = [1, 2, 3, 4, 5, 6, 7];

type TabProps = { config: BookingConfig; bookings: Booking[]; now: Date };

/* ---------- Session types ---------- */

export function SessionTypesTab({ config }: TabProps) {
  const patch = (id: string, changes: Partial<SessionType>) =>
    updateConfig((c) => ({ ...c, sessionTypes: c.sessionTypes.map((t) => (t.id === id ? { ...t, ...changes } : t)) }));

  const add = () =>
    updateConfig((c) => ({
      ...c,
      sessionTypes: [
        ...c.sessionTypes,
        { id: newId(), name: "Nova vrsta termina", description: "", durationMinutes: 60, defaultCapacity: 1, requiresApproval: true, resource: "", isActive: false, isExample: false },
      ],
    }));

  return (
    <Panel
      title="Vrste termina"
      description="Šta posetioci mogu da zakažu. Trajanje i kapacitet važe za nove termine; postojeće rezervacije zadržavaju svoje vreme. Vrste sa istim „zajedničkim resursom” (npr. isti trener) ne mogu da se preklope."
    >
      <div className="grid gap-4">
        {config.sessionTypes.map((t) => (
          <div key={t.id} className="grid gap-4 border border-foreground/10 bg-graphite p-4 md:grid-cols-6">
            <Labeled label="Naziv" className="md:col-span-2">
              <input className={fieldClass} value={t.name} onChange={(e) => patch(t.id, { name: e.target.value })} />
            </Labeled>
            <Labeled label="Trajanje (min)">
              <input className={fieldClass} type="number" min={15} step={5} value={t.durationMinutes} onChange={(e) => patch(t.id, { durationMinutes: Math.max(15, Number(e.target.value) || 15) })} />
            </Labeled>
            <Labeled label="Kapacitet">
              <input className={fieldClass} type="number" min={1} value={t.defaultCapacity} onChange={(e) => patch(t.id, { defaultCapacity: Math.max(1, Number(e.target.value) || 1) })} />
            </Labeled>
            <Labeled label="Zajednički resurs" className="md:col-span-2">
              <input className={fieldClass} placeholder="npr. trener, sala" value={t.resource} onChange={(e) => patch(t.id, { resource: e.target.value.trim() })} />
            </Labeled>
            <Labeled label="Opis" className="md:col-span-4">
              <input className={fieldClass} value={t.description} onChange={(e) => patch(t.id, { description: e.target.value })} />
            </Labeled>
            <div className="flex flex-col justify-end gap-2 text-sm md:col-span-2">
              <label className="flex items-center gap-2"><input type="checkbox" checked={t.isActive} onChange={(e) => patch(t.id, { isActive: e.target.checked })} /> Aktivno (vidljivo za zakazivanje)</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={t.requiresApproval} onChange={(e) => patch(t.id, { requiresApproval: e.target.checked })} /> Zahteva moju potvrdu</label>
              {t.isExample && <ExampleBadge className="self-start" />}
            </div>
          </div>
        ))}
      </div>
      <button type="button" className={`${smallButton} mt-4`} onClick={add}>+ Dodaj vrstu termina</button>
    </Panel>
  );
}

/* ---------- Working hours ---------- */

export function HoursTab({ config }: TabProps) {
  const setDay = (weekday: Weekday, open: boolean, opensAt = "08:00", closesAt = "20:00") =>
    updateConfig((c) => ({
      ...c,
      openingHours: [
        ...c.openingHours.filter((h) => h.weekday !== weekday),
        ...(open ? [{ id: `open-${weekday}`, weekday, opensAt, closesAt }] : []),
      ],
    }));

  return (
    <Panel title="Radno vreme" description="Važi svake nedelje. Za praznike i izuzetne dane koristi „Izuzeci”.">
      <div className="grid gap-2">
        {WEEKDAYS.map((d) => {
          const row = config.openingHours.find((h) => h.weekday === d);
          return (
            <div key={d} className="grid grid-cols-[1fr_auto] items-center gap-3 border-b border-foreground/10 py-3 sm:grid-cols-[160px_120px_1fr]">
              <span className="font-semibold">{WEEKDAY_NAMES[d]}</span>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={!!row} onChange={(e) => setDay(d, e.target.checked)} /> Otvoreno
              </label>
              {row ? (
                <div className="col-span-2 flex items-center gap-2 sm:col-span-1">
                  <input className={`${fieldClass} w-32`} type="time" value={row.opensAt} onChange={(e) => setDay(d, true, e.target.value, row.closesAt)} aria-label={`${WEEKDAY_NAMES[d]} otvara`} />
                  <span>–</span>
                  <input className={`${fieldClass} w-32`} type="time" value={row.closesAt} onChange={(e) => setDay(d, true, row.opensAt, e.target.value)} aria-label={`${WEEKDAY_NAMES[d]} zatvara`} />
                </div>
              ) : (
                <span className="col-span-2 text-sm text-foreground/50 sm:col-span-1">Zatvoreno</span>
              )}
            </div>
          );
        })}
      </div>
    </Panel>
  );
}

/* ---------- Weekly schedules per session type ---------- */

export function SchedulesTab({ config }: TabProps) {
  const [typeId, setTypeId] = useState(config.sessionTypes[0]?.id ?? "");
  const rows = config.schedules
    .filter((s) => s.sessionTypeId === typeId)
    .sort((a, b) => a.weekday - b.weekday || a.startTime.localeCompare(b.startTime));
  const type = config.sessionTypes.find((t) => t.id === typeId);

  const patch = (id: string, changes: Partial<(typeof rows)[number]>) =>
    updateConfig((c) => ({ ...c, schedules: c.schedules.map((s) => (s.id === id ? { ...s, ...changes } : s)) }));
  const remove = (id: string) => updateConfig((c) => ({ ...c, schedules: c.schedules.filter((s) => s.id !== id) }));
  const add = () =>
    updateConfig((c) => ({
      ...c,
      schedules: [...c.schedules, { id: newId(), sessionTypeId: typeId, weekday: 1, startTime: "09:00", endTime: "12:00", stepMinutes: type?.durationMinutes ?? 60 }],
    }));

  return (
    <Panel
      title="Raspored termina"
      description="Kada se koja vrsta termina nudi u običnoj nedelji. Termini se prave automatski unutar ovih vremena, na svakih „korak” minuta, i samo u okviru radnog vremena."
    >
      <Labeled label="Vrsta termina" className="mb-6 max-w-sm">
        <select className={fieldClass} value={typeId} onChange={(e) => setTypeId(e.target.value)}>
          {config.sessionTypes.map((t) => <option key={t.id} value={t.id}>{t.name}{t.isActive ? "" : " (neaktivno)"}</option>)}
        </select>
      </Labeled>
      <div className="grid gap-2">
        {rows.length === 0 && <p className="text-sm text-foreground/60">Nema rasporeda za ovu vrstu termina.</p>}
        {rows.map((s) => (
          <div key={s.id} className="grid grid-cols-2 items-end gap-3 border-b border-foreground/10 pb-3 sm:grid-cols-[1fr_1fr_1fr_1fr_auto]">
            <Labeled label="Dan">
              <select className={fieldClass} value={s.weekday} onChange={(e) => patch(s.id, { weekday: Number(e.target.value) as Weekday })}>
                {WEEKDAYS.map((d) => <option key={d} value={d}>{WEEKDAY_NAMES[d]}</option>)}
              </select>
            </Labeled>
            <Labeled label="Od"><input className={fieldClass} type="time" value={s.startTime} onChange={(e) => patch(s.id, { startTime: e.target.value })} /></Labeled>
            <Labeled label="Do"><input className={fieldClass} type="time" value={s.endTime} onChange={(e) => patch(s.id, { endTime: e.target.value })} /></Labeled>
            <Labeled label="Korak (min)"><input className={fieldClass} type="number" min={5} step={5} value={s.stepMinutes} onChange={(e) => patch(s.id, { stepMinutes: Math.max(5, Number(e.target.value) || 5) })} /></Labeled>
            <button type="button" className={dangerButton} onClick={() => remove(s.id)}>Obriši</button>
          </div>
        ))}
      </div>
      <button type="button" className={`${smallButton} mt-4`} onClick={add} disabled={!typeId}>+ Dodaj vreme</button>
    </Panel>
  );
}

/* ---------- Exceptions (holidays, special days) ---------- */

export function ExceptionsTab({ config, bookings, now }: TabProps) {
  const [form, setForm] = useState({ dateFrom: "", dateTo: "", kind: "CLOSED" as DateException["kind"], opensAt: "09:00", closesAt: "15:00", reason: "" });
  const affected = (from: string, to: string) =>
    bookings.filter((b) => holdsPlace(b, now) && b.startsAt.slice(0, 10) >= from && b.startsAt.slice(0, 10) <= to);

  function add(e: FormEvent) {
    e.preventDefault();
    if (!form.dateFrom) return;
    const dateTo = form.dateTo && form.dateTo >= form.dateFrom ? form.dateTo : form.dateFrom;
    const hit = affected(form.dateFrom, dateTo);
    if (hit.length && !window.confirm(`U tom periodu postoji ${hit.length} aktivnih rezervacija. One se NE otkazuju automatski — proveri ih u „Rezervacije”. Nastaviti?`)) return;
    const item: DateException = {
      id: newId(),
      dateFrom: form.dateFrom,
      dateTo,
      kind: form.kind,
      reason: form.reason || (form.kind === "CLOSED" ? "Zatvoreno" : "Posebno radno vreme"),
      ...(form.kind === "SPECIAL_HOURS" ? { opensAt: form.opensAt, closesAt: form.closesAt } : {}),
    };
    updateConfig((c) => ({ ...c, exceptions: [...c.exceptions, item] }));
    setForm((f) => ({ ...f, dateFrom: "", dateTo: "", reason: "" }));
  }

  const list = [...config.exceptions].sort((a, b) => a.dateFrom.localeCompare(b.dateFrom));

  return (
    <Panel title="Izuzeci: praznici i posebni dani" description="Imaju prednost nad redovnim radnim vremenom. Postojeće rezervacije se nikad ne otkazuju same.">
      <form onSubmit={add} className="mb-8 grid items-end gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Labeled label="Od datuma"><input required className={fieldClass} type="date" value={form.dateFrom} onChange={(e) => setForm({ ...form, dateFrom: e.target.value })} /></Labeled>
        <Labeled label="Do datuma"><input className={fieldClass} type="date" value={form.dateTo} onChange={(e) => setForm({ ...form, dateTo: e.target.value })} /></Labeled>
        <Labeled label="Vrsta">
          <select className={fieldClass} value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as DateException["kind"] })}>
            <option value="CLOSED">Zatvoreno</option>
            <option value="SPECIAL_HOURS">Drugačije radno vreme</option>
          </select>
        </Labeled>
        {form.kind === "SPECIAL_HOURS" && (
          <>
            <Labeled label="Otvara"><input className={fieldClass} type="time" value={form.opensAt} onChange={(e) => setForm({ ...form, opensAt: e.target.value })} /></Labeled>
            <Labeled label="Zatvara"><input className={fieldClass} type="time" value={form.closesAt} onChange={(e) => setForm({ ...form, closesAt: e.target.value })} /></Labeled>
          </>
        )}
        <Labeled label="Razlog"><input className={fieldClass} placeholder="npr. Praznik" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></Labeled>
        <button type="submit" className={primaryButton}>Dodaj</button>
      </form>
      <ul className="grid gap-2">
        {list.length === 0 && <li className="text-sm text-foreground/60">Nema izuzetaka.</li>}
        {list.map((x) => (
          <li key={x.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-foreground/10 py-3 text-sm">
            <span>
              <strong>{formatDateLong(x.dateFrom)}{x.dateTo !== x.dateFrom && ` – ${formatDateLong(x.dateTo)}`}</strong>
              {" · "}{x.kind === "CLOSED" ? "Zatvoreno" : `${x.opensAt}–${x.closesAt}`}{" · "}{x.reason}
            </span>
            <button type="button" className={dangerButton} onClick={() => updateConfig((c) => ({ ...c, exceptions: c.exceptions.filter((e) => e.id !== x.id) }))}>Obriši</button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/* ---------- Blocks ---------- */

export function BlocksTab({ config, bookings, now }: TabProps) {
  const [form, setForm] = useState({ date: "", startTime: "10:00", endTime: "12:00", sessionTypeId: "", reason: "" });

  function add(e: FormEvent) {
    e.preventDefault();
    if (!form.date || form.endTime <= form.startTime) return;
    const start = fromLocalDateTime(`${form.date}T${form.startTime}`);
    const end = fromLocalDateTime(`${form.date}T${form.endTime}`);
    const hit = bookings.filter(
      (b) =>
        holdsPlace(b, now) &&
        (!form.sessionTypeId || b.sessionTypeId === form.sessionTypeId) &&
        fromLocalDateTime(b.startsAt) < end &&
        start < fromLocalDateTime(b.endsAt),
    );
    if (hit.length && !window.confirm(`U tom vremenu postoji ${hit.length} aktivnih rezervacija. One se NE otkazuju automatski. Nastaviti?`)) return;
    const block: SlotBlock = { id: newId(), date: form.date, startTime: form.startTime, endTime: form.endTime, sessionTypeId: form.sessionTypeId || null, reason: form.reason || "Blokirano" };
    updateConfig((c) => ({ ...c, blocks: [...c.blocks, block] }));
    setForm((f) => ({ ...f, date: "", reason: "" }));
  }

  const typeName = (id: string | null) => (id ? config.sessionTypes.find((t) => t.id === id)?.name ?? "?" : "Sve vrste");
  const list = [...config.blocks].sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`));

  return (
    <Panel title="Blokade termina" description="Zatvori određeno vreme za sve vrste termina ili samo za jednu (npr. trener je odsutan).">
      <form onSubmit={add} className="mb-8 grid items-end gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Labeled label="Datum"><input required className={fieldClass} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Labeled>
        <Labeled label="Od"><input className={fieldClass} type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} /></Labeled>
        <Labeled label="Do"><input className={fieldClass} type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} /></Labeled>
        <Labeled label="Za">
          <select className={fieldClass} value={form.sessionTypeId} onChange={(e) => setForm({ ...form, sessionTypeId: e.target.value })}>
            <option value="">Sve vrste</option>
            {config.sessionTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </Labeled>
        <Labeled label="Razlog"><input className={fieldClass} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></Labeled>
        <button type="submit" className={primaryButton}>Blokiraj</button>
      </form>
      <ul className="grid gap-2">
        {list.length === 0 && <li className="text-sm text-foreground/60">Nema blokada.</li>}
        {list.map((b) => (
          <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-foreground/10 py-3 text-sm">
            <span><strong>{formatDateLong(b.date)}</strong> · {b.startTime}–{b.endTime} · {typeName(b.sessionTypeId)} · {b.reason}</span>
            <button type="button" className={dangerButton} onClick={() => updateConfig((c) => ({ ...c, blocks: c.blocks.filter((x) => x.id !== b.id) }))}>Ukloni</button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/* ---------- General settings ---------- */

export function GeneralTab({ config }: TabProps) {
  const s = config.settings;
  const patch = (changes: Partial<typeof s>) => updateConfig((c) => ({ ...c, settings: { ...c.settings, ...changes } }));
  return (
    <Panel title="Podešavanja zakazivanja">
      <div className="grid max-w-3xl gap-5 sm:grid-cols-3">
        <Labeled label="Zakazivanje unapred (dana)">
          <input className={fieldClass} type="number" min={1} max={180} value={s.bookingWindowDays} onChange={(e) => patch({ bookingWindowDays: Math.min(180, Math.max(1, Number(e.target.value) || 1)) })} />
        </Labeled>
        <Labeled label="Najkasnije pre termina (sati)">
          <input className={fieldClass} type="number" min={0} max={72} value={s.minNoticeHours} onChange={(e) => patch({ minNoticeHours: Math.min(72, Math.max(0, Number(e.target.value) || 0)) })} />
        </Labeled>
        <Labeled label="Zahtev ističe posle (sati)">
          <input className={fieldClass} type="number" min={1} max={168} value={s.pendingExpiryHours} onChange={(e) => patch({ pendingExpiryHours: Math.min(168, Math.max(1, Number(e.target.value) || 1)) })} />
        </Labeled>
      </div>
      <label className="mt-6 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={s.showRemainingPlaces} onChange={(e) => patch({ showRemainingPlaces: e.target.checked })} />
        Prikaži posetiocima broj slobodnih mesta na grupnim terminima
      </label>
    </Panel>
  );
}
