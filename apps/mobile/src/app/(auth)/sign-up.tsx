import { AUTH_ERRORS, type SignUpValues } from "@board-game-library/data";
import { AuthForm } from "@board-game-library/ui";

import { authClient } from "@/auth/client";
import { AuthScreen, AuthScreenLink } from "@/components/auth-screen";
import { LegalTextLink } from "@/components/legal-links";

// Signing up also signs the user in (apps/api/src/auth/better-auth.ts), and the root layout then
// asks for a username
async function signUp(values: SignUpValues) {
  const { error } = await authClient.signUp.email(values);
  return error ? (error.message ?? AUTH_ERRORS.SIGN_UP) : undefined;
}

export default function SignUpScreen() {
  return (
    <AuthScreen
      title="Create your account"
      description="Start tracking the games on your shelf."
      footer={<AuthScreenLink text="Already have an account?" link="Sign in" href="/sign-in" />}
    >
      <AuthForm
        mode="sign-up"
        onSubmit={signUp}
        renderLegalLink={(page, text) => <LegalTextLink page={page}>{text}</LegalTextLink>}
      />
    </AuthScreen>
  );
}
