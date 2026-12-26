import { Button, Card, CardContent, CardHeader, CardTitle, Text } from "@board-game-library/ui";
import { useState } from "react";
import { ScrollView } from "react-native";

import { authClient } from "@/auth/client";

export default function SettingsScreen() {
  const { data: session } = authClient.useSession();
  const [isSigningOut, setIsSigningOut] = useState(false);

  // Better Auth's Expo plugin forgets the session on this device before it calls the API, so this
  // works offline too. The root layout then shows sign-in and clears the user's data
  const signOut = async () => {
    setIsSigningOut(true);
    try {
      await authClient.signOut();
    } catch {
      // Already signed out here. The session on the API's side expires by itself
    }
  };

  return (
    <ScrollView
      className="bg-subtle flex-1"
      contentContainerClassName="p-4"
      contentInsetAdjustmentBehavior="automatic"
    >
      <Card>
        <CardHeader>
          <CardTitle>{session?.user.name}</CardTitle>
          <Text variant="muted">{session?.user.email}</Text>
        </CardHeader>
        <CardContent>
          <Button variant="outline" size="lg" loading={isSigningOut} onPress={() => void signOut()}>
            <Text>Sign out</Text>
          </Button>
        </CardContent>
      </Card>
    </ScrollView>
  );
}
