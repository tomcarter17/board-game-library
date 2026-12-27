import type { Meta, StoryObj } from "@storybook/react-vite";

import { withRouter } from "@/utils/decorators";

import ButtonLink from "./button-link";

const meta = {
  title: "Components/ButtonLink",
  decorators: [withRouter],
  tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: () => <ButtonLink to="/">Go home</ButtonLink> };

export const Outline: Story = {
  render: () => (
    <ButtonLink to="/" variant="outline">
      Go home
    </ButtonLink>
  ),
};
