"use client";

/**
 * DEMO storage: keeps the booking config and bookings in this browser's
 * localStorage, so the public page and the admin panel can be tried together.
 *
 * It follows the same rules as the planned database (§11.3): the slot is
 * re-checked against the latest saved data immediately before saving.
 * In the real version this runs inside a locked database transaction.
 */
import { useMemo, useSyncExternalStore } from "react";
import { newId } from "@/lib/id";
import { getClosedReason, getOpeningWindows, getSlotsForDate, holdsPlace } from "./availability";
import { createDemoBookings, demoConfig } from "./demo-data";
import { canTransition } from "./status";
import { addMinutes, fromLocalDateTime, timeToMinutes, toLocalDateTime } from "./time";
import type { Booking, BookingConfig, BookingStatus } from "./types";
import type { BookingRequest, ManualBooking } from "./validation";

const STORAGE_KEY = "apex-booking-demo-v1";
const CHANGE_EVENT = "apex-booking-demo-change";

type DemoState = { config: BookingConfig; bookings: Booking[] };

function readRaw(): string {
  let raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const now = new Date();
    raw = JSON.stringify({ config: demoConfig, bookings: createDemoBookings(demoConfig, now) });
    localStorage.setItem(STORAGE_KEY, raw);
  }
  return raw;
}

function readState(): DemoState {
  return JSON.parse(readRaw()) as DemoState;
}

function writeState(state: DemoState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => e.key === STORAGE_KEY && onChange();
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onStorage); // other tabs
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/** Current demo state, or null while rendering on the server / before hydration. */
export function useDemoState(): DemoState | null {
  const raw = useSyncExternalStore(subscribe, readRaw, () => null);
  return useMemo(() => (raw ? (JSON.parse(raw) as DemoState) : null), [raw]);
}

// Clock that updates every 30 s; null on the server so nothing time-based is prerendered.
const CLOCK_MS = 30_000;
function subscribeClock(onChange: () => void) {
  const id = window.setInterval(onChange, CLOCK_MS);
  return () => window.clearInterval(id);
}
const clockSnapshot = () => Math.floor(Date.now() / CLOCK_MS);

export function useNow(): Date | null {
  const tick = useSyncExternalStore(subscribeClock, clockSnapshot, () => null);
  return useMemo(() => (tick === null ? null : new Date(tick * CLOCK_MS)), [tick]);
}

export type CreateResult =
  | { ok: true; booking: Booking }
  | { ok: false; error: "SLOT_TAKEN" | "SLOT_INVALID" | "TYPE_INACTIVE" };

/** Create a booking request. Re-reads the latest data and re-checks the slot first. */
export function createBooking(request: BookingRequest): CreateResult {
  const now = new Date();
  const state = readState(); // latest data, like taking the lock in the database
  const type = state.config.sessionTypes.find((t) => t.id === request.sessionTypeId && t.isActive);
  if (!type) return { ok: false, error: "TYPE_INACTIVE" };

  const dateKey = request.startsAt.slice(0, 10);
  const slot = getSlotsForDate(state.config, state.bookings, type.id, dateKey, now).find(
    (s) => s.startsAt === request.startsAt,
  );
  if (!slot) return { ok: false, error: "SLOT_INVALID" };
  if (slot.state !== "available") return { ok: false, error: "SLOT_TAKEN" };

  const at = toLocalDateTime(now);
  const status: BookingStatus = type.requiresApproval ? "PENDING" : "CONFIRMED";
  const booking: Booking = {
    id: newId(),
    sessionTypeId: type.id,
    startsAt: slot.startsAt,
    endsAt: slot.endsAt,
    status,
    customerName: request.customerName,
    customerPhone: request.customerPhone,
    customerEmail: request.customerEmail,
    customerNote: request.customerNote,
    consentAt: at,
    pendingExpiresAt:
      status === "PENDING"
        ? toLocalDateTime(addMinutes(now, state.config.settings.pendingExpiryHours * 60))
        : null,
    createdAt: at,
    history: [{ from: null, to: status, at, by: "customer" }],
    isExample: false,
    source: "website",
  };
  writeState({ ...state, bookings: [...state.bookings, booking] });
  return { ok: true, booking };
}

export type ManualResult = { ok: true; booking: Booking } | { ok: false; warnings: string[] } | { ok: false; error: string };

/**
 * Owner adds a booking made outside the website. It takes its place exactly like a website booking,
 * so the slot disappears from the public calendar. Conflicts (full, blocked, closed, outside hours,
 * trainer busy) are returned as warnings; the owner can save anyway with force = true.
 */
