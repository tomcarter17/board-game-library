import { AUTH_ERRORS, type SignUpValues } from "@board-game-library/data";
import { AuthForm, Text } from "@board-game-library/ui";
import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";

import { getAuthClient } from "@/auth/client";
import { authSearchSchema, getSafeRedirect } from "@/auth/redirect";
import { getSession } from "@/auth/session";
import AuthPage, { AuthLink } from "@/features/account/components/auth-page";

export const Route = createFileRoute("/auth/sign-up")({
  validateSearch: authSearchSchema,
  // Already signed in: skip straight to where they were going
  beforeLoad: async ({ search }) => {
    if (await getSession()) throw redirect({ href: getSafeRedirect(search.redirect) });
  },
  head: () => ({ meta: [{ title: "Create account · Board Game Library" }] }),
  component: SignUpPage,
});

function SignUpPage() {
  const search = Route.useSearch();
  const router = useRouter();

  // Email verification is off (apps/api/src/auth/better-auth.ts), so sign-up also signs the user in
  const onSubmit = async (values: SignUpValues) => {
    const { error } = await getAuthClient().signUp.email(values);
    if (error) return error.message ?? AUTH_ERRORS.SIGN_UP;

    await router.navigate({ href: getSafeRedirect(search.redirect), replace: true });
    return undefined;
  };

  return (
    <AuthPage
      title="Create your account"
      description="Start tracking the games on your shelf."
      footer={
        <Text variant="muted">
          Already have an account?{" "}
          <AuthLink to="/auth/sign-in" search={search} className="font-medium">
            Sign in
          </AuthLink>
        </Text>
      }
    >
      <AuthForm
        mode="sign-up"
        onSubmit={onSubmit}
        renderLegalLink={(page, text) => (
          // A new tab, so what they've typed isn't lost
          <AuthLink to={`/${page}`} target="_blank" className="underline">
            {text}
          </AuthLink>
        )}
      />
    </AuthPage>
  );
}
