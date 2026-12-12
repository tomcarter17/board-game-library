import type { Meta, StoryObj } from "@storybook/react-vite";

import { withRouter } from "@/utils/decorators";

import GroupList from "./group-list";

const meta = {
  title: "Components/GroupList",
  component: GroupList,
  parameters: {
    layout: "padded",
  },
  tags: ["autodocs"],
  decorators: [withRouter],
} satisfies Meta<typeof GroupList>;

export default meta;
type Story = StoryObj<typeof meta>;

const createdAt = new Date(2026, 11, 1).toISOString();

export const Default: Story = {
  args: {
    groups: [
      { id: "1", name: "Family", role: "owner", createdAt, updatedAt: createdAt },
      { id: "2", name: "Friday game night", role: "member", createdAt, updatedAt: createdAt },
      { id: "3", name: "Work lunch club", role: "member", createdAt, updatedAt: createdAt },
    ],
  },
};

export const Empty: Story = {
  args: {
    groups: [],
  },
};
