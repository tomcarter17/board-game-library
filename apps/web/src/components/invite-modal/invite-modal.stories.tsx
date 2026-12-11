import type { Meta, StoryObj } from "@storybook/react-vite";
import noop from "lodash.noop";

import InviteModal from "./invite-modal";

const meta = {
  title: "Components/InviteModal",
  component: InviteModal,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof InviteModal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    groupName: "Friday game night",
    isOpen: true,
    onChangeOpen: noop,
    onCreateLink: () =>
      Promise.resolve("http://localhost:3000/join/q3Zt8bNf0x2LhV7cYwK9pRa1mE5uJ6sD4gT0oQ-iXyA"),
  },
};

export const Failing: Story = {
  args: {
    ...Default.args,
    onCreateLink: () => Promise.reject(new Error("Network error")),
  },
};
