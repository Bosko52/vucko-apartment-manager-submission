import { queryOptions } from "@tanstack/react-query";
import { requireSupabase } from "@/lib/supabase";
import {
  RESERVATION_STATUSES,
  type Reservation,
  type ReservationInput,
  type ReservationStatus,
} from "@/lib/reservations";

const COLUMNS =
  "id, user_id, guest_name, check_in, check_out, guests, total_price, status, notes, created_at";

type Row = {
  id: string;
  user_id: string;
  guest_name: string;
  check_in: string;
  check_out: string;
  guests: number;
  total_price: number;
  status: string;
  notes: string | null;
  created_at: string;
};

function toStatus(value: string): ReservationStatus {
  return RESERVATION_STATUSES.find((status) => status === value) ?? "pending";
}

function toReservation(row: Row): Reservation {
  return { ...row, total_price: Number(row.total_price), status: toStatus(row.status) };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The signed-in user's reservations, newest first. Row level security limits them to the owner. */
export async function listReservations(): Promise<Reservation[]> {
  const { data, error } = await requireSupabase()
    .from("reservations")
    .select(COLUMNS)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data.map(toReservation);
}

/** One reservation, or null when it does not exist or belongs to someone else. */
export async function getReservation(id: string): Promise<Reservation | null> {
  if (!UUID.test(id)) return null;
  const { data, error } = await requireSupabase()
    .from("reservations")
    .select(COLUMNS)
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? toReservation(data) : null;
}

export async function createReservation(input: ReservationInput): Promise<Reservation> {
  const { data, error } = await requireSupabase()
    .from("reservations")
    .insert({
      guest_name: input.guest_name,
      check_in: input.check_in,
      check_out: input.check_out,
      guests: input.guests,
      total_price: input.total_price,
      status: input.status,
      notes: input.notes === "" ? null : input.notes,
    })
    .select(COLUMNS)
    .single();
  if (error) throw new Error(error.message);
  return toReservation(data);
}

export const reservationKeys = {
  all: ["reservations"] as const,
  list: ["reservations", "list"] as const,
  detail: (id: string) => ["reservations", "detail", id] as const,
};

export const reservationsQuery = queryOptions({
  queryKey: reservationKeys.list,
  queryFn: listReservations,
});

export const reservationQuery = (id: string) =>
  queryOptions({
    queryKey: reservationKeys.detail(id),
    queryFn: () => getReservation(id),
  });
