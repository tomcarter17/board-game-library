import type { Meta, StoryObj } from "@storybook/react-vite";
import noop from "lodash.noop";

import TransferOwnershipModal from "./transfer-ownership-modal";

const meta = {
  title: "Components/TransferOwnershipModal",
  component: TransferOwnershipModal,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof TransferOwnershipModal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    groupName: "Friday night",
    newOwnerUsername: "bob",
    isOpen: true,
    onChangeOpen: noop,
    onConfirm: () => Promise.resolve(),
  },
};
