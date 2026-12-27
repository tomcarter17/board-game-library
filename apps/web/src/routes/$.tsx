import { createFileRoute, notFound } from "@tanstack/react-router";

import { getSession } from "@/auth/session";
import AppLayout from "@/features/account/components/app-layout";
import NotFoundPage from "@/features/errors/components/not-found-page";

// Every URL no other route matches. Public, so a signed-out visitor gets a 404 rather than being
// asked to sign in to a page that doesn't exist
export const Route = createFileRoute("/$")({
  beforeLoad: async () => ({
    // Only decides whether to show the sidebar, so a failed check isn't worth an error page
    user: await getSession().catch(() => null),
  }),
  loader: () => {
    throw notFound();
  },
  notFoundComponent: UnknownPage,
});

function UnknownPage() {
  const { user } = Route.useRouteContext();

  return user ? (
    <AppLayout user={user}>
      <NotFoundPage />
    </AppLayout>
  ) : (
    <NotFoundPage />
  );
}
