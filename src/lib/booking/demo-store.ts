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
import { getSlotsForDate, holdsPlace } from "./availability";
import { createDemoBookings, demoConfig } from "./demo-data";
import { canTransition } from "./status";
import { addMinutes, toLocalDateTime } from "./time";
import type { Booking, BookingConfig, BookingStatus } from "./types";
import type { BookingRequest } from "./validation";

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
