import { AUTH_ERRORS, type SignInValues } from "@board-game-library/data";
import { AuthForm } from "@board-game-library/ui";

import { authClient } from "@/auth/client";
import { AuthScreen, AuthScreenLink } from "@/components/auth-screen";

// The new session makes the root layout show the tabs, so there's nowhere to navigate to
async function signIn(values: SignInValues) {
  const { error } = await authClient.signIn.email(values);
  return error ? (error.message ?? AUTH_ERRORS.SIGN_IN) : undefined;
}

export default function SignInScreen() {
  return (
    <AuthScreen
      title="Welcome back"
      description="Sign in to your board game library."
      footer={<AuthScreenLink text="New here?" link="Create an account" href="/sign-up" />}
    >
      <AuthForm mode="sign-in" onSubmit={signIn} />
    </AuthScreen>
  );
}
