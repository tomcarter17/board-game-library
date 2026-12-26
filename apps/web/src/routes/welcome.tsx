import {
  getProfileQuery,
  isUsernameAvailable,
  USERNAME_MESSAGES,
  UsernameTakenError,
  useCreateProfile,
} from "@board-game-library/data";
import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";

import { authSearchSchema, getSafeRedirect } from "@/auth/redirect";
import { getSession } from "@/auth/session";
import AuthCard from "@/features/account/components/auth-card";
import UsernameForm from "@/features/account/components/username-form";

// Where signed-in users without a username are sent (by the _authed layout) to choose one.
// Outside _authed, since that layout is what redirects here
export const Route = createFileRoute("/welcome")({
  validateSearch: authSearchSchema,
  beforeLoad: async ({ context, location, search }) => {
    if (!(await getSession())) {
      throw redirect({ to: "/auth/sign-in", search: { redirect: location.href } });
    }

    // Already chosen one: carry on to where they were going
    if (await context.queryClient.query({ ...getProfileQuery(), staleTime: "static" })) {
      throw redirect({ href: getSafeRedirect(search.redirect) });
    }
  },
  head: () => ({ meta: [{ title: "Choose a username · Board Game Library" }] }),
  component: WelcomePage,
});

function WelcomePage() {
  const search = Route.useSearch();
  const router = useRouter();
  const { mutateAsync: createProfile } = useCreateProfile();

  const onSubmit = async (username: string) => {
    try {
      await createProfile(username);
    } catch (error) {
      if (error instanceof UsernameTakenError) return USERNAME_MESSAGES.TAKEN;
      throw error;
    }

    await router.navigate({ href: getSafeRedirect(search.redirect), replace: true });
    return undefined;
  };

  return (
    <AuthCard
      title="Choose a username"
      description="It's how other players will see you in groups."
      footer="Your email is never shown to other players."
    >
      <UsernameForm checkAvailability={isUsernameAvailable} onSubmit={onSubmit} />
    </AuthCard>
  );
}
