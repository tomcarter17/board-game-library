import { Button, Card, CardContent, CardHeader, CardTitle, Text } from "@board-game-library/ui";
import { ScrollView } from "react-native";

import { authClient } from "@/auth/client";
import { useSignOut } from "@/auth/use-sign-out";
import { LegalLinks } from "@/components/legal-links";

export default function SettingsScreen() {
  const { data: session } = authClient.useSession();
  const { signOut, isSigningOut } = useSignOut();

  return (
    <ScrollView
      className="bg-subtle flex-1"
      contentContainerClassName="gap-4 p-4"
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
      <LegalLinks />
    </ScrollView>
  );
}
