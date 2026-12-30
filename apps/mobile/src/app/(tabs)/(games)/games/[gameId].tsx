import { getGameDetailQuery } from "@board-game-library/data";
import { GameStats } from "@board-game-library/ui";
import { useQuery } from "@tanstack/react-query";
import { Stack, useLocalSearchParams } from "expo-router";
import { ScrollView } from "react-native";

import { Icon } from "@/components/icon";
import { LoadErrorScreen, LoadingScreen } from "@/components/load-screens";

const icons = {
  players: (
    <Icon
      name={{ ios: "person.2.fill", android: "group" }}
      size={20}
      colorClassName="accent-brand-fg"
    />
  ),
  plays: (
    <Icon
      name={{ ios: "arrow.counterclockwise", android: "replay" }}
      size={20}
      colorClassName="accent-blue-fg"
    />
  ),
  added: (
    <Icon
      name={{ ios: "calendar", android: "calendar_month" }}
      size={20}
      colorClassName="accent-orange-fg"
    />
  ),
};

export default function GameScreen() {
  const { gameId } = useLocalSearchParams<{ gameId: string }>();
  const { data: game, isError, refetch } = useQuery(getGameDetailQuery(gameId));

  if (!game) {
    return isError ? (
      <LoadErrorScreen message="This game couldn’t be loaded." onRetry={() => void refetch()} />
    ) : (
      <LoadingScreen label="Loading the game" />
    );
  }

  return (
    <ScrollView
      className="bg-subtle flex-1"
      contentContainerClassName="p-4"
      contentInsetAdjustmentBehavior="automatic"
    >
      <Stack.Screen options={{ title: game.name }} />
      <GameStats game={game} icons={icons} />
    </ScrollView>
  );
}
