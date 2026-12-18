/**
 * Slot calculation: pure functions, no storage, no browser APIs.
 * Rules: PROJECT_SPECIFICATION.md §10.6 (statuses) and §10.7 (hours, exceptions, blocks).
 */
import type { Booking, BookingConfig, Slot, SessionType } from "./types";
import {
  addDays,
  addMinutes,
  fromDateKey,
  fromLocalDateTime,
  isoWeekday,
  minutesToTime,
  timeToMinutes,
  toDateKey,
} from "./time";

/** Does this booking currently hold a place? Only CONFIRMED and non-expired PENDING do. */
export function holdsPlace(booking: Booking, now: Date): boolean {
  if (booking.status === "CONFIRMED") return true;
  if (booking.status === "PENDING") {
    return !booking.pendingExpiresAt || fromLocalDateTime(booking.pendingExpiresAt) > now;
  }
  return false;
}

export function isPendingExpired(booking: Booking, now: Date): boolean {
  return (
    booking.status === "PENDING" &&
    !!booking.pendingExpiresAt &&
    fromLocalDateTime(booking.pendingExpiresAt) <= now
  );
}

type Window = { start: number; end: number };

/** Opening windows (minutes from midnight) for a date, after applying exceptions. Empty = closed. */
export function getOpeningWindows(config: BookingConfig, dateKey: string): Window[] {
  const exception = config.exceptions.find((e) => e.dateFrom <= dateKey && dateKey <= e.dateTo);
  if (exception?.kind === "CLOSED") return [];
  if (exception?.kind === "SPECIAL_HOURS" && exception.opensAt && exception.closesAt) {
    return [{ start: timeToMinutes(exception.opensAt), end: timeToMinutes(exception.closesAt) }];
  }
  const weekday = isoWeekday(fromDateKey(dateKey));
  return config.openingHours
    .filter((h) => h.weekday === weekday)
    .map((h) => ({ start: timeToMinutes(h.opensAt), end: timeToMinutes(h.closesAt) }));
}

export function getClosedReason(config: BookingConfig, dateKey: string): string | null {
  const exception = config.exceptions.find((e) => e.dateFrom <= dateKey && dateKey <= e.dateTo);
  if (exception?.kind === "CLOSED") return exception.reason || "Zatvoreno";
  return getOpeningWindows(config, dateKey).length === 0 ? "Zatvoreno" : null;
}

/** Is the date inside the booking window (today … today + bookingWindowDays)? */
export function isWithinBookingWindow(config: BookingConfig, dateKey: string, now: Date): boolean {
  const today = toDateKey(now);
  const last = toDateKey(addDays(now, config.settings.bookingWindowDays));
  return dateKey >= today && dateKey <= last;
}

const overlaps = (aStart: Date, aEnd: Date, bStart: Date, bEnd: Date) => aStart < bEnd && bStart < aEnd;

