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
    searchCatalog: async () => [
      { catalogId: "13", name: "Catan", yearPublished: 1995 },
      { catalogId: "278", name: "Catan Card Game", yearPublished: 1996 },
    ],
    getCatalogGame: async (catalogId) => ({
      catalogId,
      name: catalogId === "13" ? "Catan" : "Catan Card Game",
      yearPublished: catalogId === "13" ? 1995 : 1996,
      minimumPlayers: 2,
      maximumPlayers: catalogId === "13" ? 4 : 2,
      playingTimeMinutes: 90,
      minimumAge: 10,
    }),
  },
};

export const SearchUnavailable: Story = {
  args: {
    ...Default.args,
    searchCatalog: () => Promise.reject(new Error("The game catalog is unavailable")),
  },
};
