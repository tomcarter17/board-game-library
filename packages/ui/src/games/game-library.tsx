import { formatPlayers, type Game, getLibraryStats, pluralize } from "@board-game-library/data";
import type { ReactNode } from "react";
import { View } from "react-native";

import { Badge } from "../components/badge";
import { Card } from "../components/card";
import { EmptyState } from "../components/empty-state";
import { StatCard } from "../components/stat-card";
import { Text } from "../components/text";
import { cn } from "../lib/utils";
import { GameRow } from "./game-row";

interface GameLibraryProps {
  // Shown when there are no games, e.g. a button to add one
  emptyAction?: ReactNode;
  games: Game[];
  // The apps have different icon libraries, so each passes its own
  icons: { games: ReactNode; plays: ReactNode; mostPlayed: ReactNode; empty: ReactNode };
  // Opens a game when its row is pressed, for the mobile app. The web app uses renderGameLink
  onOpenGame?: (game: Game) => void;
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
  onOpenGame,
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
          <EmptyState
            title="No games yet"
            description="Add your first game to start building your library."
            icon={icons.empty}
            action={emptyAction}
          />
        ) : (
          <View role="list">
            {games.map((game, index) => (
              <GameRow
                key={game.id}
                game={game}
                isFirst={index === 0}
                link={
                  onOpenGame && {
                    label: [game.name, formatPlayers(game), pluralize(game.playCount, "play")].join(
                      ", ",
                    ),
                    onPress: () => onOpenGame(game),
                  }
                }
                renderLink={(name) => renderGameLink(game, name)}
              >
                <PlayCount plays={game.playCount} />
                {renderRowActions?.(game)}
              </GameRow>
            ))}
          </View>
        )}
      </Card>
    </View>
  );
}

function PlayCount({ plays }: { plays: number }) {
  const hasPlays = plays > 0;

  return (
    <Badge variant="secondary" className={cn(hasPlays && "bg-brand-subtle")}>
      <Text className={cn(hasPlays && "text-brand-fg")}>{pluralize(plays, "play")}</Text>
    </Badge>
  );
}
