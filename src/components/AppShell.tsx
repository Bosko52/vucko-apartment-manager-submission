import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { CalendarDays, CalendarPlus, LayoutDashboard, LogOut } from "lucide-react";
import { Logo } from "@/components/Logo";

type AppShellProps = {
  email: string;
  onSignOut: () => void;
  children: ReactNode;
};

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/rezervacije", label: "Rezervacije", icon: CalendarDays, exact: true },
  { to: "/rezervacije/nova", label: "Nova rezervacija", icon: CalendarPlus, exact: true },
] as const;

export function AppShell({ email, onSignOut, children }: AppShellProps) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen flex-col bg-sidebar px-4 py-6 text-sidebar-foreground lg:flex">
        <div className="px-2">
          <Logo onDark />
        </div>
        <nav aria-label="Glavna navigacija" className="mt-10 flex flex-1 flex-col gap-1">
          {NAV.map(({ to, label, icon: Icon, exact }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact }}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              activeProps={{
                className: "bg-sidebar-accent text-sidebar-accent-foreground",
                "aria-current": "page",
              }}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-sidebar-border pt-4">
          <p className="px-3 text-xs text-sidebar-foreground/60">Prijavljeni ste kao</p>
          <p className="truncate px-3 text-sm font-medium" title={email} data-testid="user-email">
            {email}
          </p>
          <button
            type="button"
            onClick={onSignOut}
            className="mt-3 flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            <LogOut className="size-4 shrink-0" aria-hidden="true" />
            Odjava
          </button>
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-col">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-20 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 bg-sidebar px-4 py-3 text-sidebar-foreground lg:hidden">
          <Logo onDark />
          <p
            className="min-w-0 truncate text-right text-xs text-sidebar-foreground/80"
            title={email}
          >
            {email}
          </p>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-28 sm:px-8 lg:px-10 lg:py-10">
          {children}
        </main>

        {/* Mobile bottom navigation */}
        <nav
          aria-label="Glavna navigacija"
          className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t bg-card lg:hidden"
        >
          {NAV.map(({ to, label, icon: Icon, exact }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact }}
              className="flex min-w-0 flex-col items-center gap-1 px-1 py-2.5 text-[0.68rem] font-medium text-muted-foreground"
              activeProps={{ className: "text-primary", "aria-current": "page" }}
            >
              <Icon className="size-5 shrink-0" aria-hidden="true" />
              <span className="max-w-full truncate">{label}</span>
            </Link>
          ))}
          <button
            type="button"
            onClick={onSignOut}
            className="flex min-w-0 cursor-pointer flex-col items-center gap-1 px-1 py-2.5 text-[0.68rem] font-medium text-muted-foreground"
          >
            <LogOut className="size-5 shrink-0" aria-hidden="true" />
            <span className="max-w-full truncate">Odjava</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
