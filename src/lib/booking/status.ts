/** Booking status rules: PROJECT_SPECIFICATION.md §10.6. */
import type { BookingStatus } from "./types";

/** Allowed transitions. REJECTED, CANCELLED and COMPLETED are final. */
export const TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  PENDING: ["CONFIRMED", "REJECTED", "CANCELLED"],
  CONFIRMED: ["CANCELLED", "COMPLETED"],
  REJECTED: [],
  CANCELLED: [],
  COMPLETED: [],
};

export const canTransition = (from: BookingStatus, to: BookingStatus) => TRANSITIONS[from].includes(to);

export const STATUS_LABELS: Record<BookingStatus, string> = {
  PENDING: "Na čekanju",
  CONFIRMED: "Potvrđeno",
  REJECTED: "Odbijeno",
  CANCELLED: "Otkazano",
  COMPLETED: "Održano",
};

/** Button text for the admin action that moves a booking INTO this status. */
export const ACTION_LABELS: Partial<Record<BookingStatus, string>> = {
  CONFIRMED: "Potvrdi",
  REJECTED: "Odbij",
  CANCELLED: "Otkaži",
  COMPLETED: "Označi kao održano",
};
