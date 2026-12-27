import { getProfileQuery } from "@board-game-library/data";
import { Box, Flex } from "@chakra-ui/react";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { getSession } from "@/auth/session";
import { useSignOut } from "@/auth/use-sign-out";
import Sidebar from "@/components/sidebar";
import LegalLinks from "@/features/legal/components/legal-links";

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
  component: AuthedLayout,
});

function AuthedLayout() {
  const { user } = Route.useRouteContext();
  const signOut = useSignOut();

  return (
    <Flex minHeight="100dvh" direction={{ base: "column", md: "row" }}>
      <Sidebar user={user} onSignOut={signOut} />
      <Flex direction="column" flex="1" minWidth={0}>
        <Box as="main" flex="1">
          <Outlet />
        </Box>
        <LegalLinks paddingBottom={6} />
      </Flex>
    </Flex>
  );
}
