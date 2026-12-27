import {
  Alert,
  Badge,
  Button,
  GameLibrary,
  GameStats,
  ShareGame,
  Text,
  TextField,
} from "@board-game-library/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";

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

export const LoadingButtons: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      <Button loading>
        <Text>Saving</Text>
      </Button>
      <Button loading variant="outline">
        <Text>Signing out</Text>
      </Button>
    </div>
  ),
};

export const TextFields: Story = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-5">
      <TextField label="Name" placeholder="Ada" />
      <TextField label="Username" helpText="Other players see this." />
      <TextField label="Username" defaultValue="ada" success="Username available" />
      <TextField label="Email" defaultValue="ada@" error="Enter a valid email address" />
    </div>
  ),
};

export const Alerts: Story = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-5">
      <Alert>Invalid email or password</Alert>
      <Alert variant="success">Your account has been deleted.</Alert>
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

const icons = { games: null, plays: null, mostPlayed: null, empty: null };

export const Games: Story = {
  render: () => <GameLibrary games={[game("Azul", 3), game("Root", 0)]} icons={icons} />,
};

export const NoGames: Story = {
  render: () => <GameLibrary games={[]} icons={icons} />,
};

export const GameFacts: Story = {
  render: () => (
    <GameStats game={game("Azul", 3)} icons={{ players: null, plays: null, added: null }} />
  ),
};

const createdAt = "2026-12-01T00:00:00.000Z";
const groups = [
  { id: "1", name: "Family", role: "owner" as const, createdAt, updatedAt: createdAt },
  { id: "2", name: "Friday game night", role: "member" as const, createdAt, updatedAt: createdAt },
];
const renderGroupsLink = (text: ReactNode) => <a href="/groups">{text}</a>;

export const Sharing: Story = {
  render: () => (
    <ShareGame
      groups={groups}
      sharedGroupIds={["2"]}
      // Slow enough to see the switch wait for the server
      onShare={() => new Promise((resolve) => setTimeout(resolve, 1000))}
      onUnshare={() => Promise.reject(new Error("Network error"))}
      renderGroupsLink={renderGroupsLink}
    />
  ),
};

export const SharingWithoutGroups: Story = {
  render: () => (
    <ShareGame
      groups={[]}
      sharedGroupIds={[]}
      onShare={() => Promise.resolve()}
      onUnshare={() => Promise.resolve()}
      renderGroupsLink={renderGroupsLink}
    />
  ),
};