export function addManualBooking(input: ManualBooking, force = false): ManualResult {
  const now = new Date();
  const state = readState(); // latest data
  const type = state.config.sessionTypes.find((t) => t.id === input.sessionTypeId);
  if (!type) return { ok: false, error: "Vrsta treninga ne postoji." };

  const startsAt = `${input.date}T${input.time}`;
  const start = fromLocalDateTime(startsAt);
  const end = addMinutes(start, type.durationMinutes);
  const endsAt = toLocalDateTime(end);
  if (input.status === "COMPLETED" && start > now) return { ok: false, error: "Trening u budućnosti ne može biti označen kao održan." };

  const overlaps = (b: { startsAt: string; endsAt: string }) => fromLocalDateTime(b.startsAt) < end && start < fromLocalDateTime(b.endsAt);
  const warnings: string[] = [];
  const closed = getClosedReason(state.config, input.date);
  if (closed) warnings.push(`Taj dan je zatvoreno (${closed}).`);
  else {
    const s = timeToMinutes(input.time);
    const e = s + type.durationMinutes;
    if (!getOpeningWindows(state.config, input.date).some((w) => s >= w.start && e <= w.end)) warnings.push("Termin je van radnog vremena.");
  }
  const override = state.config.capacityOverrides.find((o) => o.sessionTypeId === type.id && o.startsAt === startsAt);
  const capacity = override ? override.capacity : type.defaultCapacity;
  const taken = state.bookings.filter((b) => b.sessionTypeId === type.id && holdsPlace(b, now) && overlaps(b)).length;
  if (taken >= capacity) warnings.push(`Termin je već pun (${taken}/${capacity}).`);
  if (type.resource) {
    const sharing = new Set(state.config.sessionTypes.filter((t) => t.id !== type.id && t.resource === type.resource).map((t) => t.id));
    if (state.bookings.some((b) => sharing.has(b.sessionTypeId) && holdsPlace(b, now) && overlaps(b))) warnings.push("Trener je u to vreme zauzet drugim terminom.");
  }
  if (state.config.blocks.some((b) => b.date === input.date && (b.sessionTypeId === null || b.sessionTypeId === type.id) && overlaps({ startsAt: `${b.date}T${b.startTime}`, endsAt: `${b.date}T${b.endTime}` }))) {
    warnings.push("Ovo vreme je blokirano.");
  }
  if (warnings.length && !force) return { ok: false, warnings };

  const at = toLocalDateTime(now);
  const booking: Booking = {
    id: newId(),
    sessionTypeId: type.id,
    startsAt,
    endsAt,
    status: input.status,
    customerName: input.customerName,
    customerPhone: input.customerPhone,
    customerEmail: input.customerEmail,
    customerNote: input.customerNote,
    consentAt: "", // entered by the owner, not a website consent
    pendingExpiresAt: null,
    createdAt: at,
    history: [{ from: null, to: input.status, at, by: "admin" }],
    isExample: false,
    source: "admin",
  };
  writeState({ ...state, bookings: [...state.bookings, booking] });
  return { ok: true, booking };
}

export type StatusResult = { ok: true } | { ok: false; error: string };

/** Admin status change, with the same capacity re-check when confirming. */
export function changeBookingStatus(id: string, to: BookingStatus): StatusResult {
  const now = new Date();
  const state = readState();
  const booking = state.bookings.find((b) => b.id === id);
  if (!booking) return { ok: false, error: "Rezervacija nije pronađena." };
  if (!canTransition(booking.status, to)) return { ok: false, error: "Ova promena statusa nije dozvoljena." };

  // Confirming an EXPIRED pending request: it no longer holds its place, so check capacity again.
  if (to === "CONFIRMED" && !holdsPlace(booking, now)) {
    const others = state.bookings.filter((b) => b.id !== id);
    const slot = getSlotsForDate(state.config, others, booking.sessionTypeId, booking.startsAt.slice(0, 10), now).find(
      (s) => s.startsAt === booking.startsAt,
    );
    if (slot && slot.state === "full") return { ok: false, error: "Termin je u međuvremenu popunjen." };
  }

  const at = toLocalDateTime(now);
  const updated: Booking = {
    ...booking,
    status: to,
    pendingExpiresAt: to === "PENDING" ? booking.pendingExpiresAt : null,
    history: [...booking.history, { from: booking.status, to, at, by: "admin" }],
  };
  writeState({ ...state, bookings: state.bookings.map((b) => (b.id === id ? updated : b)) });
  return { ok: true };
}

export function updateConfig(update: (config: BookingConfig) => BookingConfig) {
  const state = readState();
  writeState({ ...state, config: update(state.config) });
}

export function resetDemo() {
  localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}
