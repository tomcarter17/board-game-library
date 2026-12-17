import { setApiClient } from "@board-game-library/data";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";

// Loaded here so a missing or invalid API URL fails at startup, not on the first request
import "@/config";
import { apiClient } from "@/api/client";
import { useColorScheme } from "@/hooks/use-color-scheme";

// The shared data layer calls the API with this app's client, which adds the session
setApiClient(() => apiClient);

// Sign-in doesn't exist yet, so everyone sees the tabs. Replace with the real session once the
// sign-in issue lands
const isSignedIn = true;

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={isSignedIn}>
          <Stack.Screen name="(tabs)" />
        </Stack.Protected>
        <Stack.Protected guard={!isSignedIn}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
      </Stack>
    </ThemeProvider>
  );
}
