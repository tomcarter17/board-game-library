import type { Meta, StoryObj } from "@storybook/react-vite";

import { withRouter } from "@/utils/decorators";

import Breadcrumb from "./breadcrumbs";

const meta = {
  title: "Components/Breadcrumb",
  component: Breadcrumb,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  decorators: [withRouter],
} satisfies Meta<typeof Breadcrumb>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Single: Story = {
  args: { items: [{ title: "Home", url: "/" }] },
};

export const Multiple: Story = {
  args: { items: [{ title: "Home", url: "/" }, { title: "Subpage" }] },
};
