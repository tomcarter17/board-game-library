import type { Meta, StoryObj } from "@storybook/react-vite";

import PendingInviteList from "./pending-invite-list";

const meta = {
  title: "Components/PendingInviteList",
  component: PendingInviteList,
  parameters: {
    layout: "padded",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof PendingInviteList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    invites: [
      { id: "1", createdAt: new Date(2026, 11, 9).toISOString() },
      { id: "2", createdAt: new Date(2026, 11, 2).toISOString() },
    ],
    onRevoke: () => new Promise((resolve) => setTimeout(resolve, 1000)),
  },
};

export const Empty: Story = {
  args: {
    invites: [],
    onRevoke: () => Promise.resolve(),
  },
};
