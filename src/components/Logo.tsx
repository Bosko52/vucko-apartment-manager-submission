import { cn } from "@/lib/utils";

type LogoProps = {
  /** Use on the dark green sidebar and panels. */
  onDark?: boolean;
  showName?: boolean;
  className?: string;
};

export function Logo({ onDark = false, showName = true, className }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-xl",
          onDark
            ? "bg-sidebar-primary text-sidebar-primary-foreground"
            : "bg-primary text-primary-foreground",
        )}
      >
        <svg viewBox="0 0 48 32" className="w-7" aria-hidden="true">
          <path d="M0 32 17 4l8 13 5-8 18 23z" fill="currentColor" />
        </svg>
      </span>
      {showName ? (
        <span className="flex min-w-0 flex-col leading-tight">
          <span className="font-display text-xl font-semibold tracking-tight">Vučko</span>
          <span
            className={cn(
              "text-[0.7rem] font-medium uppercase tracking-[0.18em]",
              onDark ? "text-sidebar-foreground/70" : "text-muted-foreground",
            )}
          >
            Apartment Manager
          </span>
        </span>
      ) : null}
    </span>
  );
}
