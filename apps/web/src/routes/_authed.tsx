import { getProfileQuery } from "@board-game-library/data";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import type { PropsWithChildren } from "react";

import { getSession } from "@/auth/session";
import AppLayout from "@/features/account/components/app-layout";
import NotFoundPage from "@/features/errors/components/not-found-page";

// Layout for every page that needs a signed-in user. Its beforeLoad runs before any child loader,
// so signed-out visitors are redirected before the API is called
export const Route = createFileRoute("/_authed")({
  beforeLoad: async ({ context, location }) => {
    const user = await getSession();
    if (!user) {
      throw redirect({ to: "/auth/sign-in", search: { redirect: location.href } });
    }

    // Every signed-in user must choose a username before using the app. Cached after the first
    // check, so later navigations don't call the API again
    const profile = await context.queryClient.query({ ...getProfileQuery(), staleTime: "static" });
    if (!profile) {
      throw redirect({ to: "/welcome", search: { redirect: location.href } });
    }

    return { user, profile };
  },
  component: () => (
    <AuthedLayout>
      <Outlet />
    </AuthedLayout>
  ),
  // For pages that call orNotFound. It takes this layout's place, so it brings its own
  notFoundComponent: () => (
    <AuthedLayout>
      <NotFoundPage />
    </AuthedLayout>
  ),
});

function AuthedLayout({ children }: PropsWithChildren) {
  const { user } = Route.useRouteContext();

  return <AppLayout user={user}>{children}</AppLayout>;
}
