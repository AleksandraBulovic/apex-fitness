/**
 * EXAMPLE booking setup for the preview (owner answered "stavi primere").
 * Every value here is a placeholder to be replaced by the owner in the admin panel.
 * No prices: they are never part of the booking system (PROJECT_SPECIFICATION.md §2).
 */
import { getSlotsForDate } from "./availability";
import { addDays, addMinutes, toDateKey, toLocalDateTime } from "./time";
import type { Booking, BookingConfig, BookingStatus, SessionSchedule, Weekday } from "./types";

const weekdays = (days: Weekday[], sessionTypeId: string, startTime: string, endTime: string, stepMinutes: number) =>
  days.map(
    (weekday): SessionSchedule => ({
      id: `${sessionTypeId}-${weekday}-${startTime}`,
      sessionTypeId,
      weekday,
      startTime,
      endTime,
      stepMinutes,
    }),
  );

export const demoConfig: BookingConfig = {
  sessionTypes: [
    {
      id: "personalni",
      name: "Personalni trening",
      description: "Trening jedan na jedan sa trenerom, prilagođen tvom cilju.",
      durationMinutes: 45,
      defaultCapacity: 1,
      requiresApproval: true,
      resource: "trener", // shares the trainer with "probni"
      isActive: true,
      isExample: true,
    },
    {
      id: "probni",
      name: "Probni trening",
      description: "Prvi dolazak: upoznaj prostor, trenera i način rada.",
      durationMinutes: 45,
      defaultCapacity: 1,
      requiresApproval: true,
      resource: "trener",
      isActive: true,
      isExample: true,
    },
    {
      id: "grupni",
      name: "Grupni funkcionalni trening",
      description: "Funkcionalni trening u maloj grupi.",
      durationMinutes: 45,
      defaultCapacity: 8,
      requiresApproval: true,
      resource: "sala", // shares the room with "joga"
      isActive: true,
      isExample: true,
    },
    {
      id: "joga",
      name: "Joga",
      description: "Pokretljivost, disanje i balans.",
      durationMinutes: 60,
      defaultCapacity: 10,
      requiresApproval: true,
      resource: "sala",
      isActive: true,
      isExample: true,
    },
    {
      id: "physio",
      name: "APEX Physio konsultacija",
      description: "Procena i saveti fizioterapeuta.",
      durationMinutes: 45,
      defaultCapacity: 1,
      requiresApproval: true,
      resource: "",
      isActive: false, // example of a type the owner can switch on later
      isExample: true,
    },
  ],
  openingHours: [
    ...([1, 2, 3, 4, 5] as Weekday[]).map((weekday) => ({
      id: `open-${weekday}`,
      weekday,
      opensAt: "07:00",
      closesAt: "22:00",
    })),
    { id: "open-6", weekday: 6, opensAt: "09:00", closesAt: "15:00" },
    // Sunday: no row = closed
  ],
  schedules: [
    ...weekdays([1, 2, 3, 4, 5], "personalni", "07:00", "21:00", 60),
    ...weekdays([6], "personalni", "09:00", "14:00", 60),
    ...weekdays([1, 2, 3, 4, 5], "probni", "07:00", "21:00", 60),
    ...weekdays([6], "probni", "09:00", "14:00", 60),
    ...weekdays([1, 3, 5], "grupni", "18:00", "18:45", 45),
    ...weekdays([2, 4], "grupni", "08:00", "08:45", 45),
    ...weekdays([2, 4], "joga", "19:00", "20:00", 60),
    ...weekdays([6], "joga", "10:00", "11:00", 60),
  ],
  exceptions: [
    { id: "ex-1", dateFrom: "2026-12-31", dateTo: "2026-12-31", kind: "SPECIAL_HOURS", opensAt: "09:00", closesAt: "15:00", reason: "Doček Nove godine (primer)" },
    { id: "ex-2", dateFrom: "2027-01-01", dateTo: "2027-01-02", kind: "CLOSED", reason: "Nova godina (primer)" },
    { id: "ex-3", dateFrom: "2027-01-07", dateTo: "2027-01-07", kind: "CLOSED", reason: "Božić (primer)" },
  ],
  blocks: [],
  capacityOverrides: [],
  settings: {
    bookingWindowDays: 30,
    minNoticeHours: 2,
    pendingExpiryHours: 24,
    showRemainingPlaces: true,
  },
};

/** Example bookings placed on real upcoming slots, so the preview shows every state. */
export function createDemoBookings(config: BookingConfig, now: Date): Booking[] {
  const bookings: Booking[] = [];
  let n = 0;

  const add = (sessionTypeId: string, startsAt: string, endsAt: string, status: BookingStatus) => {
    n++;
    const created = toLocalDateTime(addMinutes(now, -60 * n));
    bookings.push({
      id: `demo-${n}`,
      sessionTypeId,
      startsAt,
      endsAt,
      status,
      customerName: `Test Klijent ${n}`,
      customerPhone: `+3816000000${String(n).padStart(2, "0")}`,
      customerEmail: `test${n}@primer.rs`,
      customerNote: n === 1 ? "Primer napomene: imam povredu kolena." : "",
      consentAt: created,
      pendingExpiresAt:
        status === "PENDING" ? toLocalDateTime(addMinutes(now, config.settings.pendingExpiryHours * 60)) : null,
      createdAt: created,
      history: [{ from: null, to: status, at: created, by: "customer" }],
      isExample: true,
    });
  };

  const firstFreeSlots = (typeId: string, count: number) => {
    const found = [];
    for (let i = 1; i <= config.settings.bookingWindowDays && found.length < count; i++) {
      const day = toDateKey(addDays(now, i));
      for (const s of getSlotsForDate(config, bookings, typeId, day, now)) {
        if (s.state === "available" && found.length < count) found.push(s);
      }
    }
    return found;
  };

  const [p1, p2] = firstFreeSlots("personalni", 2);
  if (p1) add("personalni", p1.startsAt, p1.endsAt, "CONFIRMED"); // shows "Popunjeno"
  if (p2) add("personalni", p2.startsAt, p2.endsAt, "PENDING"); // holds the place while waiting

  const [g1] = firstFreeSlots("grupni", 1);
  if (g1) for (let i = 0; i < 5; i++) add("grupni", g1.startsAt, g1.endsAt, i < 4 ? "CONFIRMED" : "PENDING"); // "još 3 mesta"

  const [j1] = firstFreeSlots("joga", 1);
  if (j1) add("joga", j1.startsAt, j1.endsAt, "PENDING");

  return bookings;
}
