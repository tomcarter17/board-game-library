import { setApiClient } from "@board-game-library/data";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";

// Loaded here so a missing or invalid API URL fails at startup, not on the first request
import "@/config";
import { apiClient } from "@/api/client";
import { useNavigationTheme } from "@/hooks/use-navigation-theme";

import "@/styles.css";

// The shared data layer calls the API with this app's client, which adds the session
setApiClient(() => apiClient);

const queryClient = new QueryClient();

// Sign-in doesn't exist yet, so everyone sees the tabs. Replace with the real session once the
// sign-in issue lands
const isSignedIn = true;

export default function RootLayout() {
  const navigationTheme = useNavigationTheme();

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={navigationTheme}>
        <StatusBar style="auto" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Protected guard={isSignedIn}>
            <Stack.Screen name="(tabs)" />
          </Stack.Protected>
          <Stack.Protected guard={!isSignedIn}>
            <Stack.Screen name="(auth)" />
          </Stack.Protected>
        </Stack>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