/** All slots of one session type on one date, with their state. */
export function getSlotsForDate(
  config: BookingConfig,
  bookings: Booking[],
  sessionTypeId: string,
  dateKey: string,
  now: Date,
): Slot[] {
  const type = config.sessionTypes.find((t) => t.id === sessionTypeId && t.isActive);
  if (!type || !isWithinBookingWindow(config, dateKey, now)) return [];

  const opening = getOpeningWindows(config, dateKey);
  if (opening.length === 0) return [];

  const weekday = isoWeekday(fromDateKey(dateKey));
  const earliest = addMinutes(now, config.settings.minNoticeHours * 60);
  const slots: Slot[] = [];

  for (const schedule of config.schedules) {
    if (schedule.sessionTypeId !== type.id || schedule.weekday !== weekday) continue;
    const step = Math.max(5, schedule.stepMinutes || type.durationMinutes);
    const windowEnd = timeToMinutes(schedule.endTime);

    for (let m = timeToMinutes(schedule.startTime); m + type.durationMinutes <= windowEnd; m += step) {
      const startM = m;
      const endM = m + type.durationMinutes;
      // The whole slot must fit inside the gym's opening hours that day.
      if (!opening.some((w) => startM >= w.start && endM <= w.end)) continue;
      slots.push(buildSlot(config, bookings, type, dateKey, startM, endM, now, earliest));
    }
  }

  // Remove duplicates if two schedule windows overlap, keep chronological order.
  const unique = new Map(slots.map((s) => [s.startsAt, s]));
  return [...unique.values()].sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

function buildSlot(
  config: BookingConfig,
  bookings: Booking[],
  type: SessionType,
  dateKey: string,
  startM: number,
  endM: number,
  now: Date,
  earliest: Date,
): Slot {
  const startsAt = `${dateKey}T${minutesToTime(startM)}`;
  const endsAt = `${dateKey}T${minutesToTime(endM)}`;
  const start = fromLocalDateTime(startsAt);
  const end = fromLocalDateTime(endsAt);

  const override = config.capacityOverrides.find(
    (o) => o.sessionTypeId === type.id && o.startsAt === startsAt,
  );
  const capacity = override ? override.capacity : type.defaultCapacity;
  // Overlap, not only the exact start: a booking the owner entered at an off-schedule time still takes the place.
  const taken = bookings.filter(
    (b) =>
      b.sessionTypeId === type.id &&
      holdsPlace(b, now) &&
      overlaps(start, end, fromLocalDateTime(b.startsAt), fromLocalDateTime(b.endsAt)),
  ).length;
  const base = {
    sessionTypeId: type.id,
    startsAt,
    endsAt,
    time: minutesToTime(startM),
    capacity,
    taken,
    remaining: Math.max(0, capacity - taken),
  };

  if (start <= now) return { ...base, state: "unavailable", reason: "Termin je prošao" };
  if (start < earliest) {
    return {
      ...base,
      state: "unavailable",
      reason: `Zakazuje se najmanje ${config.settings.minNoticeHours} h unapred`,
    };
  }

  const blocked = config.blocks.some(
    (b) =>
      b.date === dateKey &&
      (b.sessionTypeId === null || b.sessionTypeId === type.id) &&
      overlaps(start, end, fromLocalDateTime(`${b.date}T${b.startTime}`), fromLocalDateTime(`${b.date}T${b.endTime}`)),
  );
  if (blocked) return { ...base, state: "unavailable", reason: "Termin nije dostupan" };

  // Shared resource (e.g. one trainer): a booking of another type at the same time takes it.
  if (type.resource) {
    const sharing = new Set(
      config.sessionTypes.filter((t) => t.id !== type.id && t.resource === type.resource).map((t) => t.id),
    );
    const resourceBusy = bookings.some(
      (b) =>
        sharing.has(b.sessionTypeId) &&
        holdsPlace(b, now) &&
        overlaps(start, end, fromLocalDateTime(b.startsAt), fromLocalDateTime(b.endsAt)),
    );
    if (resourceBusy) return { ...base, remaining: 0, state: "full", reason: "Zauzeto" };
  }

  if (taken >= capacity) return { ...base, state: "full", reason: "Popunjeno" };
  return { ...base, state: "available" };
}

/** Dates the public calendar shows, with whether each has at least one free slot. */
export function getBookableDays(
  config: BookingConfig,
  bookings: Booking[],
  sessionTypeId: string,
  now: Date,
) {
  const days: { dateKey: string; closedReason: string | null; hasFreeSlot: boolean }[] = [];
  for (let i = 0; i <= config.settings.bookingWindowDays; i++) {
    const dateKey = toDateKey(addDays(now, i));
    const closedReason = getClosedReason(config, dateKey);
    const hasFreeSlot =
      !closedReason &&
      getSlotsForDate(config, bookings, sessionTypeId, dateKey, now).some((s) => s.state === "available");
    days.push({ dateKey, closedReason, hasFreeSlot });
  }
  return days;
}
