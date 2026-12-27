import type { Meta, StoryObj } from "@storybook/react-vite";

import { withRouter } from "@/utils/decorators";

import ErrorPage from "./error-page";

// How it looks when there is no layout around it. Inside the app it keeps the sidebar
const meta = {
  title: "Pages/ErrorPage",
  component: ErrorPage,
  decorators: [withRouter],
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof ErrorPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { error: new Error("Never shown"), reset: () => {} },
};
