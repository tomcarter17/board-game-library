import type { Meta, StoryObj } from "@storybook/react-vite";
import noop from "lodash.noop";

import RenameGroupModal from "./rename-group-modal";

const meta = {
  title: "Components/RenameGroupModal",
  component: RenameGroupModal,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof RenameGroupModal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    groupName: "Friday night",
    isOpen: true,
    onChangeOpen: noop,
    onConfirm: () => Promise.resolve(),
  },
};
