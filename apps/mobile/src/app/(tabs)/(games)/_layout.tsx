import { Stack } from "expo-router";

export default function GamesLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "Games" }} />
      {/* The screen sets its title to the game's name once it has loaded */}
      <Stack.Screen name="games/[gameId]" options={{ title: "" }} />
    </Stack>
  );
}
