import { STATUS_LABELS, type ReservationStatus } from "@/lib/reservations";
import { cn } from "@/lib/utils";

const STYLES: Record<ReservationStatus, string> = {
  confirmed: "bg-success-soft text-success",
  pending: "bg-warning-soft text-warning",
  cancelled: "bg-destructive-soft text-destructive",
};

export function StatusBadge({
  status,
  className,
}: {
  status: ReservationStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
        STYLES[status],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {STATUS_LABELS[status]}
    </span>
  );
}
