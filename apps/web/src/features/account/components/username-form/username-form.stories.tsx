import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";

import UsernameForm from "./username-form";

const meta = {
  title: "Components/UsernameForm",
  component: UsernameForm,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof UsernameForm>;

export default meta;
type Story = StoryObj<typeof meta>;

// Every username is free except "taken", after a short simulated API call
const checkAvailability = fn(
  (username: string) =>
    new Promise<boolean>((resolve) => setTimeout(() => resolve(username !== "taken"), 500)),
);

export const Default: Story = {
  args: {
    checkAvailability,
    onSubmit: fn(() => Promise.resolve(undefined)),
  },
};

// Submit a valid username to see the error message
export const SubmitError: Story = {
  args: {
    checkAvailability,
    onSubmit: fn(() => Promise.resolve("Couldn't save your username. Please try again.")),
  },
};
