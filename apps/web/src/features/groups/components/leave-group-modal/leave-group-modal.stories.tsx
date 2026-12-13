import type { Meta, StoryObj } from "@storybook/react-vite";
import noop from "lodash.noop";

import LeaveGroupModal from "./leave-group-modal";

const meta = {
  title: "Components/LeaveGroupModal",
  component: LeaveGroupModal,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof LeaveGroupModal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Member: Story = {
  args: {
    groupName: "Friday night",
    isOwner: false,
    isLastMember: false,
    isOpen: true,
    onChangeOpen: noop,
    onConfirm: () => Promise.resolve(),
  },
};

export const LastMember: Story = {
  args: { ...Member.args, isOwner: true, isLastMember: true },
};

export const OwnerWithMembers: Story = {
  args: { ...Member.args, isOwner: true },
};
