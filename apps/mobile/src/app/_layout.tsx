import { setApiClient } from "@board-game-library/data";
import { QueryClientProvider } from "@tanstack/react-query";
import { SplashScreen, Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";

// Loaded here so a missing or invalid API URL fails at startup, not on the first request
import "@/config";
import { apiClient } from "@/api/client";
import { queryClient } from "@/api/query-client";
import { authClient } from "@/auth/client";
import { useNavigationTheme } from "@/hooks/use-navigation-theme";

import "@/styles.css";

// The shared data layer calls the API with this app's client, which adds the session
setApiClient(() => apiClient);

// Keep the splash screen up until we know whether the user is signed in
void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const navigationTheme = useNavigationTheme();
  const { data: session, isPending } = authClient.useSession();
  const userId = session?.user.id;

  // The first check only. isPending is true again each time a signed-out user's session is checked,
  // such as while signing in, and hiding the form then would lose what they typed. A returning user's
  // saved session arrives before the API answers, so they don't wait for it, even offline
  const [isReady, setIsReady] = useState(false);
  if (!isReady && (session || !isPending)) setIsReady(true);

  useEffect(() => {
    if (isReady) SplashScreen.hide();
  }, [isReady]);

  // However the session ended, drop the user's data so the next one never sees it
  useEffect(() => {
    if (!userId) queryClient.clear();
  }, [userId]);

  if (!isReady) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={navigationTheme}>
        <StatusBar style="auto" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Protected guard={!!userId}>
            <Stack.Screen name="(tabs)" />
          </Stack.Protected>
          <Stack.Protected guard={!userId}>
            <Stack.Screen name="(auth)" />
          </Stack.Protected>
        </Stack>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
