import type { Meta, StoryObj } from "@storybook/react-vite";

import { withRouter } from "@/utils/decorators";

import PrivacyPolicy from "./privacy-policy";

const meta = {
  title: "Pages/PrivacyPolicy",
  component: PrivacyPolicy,
  decorators: [withRouter],
  parameters: {
    layout: "fullscreen",
  },
} satisfies Meta<typeof PrivacyPolicy>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
