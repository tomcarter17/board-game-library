import { AuthForm, Text, UsernameForm } from "@board-game-library/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";

import { withRouter } from "@/utils/decorators";

import AuthPage from "./auth-page";

// The forms and the card are shared with the mobile app (packages/ui)
const meta = {
  title: "Pages/AuthPage",
  component: AuthPage,
  decorators: [withRouter],
  parameters: {
    layout: "fullscreen",
  },
  args: {
    title: "Welcome back",
    description: "Sign in to your board game library.",
    footer: <Text variant="muted">New here?</Text>,
    children: null,
  },
} satisfies Meta<typeof AuthPage>;

export default meta;
type Story = StoryObj<typeof meta>;

// Simulates the auth request so the submit button shows its loading state
const succeed = fn(() => new Promise<undefined>((resolve) => setTimeout(resolve, 1000)));

export const SignIn: Story = {
  args: { children: <AuthForm mode="sign-in" onSubmit={succeed} /> },
};

export const SignUp: Story = {
  args: {
    title: "Create your account",
    description: "Start tracking the games on your shelf.",
    children: (
      <AuthForm
        mode="sign-up"
        onSubmit={succeed}
        renderLegalLink={(page, text) => <a href={`/${page}`}>{text}</a>}
      />
    ),
  },
};

// Submit the form to see the error message
export const SubmitError: Story = {
  args: {
    children: (
      <AuthForm mode="sign-in" onSubmit={fn(() => Promise.resolve("Invalid email or password"))} />
    ),
  },
};

// Every username is free except "taken", after a short simulated API call
const checkAvailability = fn(
  (username: string) =>
    new Promise<boolean>((resolve) => setTimeout(() => resolve(username !== "taken"), 500)),
);

export const Username: Story = {
  args: {
    title: "Choose a username",
    description: "It's how other players will see you in groups.",
    footer: <Text variant="muted">Your email is never shown to other players.</Text>,
    children: (
      <UsernameForm
        checkAvailability={checkAvailability}
        onSubmit={fn(() => Promise.resolve(undefined))}
      />
    ),
  },
};
