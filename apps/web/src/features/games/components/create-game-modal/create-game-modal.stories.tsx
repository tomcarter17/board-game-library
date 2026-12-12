import type { Meta, StoryObj } from "@storybook/react-vite";
import noop from "lodash.noop";

import { withQueryClient } from "@/utils/decorators";

import CreateGameModal from "./create-game-modal";

const meta = {
  title: "Components/CreateGameModal",
  component: CreateGameModal,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  decorators: [withQueryClient],
} satisfies Meta<typeof CreateGameModal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    isOpen: true,
    onChangeOpen: noop,
    onConfirm: () => Promise.resolve(),
  },
};
