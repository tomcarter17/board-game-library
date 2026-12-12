import type { Meta, StoryObj } from "@storybook/react-vite";

import MemberList from "./member-list";

const meta = {
  title: "Components/MemberList",
  component: MemberList,
  parameters: {
    layout: "padded",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof MemberList>;

export default meta;
type Story = StoryObj<typeof meta>;

const joinedAt = new Date(2026, 11, 1).toISOString();

export const Default: Story = {
  args: {
    currentUsername: "bob",
    members: [
      { id: "1", username: "alice", role: "owner", joinedAt },
      { id: "2", username: "bob", role: "member", joinedAt },
      { id: "3", username: "Dave_the_meeple", role: "member", joinedAt },
    ],
  },
};

export const OwnerOnly: Story = {
  args: {
    currentUsername: "alice",
    members: [{ id: "1", username: "alice", role: "owner", joinedAt }],
  },
};

export const AsOwner: Story = {
  args: {
    currentUsername: "alice",
    members: [
      { id: "1", username: "alice", role: "owner", joinedAt },
      { id: "2", username: "bob", role: "member", joinedAt },
      { id: "3", username: "Dave_the_meeple", role: "member", joinedAt },
    ],
    onMakeOwner: () => {},
  },
};
