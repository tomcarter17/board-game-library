import type { Meta, StoryObj } from "@storybook/react-vite";

import { withQueryClient, withRouter } from "@/utils/decorators";

import GameTable from "./game-table";

const meta = {
  title: "Components/GameTable",
  component: GameTable,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  decorators: [withQueryClient, withRouter],
} satisfies Meta<typeof GameTable>;

export default meta;
type Story = StoryObj<typeof meta>;

const games = [
  {
    id: "1",
    catalogId: null,
    createdAt: new Date(2025, 1, 1).toISOString(),
    maximumPlayers: 4,
    minimumPlayers: 3,
    name: "Game 1",
    playCount: 2,
    updatedAt: new Date(2025, 1, 1).toISOString(),
  },
  {
    id: "2",
    catalogId: null,
    createdAt: new Date(2025, 1, 1).toISOString(),
    maximumPlayers: 4,
    minimumPlayers: 3,
    name: "Game 2",
    playCount: 2,
    updatedAt: new Date(2025, 1, 1).toISOString(),
  },
  {
    id: "3",
    catalogId: null,
    createdAt: new Date(2025, 1, 1).toISOString(),
    maximumPlayers: 4,
    minimumPlayers: 3,
    name: "Game 3",
    playCount: 2,
    updatedAt: new Date(2025, 1, 1).toISOString(),
  },
];

export const Default: Story = {
  args: {
    games,
  },
};

export const EmptyTable: Story = {
  args: {
    games: [],
  },
};
