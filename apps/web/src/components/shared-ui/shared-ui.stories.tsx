import { Badge, Button, GameLibrary, Text } from "@board-game-library/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";

// The components both apps share (packages/ui), rendered in the browser by react-native-web
const meta = {
  title: "Shared UI/Overview",
  tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const variants = ["default", "secondary", "outline", "destructive", "ghost", "link"] as const;

export const Buttons: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      {variants.map((variant) => (
        <Button key={variant} variant={variant}>
          <Text>{variant}</Text>
        </Button>
      ))}
    </div>
  ),
};

export const Badges: Story = {
  render: () => (
    <div className="flex gap-3">
      {(["default", "secondary", "outline", "destructive"] as const).map((variant) => (
        <Badge key={variant} variant={variant}>
          <Text>{variant}</Text>
        </Badge>
      ))}
    </div>
  ),
};

const game = (name: string, playCount: number) => ({
  id: name,
  catalogId: null,
  name,
  playCount,
  minimumPlayers: 2,
  maximumPlayers: 4,
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
});

const icons = { games: null, plays: null, mostPlayed: null };

export const Games: Story = {
  render: () => <GameLibrary games={[game("Azul", 3), game("Root", 0)]} icons={icons} />,
};

export const NoGames: Story = {
  render: () => <GameLibrary games={[]} icons={icons} />,
};
