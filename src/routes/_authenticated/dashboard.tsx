import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { CalendarCheck, CalendarDays, CalendarPlus, Clock, Wallet } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState, PageError, PageLoading } from "@/components/PageStates";
import { ReservationList } from "@/components/ReservationList";
import { StatCard } from "@/components/StatCard";
import { Button } from "@/components/ui/button";
import { calculateStats, formatEur } from "@/lib/reservations";
import { reservationsQuery } from "@/lib/reservations-api";

const TITLE = "Dashboard | Vučko – Apartment Manager";
const DESCRIPTION = "Pregled rezervacija, statusa i prihoda apartmana.";
const RECENT_COUNT = 5;

export const Route = createFileRoute("/_authenticated/dashboard")({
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
  errorComponent: DashboardError,
  notFoundComponent: () => <PageError title="Stranica nije pronađena" text="" />,
  component: Dashboard,
});

function DashboardError({ reset }: ErrorComponentProps) {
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

function Dashboard() {
  const { data: reservations } = useSuspenseQuery(reservationsQuery);
  const stats = calculateStats(reservations);
  const recent = reservations.slice(0, RECENT_COUNT);

  return (
    <>
      <PageHeader
        title="Dashboard"
        text="Pregled rezervacija vašeg apartmana."
        action={<NewReservationButton />}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Ukupno rezervacija"
          value={String(stats.total)}
          icon={<CalendarDays className="size-4" aria-hidden="true" />}
        />
        <StatCard
          label="Potvrđene rezervacije"
          value={String(stats.confirmed)}
          icon={<CalendarCheck className="size-4" aria-hidden="true" />}
        />
        <StatCard
          label="Rezervacije na čekanju"
          value={String(stats.pending)}
          icon={<Clock className="size-4" aria-hidden="true" />}
        />
        <StatCard
          label="Vrijednost potvrđenih"
          value={formatEur(stats.confirmedValue)}
          icon={<Wallet className="size-4" aria-hidden="true" />}
        />
      </div>

      <section className="mt-10">
        <div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
          <h2 className="min-w-0 text-xl font-semibold text-foreground">Nedavne rezervacije</h2>
          {reservations.length > 0 ? (
            <Link
              to="/rezervacije"
              className="text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Sve rezervacije
            </Link>
          ) : null}
        </div>
        {recent.length > 0 ? (
          <ReservationList reservations={recent} />
        ) : (
          <EmptyState
            icon={<CalendarDays className="size-5" aria-hidden="true" />}
            title="Još nema rezervacija"
            text="Kada unesete prvu rezervaciju, ovdje će se pojaviti pregled i statistika."
            action={<NewReservationButton />}
          />
        )}
      </section>
    </>
  );
}
