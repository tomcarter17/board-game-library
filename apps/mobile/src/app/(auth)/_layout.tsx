import { Stack } from "expo-router";

// Signed-out users start at sign-in
export const unstable_settings = { anchor: "sign-in" };

// Screens for signed-out users
export default function AuthLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
