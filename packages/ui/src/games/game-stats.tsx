import { formatDate, formatPlayers, type Game } from "@board-game-library/data";
import type { ReactNode } from "react";
import { View } from "react-native";

import { StatCard } from "../components/stat-card";

interface GameStatsProps {
  game: Game;
  // The apps have different icon libraries, so each passes its own
  icons: { players: ReactNode; plays: ReactNode; added: ReactNode };
}

/** The facts at the top of a game's page. */
export function GameStats({ game, icons }: GameStatsProps) {
  return (
    <View className="gap-4 lg:flex-row">
      <StatCard
        className="lg:flex-1"
        icon={icons.players}
        label="Players"
        value={formatPlayers(game)}
      />
      <StatCard
        className="lg:flex-1"
        icon={icons.plays}
        label="Times played"
        tone="blue"
        value={game.playCount}
      />
      <StatCard
        className="lg:flex-1"
        icon={icons.added}
        label="Added to library"
        tone="orange"
        value={formatDate(game.createdAt)}
      />
    </View>
  );
}
