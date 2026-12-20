import { useSuspenseQuery } from "@tanstack/react-query";
import {
  Link,
  createFileRoute,
  notFound,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { PageError, PageLoading } from "@/components/PageStates";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { countNights, formatDate, formatEur } from "@/lib/reservations";
import { reservationQuery } from "@/lib/reservations-api";

const TITLE = "Detalji rezervacije | Vučko – Apartment Manager";
const DESCRIPTION = "Svi podaci o izabranoj rezervaciji apartmana.";

export const Route = createFileRoute("/_authenticated/rezervacije/$id")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: async ({ context, params }) => {
    const reservation = await context.queryClient.ensureQueryData(reservationQuery(params.id));
    if (!reservation) throw notFound();
    return null;
  },
  pendingMs: 150,
  pendingComponent: () => <PageLoading label="Učitavanje rezervacije…" />,
  errorComponent: DetailsError,
  notFoundComponent: DetailsNotFound,
  component: ReservationDetails,
});

function BackLink() {
  return (
    <Link
      to="/rezervacije"
      className="inline-flex items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline"
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      Nazad na rezervacije
    </Link>
  );
}

function DetailsError({ reset }: ErrorComponentProps) {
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

function DetailsNotFound() {
  return (
    <div className="space-y-6">
      <BackLink />
      <PageError
        title="Rezervacija nije pronađena"
        text="Ova rezervacija ne postoji ili nemate pristup njenim podacima."
      />
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="mt-1.5 text-base text-foreground">{children}</dd>
    </div>
  );
}

function ReservationDetails() {
  const { id } = Route.useParams();
  const { data: reservation } = useSuspenseQuery(reservationQuery(id));
  if (!reservation) return <DetailsNotFound />;

  const nights = countNights(reservation.check_in, reservation.check_out);

  return (
    <>
      <BackLink />
      <div className="mt-6 max-w-3xl rounded-xl border bg-card p-5 shadow-card sm:p-8">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 border-b pb-6">
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">Rezervacija</p>
            <h1 className="mt-1 text-3xl font-semibold break-words text-foreground">
              {reservation.guest_name}
            </h1>
          </div>
          <StatusBadge status={reservation.status} />
        </div>

        <dl className="mt-6 grid gap-6 sm:grid-cols-2">
          <Field label="Datum dolaska">{formatDate(reservation.check_in)}</Field>
          <Field label="Datum odlaska">{formatDate(reservation.check_out)}</Field>
          <Field label="Broj noćenja">{nights}</Field>
          <Field label="Broj gostiju">{reservation.guests}</Field>
          <Field label="Ukupna cijena">{formatEur(reservation.total_price)}</Field>
          <Field label="Rezervacija unesena">{formatDate(reservation.created_at)}</Field>
          <div className="sm:col-span-2">
            <Field label="Napomena">
              {reservation.notes ? (
                <span className="break-words whitespace-pre-wrap">{reservation.notes}</span>
              ) : (
                <span className="text-muted-foreground">Nema napomene.</span>
              )}
            </Field>
          </div>
        </dl>
      </div>
      <div className="mt-6">
        <Button asChild variant="outline">
          <Link to="/rezervacije">
            <ArrowLeft aria-hidden="true" />
            Nazad na rezervacije
          </Link>
        </Button>
      </div>
    </>
  );
}
