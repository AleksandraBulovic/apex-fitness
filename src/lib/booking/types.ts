/**
 * Booking domain types. Mirrors the database design in
 * PROJECT_SPECIFICATION.md §11.2, so the demo can later be swapped for Supabase.
 *
 * Dates are "YYYY-MM-DD", times "HH:MM", local date-times "YYYY-MM-DDTHH:MM",
 * all in gym local time (Europe/Belgrade).
 */

export const BOOKING_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "REJECTED",
  "CANCELLED",
  "COMPLETED",
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

/** ISO weekday: 1 = Monday … 7 = Sunday */
export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type SessionType = {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  defaultCapacity: number;
  requiresApproval: boolean;
  /** Types with the same resource can't overlap (e.g. they share one trainer). Empty = independent. */
  resource: string;
  isActive: boolean;
  isExample: boolean;
};

export type OpeningHours = {
  id: string;
  weekday: Weekday;
  opensAt: string;
  closesAt: string;
};

export type SessionSchedule = {
  id: string;
  sessionTypeId: string;
  weekday: Weekday;
  startTime: string;
  endTime: string;
  stepMinutes: number;
};

export type DateException = {
  id: string;
  dateFrom: string;
  dateTo: string;
  kind: "CLOSED" | "SPECIAL_HOURS";
  opensAt?: string;
  closesAt?: string;
  reason: string;
};

export type SlotBlock = {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  /** null = blocks every session type */
  sessionTypeId: string | null;
  reason: string;
};

export type CapacityOverride = {
  id: string;
  sessionTypeId: string;
  startsAt: string;
  capacity: number;
};

export type BookingSettings = {
  bookingWindowDays: number;
  minNoticeHours: number;
  pendingExpiryHours: number;
  showRemainingPlaces: boolean;
};

export type BookingConfig = {
  sessionTypes: SessionType[];
  openingHours: OpeningHours[];
  schedules: SessionSchedule[];
  exceptions: DateException[];
  blocks: SlotBlock[];
  capacityOverrides: CapacityOverride[];
  settings: BookingSettings;
};

export type StatusChange = {
  from: BookingStatus | null;
  to: BookingStatus;
  at: string;
  by: "customer" | "admin" | "system";
};

export type Booking = {
  id: string;
  sessionTypeId: string;
  startsAt: string;
  endsAt: string;
  status: BookingStatus;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  customerNote: string;
  consentAt: string;
  /** Only for PENDING: after this moment the request no longer holds a place. */
  pendingExpiresAt: string | null;
  createdAt: string;
  history: StatusChange[];
  isExample: boolean;
  /** Where it came from: the public site, or entered by the owner (booked in person, by phone, Instagram…). Missing = website. */
  source?: "website" | "admin";
};

export type SlotState = "available" | "full" | "unavailable";

export type Slot = {
  sessionTypeId: string;
  startsAt: string;
  endsAt: string;
  time: string;
  state: SlotState;
  capacity: number;
  taken: number;
  remaining: number;
  /** Why it is not available, in Serbian, for the UI */
  reason?: string;
};
