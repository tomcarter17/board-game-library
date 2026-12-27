import type { Meta, StoryObj } from "@storybook/react-vite";

import { withRouter } from "@/utils/decorators";

import PageContainer from "./page-container";

const meta = {
  title: "Components/PageContainer",
  component: PageContainer,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  args: {
    children: <p>Test children</p>,
    title: "Test title",
  },
} satisfies Meta<typeof PageContainer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: { breadcrumbs: [] },
};

export const WithBreadcrumbs: Story = {
  decorators: [withRouter],
  args: {
    breadcrumbs: [
      { title: "Home", url: "/" },
      { title: "Page", url: "/page" },
    ],
  },
};
