import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { formatDate, formatEur, type Reservation } from "@/lib/reservations";

/** Table on wide screens, stacked cards on phones. Every row opens the reservation's details. */
export function ReservationList({ reservations }: { reservations: ReadonlyArray<Reservation> }) {
  return (
    <>
      <div className="hidden overflow-hidden rounded-xl border bg-card shadow-card md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/60 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            <tr>
              <th scope="col" className="px-5 py-3">
                Gost
              </th>
              <th scope="col" className="px-5 py-3">
                Dolazak
              </th>
              <th scope="col" className="px-5 py-3">
                Odlazak
              </th>
              <th scope="col" className="px-5 py-3 text-right">
                Gosti
              </th>
              <th scope="col" className="px-5 py-3 text-right">
                Cijena
              </th>
              <th scope="col" className="px-5 py-3">
                Status
              </th>
              <th scope="col" className="px-5 py-3">
                <span className="sr-only">Detalji</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {reservations.map((reservation) => (
              <tr key={reservation.id} className="transition-colors hover:bg-muted/40">
                <td className="max-w-56 truncate px-5 py-4 font-medium text-foreground">
                  {reservation.guest_name}
                </td>
                <td className="px-5 py-4 whitespace-nowrap">{formatDate(reservation.check_in)}</td>
                <td className="px-5 py-4 whitespace-nowrap">{formatDate(reservation.check_out)}</td>
                <td className="px-5 py-4 text-right tabular-nums">{reservation.guests}</td>
                <td className="px-5 py-4 text-right whitespace-nowrap tabular-nums">
                  {formatEur(reservation.total_price)}
                </td>
                <td className="px-5 py-4">
                  <StatusBadge status={reservation.status} />
                </td>
                <td className="px-5 py-4 text-right">
                  <Link
                    to="/rezervacije/$id"
                    params={{ id: reservation.id }}
                    aria-label={`Detalji rezervacije: ${reservation.guest_name}`}
                    className="inline-flex items-center gap-1 font-medium text-primary underline-offset-4 hover:underline"
                  >
                    Detalji
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="space-y-3 md:hidden">
        {reservations.map((reservation) => (
          <li key={reservation.id}>
            <Link
              to="/rezervacije/$id"
              params={{ id: reservation.id }}
              aria-label={`Detalji rezervacije: ${reservation.guest_name}`}
              className="block rounded-xl border bg-card p-4 shadow-card"
            >
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                <p className="min-w-0 truncate font-medium text-foreground">
                  {reservation.guest_name}
                </p>
                <StatusBadge status={reservation.status} />
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                {formatDate(reservation.check_in)} – {formatDate(reservation.check_out)}
              </p>
              <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-sm">
                <span className="text-muted-foreground">Gosti: {reservation.guests}</span>
                <span className="font-semibold text-foreground tabular-nums">
                  {formatEur(reservation.total_price)}
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
