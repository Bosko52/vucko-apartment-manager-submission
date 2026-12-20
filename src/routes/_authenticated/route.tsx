import { useQueryClient } from "@tanstack/react-query";
import { Outlet, createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { PageLoading } from "@/components/PageStates";
import { getCurrentUser, signOut } from "@/lib/auth";

// The session lives in the browser, so this subtree renders on the client only.
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const user = await getCurrentUser();
    if (!user) throw redirect({ to: "/" });
    return { user };
  },
  pendingComponent: () => (
    <div className="min-h-screen">
      <PageLoading />
    </div>
  ),
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const { user } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await signOut();
    await navigate({ to: "/", replace: true });
  }

  return (
    <AppShell email={user.email} onSignOut={() => void handleSignOut()}>
      <Outlet />
    </AppShell>
  );
}
