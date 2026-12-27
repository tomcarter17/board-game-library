import type { Meta, StoryObj } from "@storybook/react-vite";

import { withRouter } from "@/utils/decorators";

import NotFoundPage from "./not-found-page";

// How it looks to signed-out visitors. Signed-in users see it next to the sidebar
const meta = {
  title: "Pages/NotFoundPage",
  component: NotFoundPage,
  decorators: [withRouter],
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof NotFoundPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
