import type { Game } from "@board-game-library/data";
import type { Meta, StoryObj } from "@storybook/react-vite";

import LibraryStats from "./library-stats";

const meta = {
  title: "Components/LibraryStats",
  component: LibraryStats,
  parameters: {
    layout: "padded",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof LibraryStats>;

export default meta;
type Story = StoryObj<typeof meta>;

const createdAt = new Date(2026, 11, 1).toISOString();
const game = (id: string, name: string, playCount: number): Game => ({
  id,
  catalogId: null,
  name,
  playCount,
  minimumPlayers: 2,
  maximumPlayers: 4,
  createdAt,
  updatedAt: createdAt,
});

export const Default: Story = {
  args: {
    games: [game("1", "Azul", 4), game("2", "Catan", 12), game("3", "Root", 7)],
  },
};

export const NoPlays: Story = {
  args: {
    games: [game("1", "Azul", 0), game("2", "Catan", 0)],
  },
};

export const Empty: Story = {
  args: {
    games: [],
  },
};
