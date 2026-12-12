import type { Meta, StoryObj } from "@storybook/react-vite";

import { withRouter } from "@/utils/decorators";

import ShareGameGroups from "./share-game-groups";

const meta = {
  title: "Components/ShareGameGroups",
  component: ShareGameGroups,
  parameters: {
    layout: "padded",
  },
  tags: ["autodocs"],
  decorators: [withRouter],
  args: {
    // Slow enough to see the switch wait for the server
    onShare: () => new Promise((resolve) => setTimeout(resolve, 1000)),
    onUnshare: () => new Promise((resolve) => setTimeout(resolve, 1000)),
  },
} satisfies Meta<typeof ShareGameGroups>;

export default meta;
type Story = StoryObj<typeof meta>;

const createdAt = new Date(2026, 11, 1).toISOString();

export const Default: Story = {
  args: {
    groups: [
      { id: "1", name: "Family", role: "owner", createdAt, updatedAt: createdAt },
      { id: "2", name: "Friday game night", role: "member", createdAt, updatedAt: createdAt },
    ],
    sharedGroupIds: ["2"],
  },
};

export const Failing: Story = {
  args: {
    ...Default.args,
    onShare: () => Promise.reject(new Error("Network error")),
    onUnshare: () => Promise.reject(new Error("Network error")),
  },
};

export const NoGroups: Story = {
  args: {
    groups: [],
    sharedGroupIds: [],
  },
};
