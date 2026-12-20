import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { CalendarDays, CalendarPlus } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState, PageError, PageLoading } from "@/components/PageStates";
import { ReservationList } from "@/components/ReservationList";
import { Button } from "@/components/ui/button";
import { reservationsQuery } from "@/lib/reservations-api";

const TITLE = "Rezervacije | Vučko – Apartment Manager";
const DESCRIPTION = "Spisak svih rezervacija apartmana sa datumima, cijenom i statusom.";

export const Route = createFileRoute("/_authenticated/rezervacije/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(reservationsQuery),
  pendingMs: 150,
  pendingComponent: () => <PageLoading label="Učitavanje rezervacija…" />,
  errorComponent: ReservationsError,
  notFoundComponent: () => <PageError title="Stranica nije pronađena" text="" />,
  component: Reservations,
});

function ReservationsError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <PageError
      onRetry={() => {
        void router.invalidate();
        reset();
      }}
    />
  );
}

function NewReservationButton() {
  return (
    <Button asChild size="lg">
      <Link to="/rezervacije/nova">
        <CalendarPlus aria-hidden="true" />
        Nova rezervacija
      </Link>
    </Button>
  );
}

function Reservations() {
  const { data: reservations } = useSuspenseQuery(reservationsQuery);

  return (
    <>
      <PageHeader
        title="Rezervacije"
        text={
          reservations.length > 0
            ? `Ukupno rezervacija: ${reservations.length}`
            : "Sve rezervacije vašeg apartmana."
        }
        action={<NewReservationButton />}
      />
      {reservations.length > 0 ? (
        <ReservationList reservations={reservations} />
      ) : (
        <EmptyState
          icon={<CalendarDays className="size-5" aria-hidden="true" />}
          title="Još nema rezervacija"
          text="Unesite prvu rezervaciju i ona će se pojaviti na ovom spisku."
          action={<NewReservationButton />}
        />
      )}
    </>
  );
}
