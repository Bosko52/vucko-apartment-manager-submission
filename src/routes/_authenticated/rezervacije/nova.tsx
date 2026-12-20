import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { ReservationForm } from "@/components/ReservationForm";
import { Button } from "@/components/ui/button";
import { createReservation, reservationKeys } from "@/lib/reservations-api";

const TITLE = "Nova rezervacija | Vučko – Apartment Manager";
const DESCRIPTION = "Unesite novu rezervaciju apartmana.";

export const Route = createFileRoute("/_authenticated/rezervacije/nova")({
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
  component: NewReservation,
});

function NewReservation() {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: createReservation,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: reservationKeys.all }),
  });
  const saved = mutation.data;

  return (
    <>
      <PageHeader title="Nova rezervacija" text="Unesite podatke o gostu i boravku." />
      <div className="max-w-3xl rounded-xl border bg-card p-5 shadow-card sm:p-8">
        {saved ? (
          <div role="status" className="text-center sm:py-6">
            <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-success-soft text-success">
              <CheckCircle2 className="size-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-2xl font-semibold text-foreground">Rezervacija je sačuvana</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Rezervacija za gosta {saved.guest_name} je uspješno upisana.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild>
                <Link to="/rezervacije/$id" params={{ id: saved.id }}>
                  Pogledaj detalje
                </Link>
              </Button>
              <Button variant="outline" onClick={() => mutation.reset()}>
                Unesi još jednu
              </Button>
            </div>
          </div>
        ) : (
          <ReservationForm
            onSubmit={(values) => mutation.mutate(values)}
            submitting={mutation.isPending}
            errorMessage={
              mutation.isError
                ? "Rezervacija nije sačuvana. Provjerite vezu i pokušajte ponovo."
                : null
            }
          />
        )}
      </div>
    </>
  );
}
