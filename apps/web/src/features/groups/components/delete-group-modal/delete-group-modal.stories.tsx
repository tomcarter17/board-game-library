import type { Meta, StoryObj } from "@storybook/react-vite";
import noop from "lodash.noop";

import DeleteGroupModal from "./delete-group-modal";

const meta = {
  title: "Components/DeleteGroupModal",
  component: DeleteGroupModal,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof DeleteGroupModal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithOtherMembers: Story = {
  args: {
    groupName: "Friday night",
    memberCount: 4,
    isOpen: true,
    onChangeOpen: noop,
    onConfirm: () => Promise.resolve(),
  },
};

export const OnlyMember: Story = {
  args: { ...WithOtherMembers.args, memberCount: 1 },
};
