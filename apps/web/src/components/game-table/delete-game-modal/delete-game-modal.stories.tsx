import type { Meta, StoryObj } from "@storybook/react-vite";
import noop from "lodash.noop";

import { withQueryClient } from "@/utils/decorators";

import DeleteGameModal from "./delete-game-modal";

const meta = {
  title: "Components/DeleteGameModal",
  component: DeleteGameModal,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  decorators: [withQueryClient],
} satisfies Meta<typeof DeleteGameModal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    isOpen: true,
    onChangeOpen: noop,
    onConfirm: () => Promise.resolve(),
    gameName: "Test game",
  },
};
