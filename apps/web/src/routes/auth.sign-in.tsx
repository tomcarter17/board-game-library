import { AUTH_ERRORS, type SignInValues } from "@board-game-library/data";
import { Alert, Link, Stack } from "@chakra-ui/react";
import { createFileRoute, Link as RouterLink, redirect, useRouter } from "@tanstack/react-router";

import { getAuthClient } from "@/auth/client";
import { getSafeRedirect, signInSearchSchema } from "@/auth/redirect";
import { getSession } from "@/auth/session";
import AuthCard from "@/features/account/components/auth-card";
import AuthForm from "@/features/account/components/auth-form";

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
    <AuthCard
      title="Welcome back"
      description="Sign in to your board game library."
      footer={
        <>
          New here?{" "}
          <Link asChild colorPalette="brand" fontWeight="medium">
            {/* Only the redirect: the deleted-account notice is for this page */}
            <RouterLink to="/auth/sign-up" search={{ redirect: search.redirect }}>
              Create an account
            </RouterLink>
          </Link>
        </>
      }
    >
      <Stack gap={5}>
        {search.accountDeleted && (
          <Alert.Root status="success" rounded="lg">
            <Alert.Indicator />
            <Alert.Title>Your account has been deleted.</Alert.Title>
          </Alert.Root>
        )}
        <AuthForm mode="sign-in" onSubmit={onSubmit} />
      </Stack>
    </AuthCard>
  );
}
