/**
 * Small date helpers for gym-local wall-clock values.
 * Strings are compared and built without time zones; the demo runs in the
 * visitor's browser, which for APEX customers is Europe/Belgrade.
 */
import type { Weekday } from "./types";

export const pad = (n: number) => String(n).padStart(2, "0");

export const toDateKey = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const toLocalDateTime = (d: Date) =>
  `${toDateKey(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

/** "YYYY-MM-DD" -> Date at local midnight */
export const fromDateKey = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};

/** "YYYY-MM-DDTHH:MM" -> Date (local) */
export const fromLocalDateTime = (value: string) => {
  const [date, time] = value.split("T");
  const [h, min] = time.split(":").map(Number);
  const d = fromDateKey(date);
  d.setHours(h, min, 0, 0);
  return d;
};

export const timeToMinutes = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

export const minutesToTime = (mins: number) => `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`;

export const isoWeekday = (d: Date): Weekday => (((d.getDay() + 6) % 7) + 1) as Weekday;

export const addDays = (d: Date, days: number) => {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + days);
  return copy;
};

export const addMinutes = (d: Date, mins: number) => new Date(d.getTime() + mins * 60_000);

export const WEEKDAY_NAMES: Record<Weekday, string> = {
  1: "Ponedeljak",
  2: "Utorak",
  3: "Sreda",
  4: "Četvrtak",
  5: "Petak",
  6: "Subota",
  7: "Nedelja",
};

export const WEEKDAY_SHORT: Record<Weekday, string> = {
  1: "Pon",
  2: "Uto",
  3: "Sre",
  4: "Čet",
  5: "Pet",
  6: "Sub",
  7: "Ned",
};

const MONTHS = ["jan", "feb", "mar", "apr", "maj", "jun", "jul", "avg", "sep", "okt", "nov", "dec"];

export const formatDateShort = (key: string) => {
  const d = fromDateKey(key);
  return `${d.getDate()}. ${MONTHS[d.getMonth()]}`;
};

export const formatDateLong = (key: string) => {
  const d = fromDateKey(key);
  return `${WEEKDAY_NAMES[isoWeekday(d)]}, ${d.getDate()}. ${MONTHS[d.getMonth()]} ${d.getFullYear()}.`;
};
