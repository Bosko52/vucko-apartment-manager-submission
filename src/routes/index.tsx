import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { AuthForm } from "@/components/AuthForm";
import { hasSession, signIn, signUp } from "@/lib/auth";
import { Logo } from "@/components/Logo";

const TITLE = "Vučko – Apartment Manager | Prijava";
const DESCRIPTION =
  "Prijavite se i vodite rezervacije planinskog apartmana na Zlatiboru na jednom mjestu.";

export const Route = createFileRoute("/")({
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
  component: Index,
});

function Index() {
  const navigate = useNavigate();

  // Someone already signed in goes straight to the app.
  useEffect(() => {
    let active = true;
    void hasSession().then((signedIn) => {
      if (active && signedIn) void navigate({ to: "/dashboard", replace: true });
    });
    return () => {
      active = false;
    };
  }, [navigate]);

  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="relative flex flex-col justify-between overflow-hidden bg-sidebar px-6 py-8 text-sidebar-foreground sm:px-10 lg:px-14 lg:py-12">
        <Logo onDark />
        <div className="relative z-10 mt-10 max-w-md pb-24 lg:mt-0 lg:pb-40">
          <h1 className="text-4xl leading-tight font-semibold text-sidebar-accent-foreground sm:text-5xl">
            Sve rezervacije apartmana na jednom mjestu.
          </h1>
          <p className="mt-5 text-base text-sidebar-foreground/80">
            Pregled dolazaka, statusa i prihoda za vaš planinski apartman na Zlatiboru.
          </p>
        </div>
        <svg
          viewBox="0 0 600 200"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 w-full text-sidebar-accent lg:h-44"
        >
          <path d="M0 200 120 70l70 80 90-130 110 150 70-60 140 90z" fill="currentColor" />
          <path
            d="M0 200 90 130l80 50 110-90 100 80 90-50 130 80z"
            fill="currentColor"
            opacity=".55"
          />
        </svg>
      </aside>

      <main className="flex items-center justify-center px-6 py-12 sm:px-10">
        <AuthForm
          onSubmit={async (mode, values) => {
            const result = mode === "login" ? await signIn(values) : await signUp(values);
            if (result === null) await navigate({ to: "/dashboard" });
            return result;
          }}
        />
      </main>
    </div>
  );
}
