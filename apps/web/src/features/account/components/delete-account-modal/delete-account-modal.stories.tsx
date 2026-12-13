import type { Meta, StoryObj } from "@storybook/react-vite";
import noop from "lodash.noop";

import DeleteAccountModal from "./delete-account-modal";

const meta = {
  title: "Components/DeleteAccountModal",
  component: DeleteAccountModal,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof DeleteAccountModal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    isOpen: true,
    onChangeOpen: noop,
    onConfirm: () => Promise.resolve([]),
  },
};

// Confirm to see the groups that must be handed over first
export const OwnsGroupsWithMembers: Story = {
  args: {
    ...Default.args,
    onConfirm: () =>
      Promise.resolve([
        { id: "1", name: "Friday night" },
        { id: "2", name: "Work" },
      ]),
  },
};
