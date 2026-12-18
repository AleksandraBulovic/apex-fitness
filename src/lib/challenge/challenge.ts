/**
 * APEX 45 challenge: pure rules, no storage. Mirrors the planned database design
 * (PROJECT_SPECIFICATION.md §11.8), so the demo store can later be swapped for Supabase.
 *
 * Integrity rules:
 * - Progress counts ONLY bookings with status COMPLETED ("Održano"). Only the owner can set that
 *   status (admin panel); customers cannot report sessions themselves.
 * - Only sessions inside the participant's 45-day window count.
 * - No leaderboard, no comparing people, nothing is shown publicly about a participant.
 */
import { addDays, fromDateKey, toDateKey } from "@/lib/booking/time";
import type { Booking } from "@/lib/booking/types";

export const CHALLENGE = {
  name: "APEX 45",
  days: 45,
  milestones: [5, 10, 20, 30, 45] as const,
  // TODO: potvrditi sa vlasnikom: the challenge itself, its rules and milestones are a proposal.
  isExample: true,
};

export type Milestone = (typeof CHALLENGE.milestones)[number];

/** Someone the owner enrolled. Identified by phone (normalised); the name is only shown in admin and on their own card. */
export type ChallengeParticipant = {
  id: string;
  customerKey: string;
  customerName: string;
  /** "YYYY-MM-DD", first day of the 45-day window */
  startDate: string;
  createdAt: string;
};

/** Same person across bookings: digits of the (already normalised) phone number. */
export const customerKey = (phone: string) => phone.replace(/\D/g, "");

export const firstName = (fullName: string) => fullName.trim().split(/\s+/)[0] ?? "";

export function challengeEndDate(startDate: string) {
  return toDateKey(addDays(fromDateKey(startDate), CHALLENGE.days - 1));
}

/** Verified sessions: held (COMPLETED) bookings of this person inside the window, oldest first. */
export function verifiedSessions(bookings: Booking[], participant: ChallengeParticipant): Booking[] {
  const end = challengeEndDate(participant.startDate);
  return bookings
    .filter((b) => {
      const day = b.startsAt.slice(0, 10);
      return (
        b.status === "COMPLETED" &&
        customerKey(b.customerPhone) === participant.customerKey &&
        day >= participant.startDate &&
        day <= end
      );
    })
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

export type ChallengeProgress = {
  count: number;
  total: number;
  endDate: string;
  /** 1…45 while running, 0 before the start, >45 after the end */
  dayNumber: number;
  daysLeft: number;
  status: "upcoming" | "active" | "ended";
  reached: Milestone[];
  next: Milestone | null;
  /** Date each milestone was reached (date of that verified session) */
  reachedOn: Partial<Record<Milestone, string>>;
};

export function challengeProgress(bookings: Booking[], participant: ChallengeParticipant, now: Date): ChallengeProgress {
  const sessions = verifiedSessions(bookings, participant);
  const count = Math.min(sessions.length, CHALLENGE.milestones[CHALLENGE.milestones.length - 1]);
  const endDate = challengeEndDate(participant.startDate);
  const today = toDateKey(now);
  const dayNumber = Math.round((fromDateKey(today).getTime() - fromDateKey(participant.startDate).getTime()) / 86_400_000) + 1;
  const status = today < participant.startDate ? "upcoming" : today > endDate ? "ended" : "active";
  const reached = CHALLENGE.milestones.filter((m) => count >= m);
  const reachedOn: ChallengeProgress["reachedOn"] = {};
  for (const m of reached) reachedOn[m] = sessions[m - 1].startsAt.slice(0, 10);
  return {
    count,
    total: CHALLENGE.days,
    endDate,
    dayNumber: Math.max(0, dayNumber),
    daysLeft: status === "active" ? CHALLENGE.days - dayNumber : status === "upcoming" ? CHALLENGE.days : 0,
    status,
    reached,
    next: CHALLENGE.milestones.find((m) => count < m) ?? null,
    reachedOn,
  };
}

/** People who have bookings, for picking a participant in admin (latest name per phone). */
export function knownCustomers(bookings: Booking[]) {
  const map = new Map<string, { key: string; name: string; phone: string; completed: number }>();
  for (const b of [...bookings].sort((a, b) => a.createdAt.localeCompare(b.createdAt))) {
    const key = customerKey(b.customerPhone);
    if (!key) continue; // entered by the owner without a phone: can't be matched to a person
    const prev = map.get(key);
    map.set(key, {
      key,
      name: b.customerName,
      phone: b.customerPhone,
      completed: (prev?.completed ?? 0) + (b.status === "COMPLETED" ? 1 : 0),
    });
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, "sr"));
}
