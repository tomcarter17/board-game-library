import { getGameListQuery } from "@board-game-library/data";
import { Button, GameLibrary, Text } from "@board-game-library/ui";
import { useQuery } from "@tanstack/react-query";
import { SymbolView } from "expo-symbols";
import { ActivityIndicator, ScrollView, View } from "react-native";
import { withUniwind } from "uniwind";

// Lets the theme's colours be set with a class, as text-* does for text
const Icon = withUniwind(SymbolView, {
  tintColor: { fromClassName: "colorClassName", styleProperty: "accentColor" },
});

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
};

export default function GamesScreen() {
  const { data: games, isError, refetch } = useQuery(getGameListQuery());

  if (isError) {
    return (
      <View className="bg-subtle flex-1 items-center justify-center gap-4 p-6">
        <Text variant="muted">Your games couldn’t be loaded.</Text>
        <Button variant="outline" onPress={() => void refetch()}>
          <Text>Try again</Text>
        </Button>
      </View>
    );
  }

  if (!games) {
    return (
      <View className="bg-subtle flex-1 items-center justify-center">
        <ActivityIndicator accessibilityLabel="Loading your games" />
      </View>
    );
  }

  return (
    <ScrollView
      className="bg-subtle flex-1"
      contentContainerClassName="p-4"
      contentInsetAdjustmentBehavior="automatic"
    >
      <GameLibrary games={games} icons={icons} />
    </ScrollView>
  );
}
