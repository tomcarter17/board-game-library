import type { Meta, StoryObj } from "@storybook/react-vite";

import { withRouter } from "@/utils/decorators";

import GroupLibrary from "./group-library";

const meta = {
  title: "Components/GroupLibrary",
  component: GroupLibrary,
  parameters: {
    layout: "padded",
  },
  tags: ["autodocs"],
  decorators: [withRouter],
} satisfies Meta<typeof GroupLibrary>;

export default meta;
type Story = StoryObj<typeof meta>;

const sharedAt = new Date(2026, 11, 1).toISOString();

export const Default: Story = {
  args: {
    currentUsername: "bob",
    games: [
      {
        id: "1",
        name: "Azul",
        minimumPlayers: 2,
        maximumPlayers: 4,
        owner: { id: "a", username: "alice" },
        sharedAt,
      },
      {
        id: "2",
        name: "Catan",
        minimumPlayers: 3,
        maximumPlayers: 4,
        owner: { id: "b", username: "bob" },
        sharedAt,
      },
      {
        id: "3",
        name: "Twilight Imperium: Fourth Edition",
        minimumPlayers: 3,
        maximumPlayers: 6,
        owner: { id: "c", username: "Dave_the_meeple" },
        sharedAt,
      },
    ],
  },
};

export const Empty: Story = {
  args: {
    games: [],
  },
};
