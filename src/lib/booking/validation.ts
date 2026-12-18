/**
 * Booking request validation (PROJECT_SPECIFICATION.md §11.5).
 * Used in the browser for quick feedback; the same schema must run again on the server.
 */
import { z } from "zod";

/** Accepts Serbian numbers (06x…, +381…, 00381…) and other international numbers. Returns +381… form. */
export function normalizePhone(input: string): string | null {
  const cleaned = input.replace(/[\s\-/().]/g, "");
  let digits: string;
  if (cleaned.startsWith("+")) digits = cleaned.slice(1);
  else if (cleaned.startsWith("00")) digits = cleaned.slice(2);
  else if (cleaned.startsWith("0")) digits = `381${cleaned.slice(1)}`;
  else return null;
  if (!/^\d{8,15}$/.test(digits)) return null;
  if (digits.startsWith("381") && !/^381\d{8,10}$/.test(digits)) return null;
  return `+${digits}`;
}

export const bookingRequestSchema = z.object({
  sessionTypeId: z.string().min(1, "Izaberi vrstu termina."),
  startsAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Izaberi termin."),
  customerName: z
    .string()
    .trim()
    .min(2, "Unesi ime i prezime.")
    .max(100, "Ime je predugačko.")
    .regex(/^[\p{L}][\p{L}\s'.-]*$/u, "Ime može da sadrži samo slova."),
  customerPhone: z
    .string()
    .trim()
    .transform((v, ctx) => {
      const phone = normalizePhone(v);
      if (!phone) {
        ctx.addIssue({ code: "custom", message: "Unesi ispravan broj telefona, npr. 060 123 4567." });
        return z.NEVER;
      }
      return phone;
    }),
  customerEmail: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("Unesi ispravnu e-mail adresu.")),
  customerNote: z.string().trim().max(500, "Napomena može imati najviše 500 karaktera.").default(""),
  consent: z.literal(true, "Potrebna je saglasnost za obradu podataka."),
  /** Honeypot: real visitors never fill this hidden field. */
  website: z.string().max(0).optional(),
});

export type BookingRequestInput = z.input<typeof bookingRequestSchema>;
export type BookingRequest = z.output<typeof bookingRequestSchema>;

/** Owner's manual entry (booked in person, by phone, Instagram…). Lighter than the public form: no consent step, phone and e-mail optional. */
export const manualBookingSchema = z.object({
  sessionTypeId: z.string().min(1, "Izaberi vrstu treninga."),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Izaberi datum."),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Izaberi vreme."),
  customerName: z.string().trim().min(2, "Unesi ime klijenta.").max(100, "Ime je predugačko."),
  customerPhone: z
    .string()
    .trim()
    .transform((v, ctx) => {
      if (!v) return "";
      const phone = normalizePhone(v);
      if (!phone) {
        ctx.addIssue({ code: "custom", message: "Neispravan broj, npr. 060 123 4567." });
        return z.NEVER;
      }
      return phone;
    }),
  customerEmail: z.union([z.literal(""), z.string().trim().toLowerCase().pipe(z.email("Neispravna e-mail adresa."))]),
  customerNote: z.string().trim().max(500, "Najviše 500 karaktera.").default(""),
  status: z.enum(["CONFIRMED", "COMPLETED"]),
});
export type ManualBookingInput = z.input<typeof manualBookingSchema>;
export type ManualBooking = z.output<typeof manualBookingSchema>;
