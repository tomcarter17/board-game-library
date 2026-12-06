import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";

import { withRouter } from "@/utils/decorators";

import Sidebar from "./sidebar";

const meta = {
  title: "Components/Sidebar",
  component: Sidebar,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  decorators: [withRouter],
} satisfies Meta<typeof Sidebar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    user: {
      name: "John Doe",
      email: "johndoe@example.com",
      image:
        "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=286",
    },
    onSignOut: fn(),
  },
};

export const WithoutAvatar: Story = {
  args: {
    ...Default.args,
    user: { ...Default.args.user, image: null },
  },
};
