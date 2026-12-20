import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { FormField } from "@/components/FormField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  MAX_GUESTS,
  RESERVATION_STATUSES,
  STATUS_LABELS,
  reservationSchema,
  type ReservationFormValues,
  type ReservationInput,
} from "@/lib/reservations";
import { fieldErrors } from "@/lib/validation";

type ReservationFormProps = {
  onSubmit: (values: ReservationInput) => void;
  submitting?: boolean;
  errorMessage?: string | null;
};

const EMPTY: ReservationFormValues = {
  guest_name: "",
  check_in: "",
  check_out: "",
  guests: "2",
  total_price: "",
  status: "pending",
  notes: "",
};

export function ReservationForm({
  onSubmit,
  submitting = false,
  errorMessage = null,
}: ReservationFormProps) {
  const [values, setValues] = useState<ReservationFormValues>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function set(field: keyof ReservationFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = reservationSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    onSubmit(parsed.data);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <FormField id="guest_name" label="Ime i prezime gosta" error={errors["guest_name"]}>
        <Input
          id="guest_name"
          value={values.guest_name}
          maxLength={100}
          autoComplete="off"
          onChange={(event) => set("guest_name", event.target.value)}
          aria-invalid={Boolean(errors["guest_name"])}
        />
      </FormField>

      <div className="grid gap-6 sm:grid-cols-2">
        <FormField id="check_in" label="Datum dolaska" error={errors["check_in"]}>
          <Input
            id="check_in"
            type="date"
            value={values.check_in}
            onChange={(event) => set("check_in", event.target.value)}
            aria-invalid={Boolean(errors["check_in"])}
          />
        </FormField>
        <FormField id="check_out" label="Datum odlaska" error={errors["check_out"]}>
          <Input
            id="check_out"
            type="date"
            value={values.check_out}
            min={values.check_in || undefined}
            onChange={(event) => set("check_out", event.target.value)}
            aria-invalid={Boolean(errors["check_out"])}
          />
        </FormField>
      </div>

      <div className="grid gap-6 sm:grid-cols-3">
        <FormField id="guests" label="Broj gostiju" error={errors["guests"]}>
          <Input
            id="guests"
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_GUESTS}
            step={1}
            value={values.guests}
            onChange={(event) => set("guests", event.target.value)}
            aria-invalid={Boolean(errors["guests"])}
          />
        </FormField>
        <FormField id="total_price" label="Ukupna cijena (EUR)" error={errors["total_price"]}>
          <Input
            id="total_price"
            type="number"
            inputMode="decimal"
            min={0}
            step="0.01"
            value={values.total_price}
            onChange={(event) => set("total_price", event.target.value)}
            aria-invalid={Boolean(errors["total_price"])}
          />
        </FormField>
        <FormField id="status" label="Status rezervacije" error={errors["status"]}>
          <Select value={values.status} onValueChange={(value) => set("status", value)}>
            <SelectTrigger id="status" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {RESERVATION_STATUSES.map((status) => (
                <SelectItem key={status} value={status}>
                  {STATUS_LABELS[status]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
      </div>

      <FormField id="notes" label="Napomena" optional error={errors["notes"]}>
        <Textarea
          id="notes"
          rows={4}
          maxLength={1000}
          value={values.notes}
          onChange={(event) => set("notes", event.target.value)}
          aria-invalid={Boolean(errors["notes"])}
        />
      </FormField>

      {errorMessage ? (
        <p
          role="alert"
          className="rounded-lg border border-destructive/20 bg-destructive-soft px-3 py-2.5 text-sm text-destructive"
        >
          {errorMessage}
        </p>
      ) : null}

      <Button type="submit" size="lg" disabled={submitting}>
        {submitting ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
        Sačuvaj rezervaciju
      </Button>
    </form>
  );
}
