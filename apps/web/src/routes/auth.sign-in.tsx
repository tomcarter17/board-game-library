import { AUTH_ERRORS, type SignInValues } from "@board-game-library/data";
import { Alert, AuthForm, Text } from "@board-game-library/ui";
import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";

import { getAuthClient } from "@/auth/client";
import { getSafeRedirect, signInSearchSchema } from "@/auth/redirect";
import { getSession } from "@/auth/session";
import AuthPage, { AuthLink } from "@/features/account/components/auth-page";

export const Route = createFileRoute("/auth/sign-in")({
  validateSearch: signInSearchSchema,
  // Already signed in: skip straight to where they were going
  beforeLoad: async ({ search }) => {
    if (await getSession()) throw redirect({ href: getSafeRedirect(search.redirect) });
  },
  head: () => ({ meta: [{ title: "Sign in · Board Game Library" }] }),
  component: SignInPage,
});

function SignInPage() {
  const search = Route.useSearch();
  const router = useRouter();

  const onSubmit = async (values: SignInValues) => {
    const { error } = await getAuthClient().signIn.email(values);
    if (error) return error.message ?? AUTH_ERRORS.SIGN_IN;

    await router.navigate({ href: getSafeRedirect(search.redirect), replace: true });
    return undefined;
  };

  return (
    <AuthPage
      title="Welcome back"
      description="Sign in to your board game library."
      footer={
        <Text variant="muted">
          New here? {/* Only the redirect: the deleted-account notice is for this page */}
          <AuthLink
            to="/auth/sign-up"
            search={{ redirect: search.redirect }}
            className="font-medium"
          >
            Create an account
          </AuthLink>
        </Text>
      }
    >
      {search.accountDeleted && (
        <Alert variant="success" className="mb-5">
          Your account has been deleted.
        </Alert>
      )}
      <AuthForm mode="sign-in" onSubmit={onSubmit} />
    </AuthPage>
  );
}
