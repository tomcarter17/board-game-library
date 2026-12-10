import type { Meta, StoryObj } from "@storybook/react-vite";

import { withRouter } from "@/utils/decorators";

import JoinGroupCard from "./join-group-card";

const meta = {
  title: "Components/JoinGroupCard",
  component: JoinGroupCard,
  parameters: {
    layout: "fullscreen",
  },
  decorators: [withRouter],
  tags: ["autodocs"],
} satisfies Meta<typeof JoinGroupCard>;

export default meta;
type Story = StoryObj<typeof meta>;

const preview = {
  group: { id: "1", name: "Friday game night" },
  memberCount: 4,
  invitedBy: { id: "alice", username: "alice" },
  isMember: false,
};

export const Default: Story = {
  args: {
    preview,
    onJoin: () => new Promise((resolve) => setTimeout(() => resolve(undefined), 1000)),
  },
};

export const AlreadyMember: Story = {
  args: {
    preview: { ...preview, isMember: true },
    onJoin: () => Promise.resolve(undefined),
  },
};

export const InvalidLink: Story = {
  args: {
    preview: null,
    onJoin: () => Promise.resolve(undefined),
  },
};
