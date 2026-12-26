import { AUTH_ERRORS, type SignUpValues } from "@board-game-library/data";
import { Link } from "@chakra-ui/react";
import { createFileRoute, Link as RouterLink, redirect, useRouter } from "@tanstack/react-router";

import { getAuthClient } from "@/auth/client";
import { authSearchSchema, getSafeRedirect } from "@/auth/redirect";
import { getSession } from "@/auth/session";
import AuthCard from "@/features/account/components/auth-card";
import AuthForm from "@/features/account/components/auth-form";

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
    <AuthCard
      title="Create your account"
      description="Start tracking the games on your shelf."
      footer={
        <>
          Already have an account?{" "}
          <Link asChild colorPalette="brand" fontWeight="medium">
            <RouterLink to="/auth/sign-in" search={search}>
              Sign in
            </RouterLink>
          </Link>
        </>
      }
    >
      <AuthForm
        mode="sign-up"
        onSubmit={onSubmit}
        notice={
          <>
            {/* New tabs, so what they've typed isn't lost */}
            By creating an account, you confirm you’re 18 or over and agree to our{" "}
            <Link asChild colorPalette="brand" variant="underline">
              <RouterLink to="/terms" target="_blank">
                terms
              </RouterLink>
            </Link>
            . Our{" "}
            <Link asChild colorPalette="brand" variant="underline">
              <RouterLink to="/privacy" target="_blank">
                privacy policy
              </RouterLink>
            </Link>{" "}
            explains how we use your data.
          </>
        }
      />
    </AuthCard>
  );
}
