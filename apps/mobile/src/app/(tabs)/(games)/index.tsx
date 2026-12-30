import { getGameListQuery } from "@board-game-library/data";
import { Alert, GameLibrary } from "@board-game-library/ui";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import { RefreshControl, ScrollView } from "react-native";

import { Icon } from "@/components/icon";
import { LoadErrorScreen, LoadingScreen } from "@/components/load-screens";

const icons = {
  games: (
    <Icon
      name={{ ios: "puzzlepiece.extension.fill", android: "extension" }}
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
  mostPlayed: (
    <Icon
      name={{ ios: "trophy.fill", android: "trophy" }}
      size={20}
      colorClassName="accent-orange-fg"
    />
  ),
  empty: (
    <Icon
      name={{ ios: "puzzlepiece.extension.fill", android: "extension" }}
      size={40}
      colorClassName="accent-brand-fg"
    />
  ),
};

export default function GamesScreen() {
  const { data: games, isError, refetch } = useQuery(getGameListQuery());
  // Not isRefetching, which is also true when the app refetches by itself
  const [isRefreshing, setIsRefreshing] = useState(false);

  const onRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  };

  if (!games) {
    return isError ? (
      <LoadErrorScreen message="Your games couldn’t be loaded." onRetry={() => void refetch()} />
    ) : (
      <LoadingScreen label="Loading your games" />
    );
  }

  return (
    <ScrollView
      className="bg-subtle flex-1"
      contentContainerClassName="gap-4 p-4"
      contentInsetAdjustmentBehavior="automatic"
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={() => void onRefresh()} />
      }
    >
      {isError && <Alert>Your games couldn’t be refreshed. Pull down to try again.</Alert>}
      <GameLibrary
        games={games}
        icons={icons}
        onOpenGame={(game) =>
          router.push({ pathname: "/games/[gameId]", params: { gameId: game.id } })
        }
      />
    </ScrollView>
  );
}
