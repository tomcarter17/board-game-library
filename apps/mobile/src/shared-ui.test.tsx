import { Button, GameLibrary, GameStats, ShareGame, Text } from "@board-game-library/ui";
import { describe, expect, it, vi } from "vitest";

import { render, screen, userEvent } from "@/utils/test-utils";

const icons = { games: null, plays: null, mostPlayed: null, empty: null };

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

// The shared components (packages/ui) on iOS and Android. The web app tests them in a browser
describe("shared components", () => {
  it("lists each game with its players and plays", async () => {
    await render(<GameLibrary games={[game("Azul", 1), game("Root", 3)]} icons={icons} />);

    expect(screen.getByText("Azul")).toBeOnTheScreen();
    expect(screen.getAllByText("2–4 players")).toHaveLength(2);
    expect(screen.getByText("1 play")).toBeOnTheScreen();
    expect(screen.getByText("2 games")).toBeOnTheScreen();
  });

  it("shows the empty state and its action when there are no games", async () => {
    await render(<GameLibrary games={[]} icons={icons} emptyAction={<Text>Add a game</Text>} />);

    expect(screen.getByText("No games yet")).toBeOnTheScreen();
    expect(screen.getByText("Add a game")).toBeOnTheScreen();
  });

  it("shows a game's players, plays and when it was added", async () => {
    await render(
      <GameStats game={game("Azul", 3)} icons={{ players: null, plays: null, added: null }} />,
    );

    expect(screen.getByText("2–4 players")).toBeOnTheScreen();
    expect(screen.getByText("3")).toBeOnTheScreen();
    expect(screen.getByText("1 Dec 2026")).toBeOnTheScreen();
  });

  it("shares a game with a group, and shows an error if unsharing fails", async () => {
    const onShare = vi.fn(async () => {});
    const createdAt = "2026-12-01T00:00:00.000Z";
    await render(
      <ShareGame
        groups={[
          { id: "family", name: "Family", role: "owner", createdAt, updatedAt: createdAt },
          { id: "friday", name: "Friday night", role: "member", createdAt, updatedAt: createdAt },
        ]}
        sharedGroupIds={["friday"]}
        onShare={onShare}
        onUnshare={() => Promise.reject(new Error("Network error"))}
        renderGroupsLink={(text) => text}
      />,
    );

    expect(screen.getByRole("switch", { name: "Family" })).not.toBeChecked();
    await userEvent.press(screen.getByRole("switch", { name: "Family" }));
    expect(onShare).toHaveBeenCalledExactlyOnceWith("family");

    await userEvent.press(screen.getByRole("switch", { name: "Friday night" }));
    expect(await screen.findByText(/Couldn't stop sharing the game/)).toBeOnTheScreen();
    expect(screen.getByRole("switch", { name: "Friday night" })).toBeChecked();
  });

  it("presses a button by its label", async () => {
    const onPress = vi.fn();
    await render(
      <Button onPress={onPress}>
        <Text>Try again</Text>
      </Button>,
    );

    await userEvent.press(screen.getByRole("button", { name: "Try again" }));
    expect(onPress).toHaveBeenCalledOnce();
  });
});
