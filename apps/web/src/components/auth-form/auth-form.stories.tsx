import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";

import AuthForm from "./auth-form";

const meta = {
  title: "Components/AuthForm",
  component: AuthForm,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof AuthForm>;

export default meta;
type Story = StoryObj<typeof meta>;

// Simulates the auth request so the submit button shows its loading state
const succeed = fn(() => new Promise<undefined>((resolve) => setTimeout(resolve, 1000)));

export const SignIn: Story = {
  args: {
    mode: "sign-in",
    onSubmit: succeed,
  },
};

export const SignUp: Story = {
  args: {
    mode: "sign-up",
    onSubmit: succeed,
  },
};

// Submit the form to see the error message
export const SubmitError: Story = {
  args: {
    mode: "sign-in",
    onSubmit: fn(() => Promise.resolve("Invalid email or password")),
  },
};
