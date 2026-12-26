import {
  getProfileQuery,
  isUsernameAvailable,
  USERNAME_MESSAGES,
  UsernameTakenError,
  useCreateProfile,
} from "@board-game-library/data";
import { Button, Text } from "@board-game-library/ui";
import { useQuery } from "@tanstack/react-query";
import { ActivityIndicator, View } from "react-native";

import { useSignOut } from "@/auth/use-sign-out";
import { AuthScreen } from "@/components/auth-screen";
import { UsernameForm } from "@/components/username-form";

// Where signed-in users without a username choose one, before they can reach the tabs. The root
// layout shows the tabs once they have
export default function WelcomeScreen() {
  const { data: profile, isError, refetch } = useQuery(getProfileQuery());
  const { mutateAsync: createProfile } = useCreateProfile();
  const { signOut, isSigningOut } = useSignOut();

  const signOutButton = (
    <Button variant="link" size="lg" loading={isSigningOut} onPress={() => void signOut()}>
      <Text className="text-brand-fg">Sign out</Text>
    </Button>
  );

  if (isError) {
    return (
      <View className="bg-subtle flex-1 items-center justify-center gap-4 p-6">
        <Text variant="muted">Your account couldn’t be loaded.</Text>
        <Button variant="outline" onPress={() => void refetch()}>
          <Text>Try again</Text>
        </Button>
        {signOutButton}
      </View>
    );
  }

  // Still finding out, or they have one and the root layout is about to show the tabs
  if (profile !== null) {
    return (
      <View className="bg-subtle flex-1 items-center justify-center">
        <ActivityIndicator accessibilityLabel="Loading your account" />
      </View>
    );
  }

  const onSubmit = async (username: string) => {
    try {
      await createProfile(username);
    } catch (error) {
      if (error instanceof UsernameTakenError) return USERNAME_MESSAGES.TAKEN;
      throw error;
    }
    return undefined;
  };

  return (
    <AuthScreen
      title="Choose a username"
      description="It's how other players will see you in groups. Your email is never shown to them."
      footer={signOutButton}
    >
      <UsernameForm checkAvailability={isUsernameAvailable} onSubmit={onSubmit} />
    </AuthScreen>
  );
}
