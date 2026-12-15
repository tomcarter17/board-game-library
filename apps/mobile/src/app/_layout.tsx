import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";

// Loaded here so a missing or invalid API URL fails at startup, not on the first request
import "@/config";
import { useColorScheme } from "@/hooks/use-color-scheme";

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
