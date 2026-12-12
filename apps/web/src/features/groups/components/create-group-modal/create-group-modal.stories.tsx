import type { Meta, StoryObj } from "@storybook/react-vite";
import noop from "lodash.noop";

import CreateGroupModal from "./create-group-modal";

const meta = {
  title: "Components/CreateGroupModal",
  component: CreateGroupModal,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof CreateGroupModal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    isOpen: true,
    onChangeOpen: noop,
    onConfirm: () => Promise.resolve(),
  },
};
