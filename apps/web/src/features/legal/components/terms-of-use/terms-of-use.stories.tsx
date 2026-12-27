import type { Meta, StoryObj } from "@storybook/react-vite";

import { withRouter } from "@/utils/decorators";

import TermsOfUse from "./terms-of-use";

const meta = {
  title: "Pages/TermsOfUse",
  component: TermsOfUse,
  decorators: [withRouter],
  parameters: {
    layout: "fullscreen",
  },
} satisfies Meta<typeof TermsOfUse>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
