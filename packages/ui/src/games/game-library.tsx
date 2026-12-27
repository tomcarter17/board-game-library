import { formatPlayers, type Game, getLibraryStats, pluralize } from "@board-game-library/data";
import type { ReactNode } from "react";
import { Platform, View } from "react-native";

import { Badge } from "../components/badge";
import { Card } from "../components/card";
import { StatCard } from "../components/stat-card";
import { Text } from "../components/text";
import { cn } from "../lib/utils";

interface GameLibraryProps {
  // Shown when there are no games, e.g. a button to add one
  emptyAction?: ReactNode;
  games: Game[];
  // The apps have different icon libraries, so each passes its own
  icons: { games: ReactNode; plays: ReactNode; mostPlayed: ReactNode; empty: ReactNode };
  // Wraps a game's name in the app's own router link
  renderGameLink?: (game: Game, name: ReactNode) => ReactNode;
  // Shown at the end of each game's row, e.g. a delete button
  renderRowActions?: (game: Game) => ReactNode;
}

/** The game list screen's content, for both apps: the library's stats and every game in it. */
export function GameLibrary({
  emptyAction,
  games,
  icons,
  renderGameLink = (_game, name) => name,
  renderRowActions,
}: GameLibraryProps) {
  const { totalPlays, mostPlayed } = getLibraryStats(games);

  return (
    <View className="gap-6 md:gap-8">
      <View className="gap-4 lg:flex-row">
        <StatCard
          className="lg:flex-1"
          icon={icons.games}
          label="Games in library"
          value={games.length}
        />
        <StatCard
          className="lg:flex-1"
          icon={icons.plays}
          label="Total plays"
          tone="blue"
          value={totalPlays}
        />
        <StatCard
          className="lg:flex-1"
          icon={icons.mostPlayed}
          label="Most played"
          tone="orange"
          value={mostPlayed?.name ?? "—"}
          helpText={mostPlayed ? pluralize(mostPlayed.playCount, "play") : "No plays logged yet"}
        />
      </View>

      <Card className="gap-0 overflow-hidden py-0">
        <View className="border-border flex-row items-center justify-between border-b px-5 py-4">
          <Text role="heading" aria-level={2} className="font-semibold">
            Collection
          </Text>
          <Badge variant="secondary">
            <Text>{pluralize(games.length, "game")}</Text>
          </Badge>
        </View>

        {games.length === 0 ? (
          <View className="items-center gap-4 px-6 py-16">
            <View aria-hidden>{icons.empty}</View>
            <View className="items-center gap-1">
              <Text className="font-semibold">No games yet</Text>
              <Text variant="muted" className="text-center">
                Add your first game to start building your library.
              </Text>
            </View>
            {emptyAction}
          </View>
        ) : (
          <View role="list">
            {games.map((game, index) => (
              <GameRow
                key={game.id}
                game={game}
                isFirst={index === 0}
                renderGameLink={renderGameLink}
                actions={renderRowActions?.(game)}
              />
            ))}
          </View>
        )}
      </Card>
    </View>
  );
}

interface GameRowProps {
  actions: ReactNode;
  game: Game;
  isFirst: boolean;
  renderGameLink: NonNullable<GameLibraryProps["renderGameLink"]>;
}

function GameRow({ actions, game, isFirst, renderGameLink }: GameRowProps) {
  const hasPlays = game.playCount > 0;

  return (
    <View
      role="listitem"
      className={cn("flex-row items-center gap-3 px-5 py-3", !isFirst && "border-border border-t")}
    >
      <View className="bg-brand-subtle size-9 items-center justify-center rounded-lg" aria-hidden>
        <Text className="text-brand-fg text-sm font-semibold">
          {game.name.charAt(0).toUpperCase()}
        </Text>
      </View>
      <View className="min-w-0 flex-1">
        {renderGameLink(
          game,
          // Inside a link, it has to be a block for a long name to be cut short
          <Text className={cn("font-medium", Platform.select({ web: "block" }))} numberOfLines={1}>
            {game.name}
          </Text>,
        )}
        <Text variant="muted">{formatPlayers(game)}</Text>
      </View>
      <Badge variant="secondary" className={cn(hasPlays && "bg-brand-subtle")}>
        <Text className={cn(hasPlays && "text-brand-fg")}>{pluralize(game.playCount, "play")}</Text>
      </Badge>
      {actions}
    </View>
  );
}
