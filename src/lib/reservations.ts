import { z } from "zod";

export const RESERVATION_STATUSES = ["pending", "confirmed", "cancelled"] as const;
export type ReservationStatus = (typeof RESERVATION_STATUSES)[number];

export const STATUS_LABELS: Record<ReservationStatus, string> = {
  pending: "Na čekanju",
  confirmed: "Potvrđeno",
  cancelled: "Otkazano",
};

export type Reservation = {
  id: string;
  user_id: string;
  guest_name: string;
  check_in: string;
  check_out: string;
  guests: number;
  total_price: number;
  status: ReservationStatus;
  notes: string | null;
  created_at: string;
};

/** Raw text values as typed into the reservation form. */
export type ReservationFormValues = {
  guest_name: string;
  check_in: string;
  check_out: string;
  guests: string;
  total_price: string;
  status: string;
  notes: string;
};

export const MAX_GUESTS = 20;

function isValidIsoDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
}

const dateField = (requiredMessage: string) =>
  z.string().min(1, requiredMessage).refine(isValidIsoDate, "Datum nije ispravan.");

export const reservationSchema = z
  .object({
    guest_name: z
      .string()
      .trim()
      .min(1, "Unesite ime i prezime gosta.")
      .max(100, "Ime može imati najviše 100 znakova."),
    check_in: dateField("Izaberite datum dolaska."),
    check_out: dateField("Izaberite datum odlaska."),
    guests: z
      .string()
      .trim()
      .min(1, "Unesite broj gostiju.")
      .transform((value) => Number(value))
      .pipe(
        z
          .number("Broj gostiju mora biti cijeli broj.")
          .int("Broj gostiju mora biti cijeli broj.")
          .min(1, "Potreban je najmanje jedan gost.")
          .max(MAX_GUESTS, `Najviše ${MAX_GUESTS} gostiju.`),
      ),
    total_price: z
      .string()
      .trim()
      .min(1, "Unesite ukupnu cijenu.")
      .transform((value) => Number(value.replace(",", ".")))
      .pipe(
        z
          .number("Cijena mora biti broj.")
          .min(0, "Cijena ne može biti negativna.")
          .max(1_000_000, "Cijena je prevelika."),
      ),
    status: z.enum(RESERVATION_STATUSES, "Izaberite status rezervacije."),
    notes: z.string().trim().max(1000, "Napomena može imati najviše 1000 znakova."),
  })
  .refine((value) => value.check_out > value.check_in, {
    path: ["check_out"],
    message: "Datum odlaska mora biti poslije datuma dolaska.",
  });

export type ReservationInput = z.infer<typeof reservationSchema>;

export type ReservationStats = {
  total: number;
  confirmed: number;
  pending: number;
  confirmedValue: number;
};

export function calculateStats(
  reservations: ReadonlyArray<Pick<Reservation, "status" | "total_price">>,
): ReservationStats {
  const stats: ReservationStats = { total: 0, confirmed: 0, pending: 0, confirmedValue: 0 };
  for (const reservation of reservations) {
    stats.total += 1;
    if (reservation.status === "confirmed") {
      stats.confirmed += 1;
      stats.confirmedValue += Number(reservation.total_price);
    } else if (reservation.status === "pending") {
      stats.pending += 1;
    }
  }
  return stats;
}

const eurFormatter = new Intl.NumberFormat("de-DE", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** 1250.5 -> "1.250,50 €" */
export function formatEur(amount: number): string {
  return `${eurFormatter.format(amount)} €`;
}

/** "2026-12-19" -> "19.12.2026." */
export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.slice(0, 10).split("-");
  if (!year || !month || !day) return isoDate;
  return `${day}.${month}.${year}.`;
}

export function countNights(checkIn: string, checkOut: string): number {
  const start = Date.parse(`${checkIn.slice(0, 10)}T00:00:00Z`);
  const end = Date.parse(`${checkOut.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(start) || Number.isNaN(end)) return 0;
  return Math.max(0, Math.round((end - start) / 86_400_000));
}
