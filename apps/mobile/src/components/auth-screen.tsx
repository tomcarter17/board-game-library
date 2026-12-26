import { Button, Card, CardContent, CardHeader, Text } from "@board-game-library/ui";
import { type Href, Link } from "expo-router";
import type { ReactNode } from "react";
import { KeyboardAvoidingView, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon } from "./icon";

interface AuthScreenProps {
  title: string;
  description: string;
  // The way to the other screen: sign-up from sign-in, and back
  footer: { text: string; link: string; href: Href };
  children: ReactNode;
}

// Centred card shared by the sign-in and sign-up screens, like the web app's
export function AuthScreen({ title, description, footer, children }: AuthScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView className="bg-subtle flex-1" behavior="padding">
      <ScrollView
        contentContainerClassName="grow justify-center p-4"
        contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }}
        // The first tap on a button presses it, rather than only closing the keyboard
        keyboardShouldPersistTaps="handled"
      >
        <Card className="w-full max-w-sm self-center pt-8">
          <CardHeader className="items-center gap-3">
            <View className="bg-primary size-10 items-center justify-center rounded-lg" aria-hidden>
              <Icon
                name={{ ios: "dice.fill", android: "casino" }}
                size={22}
                colorClassName="accent-primary-foreground"
              />
            </View>
            <View className="items-center gap-1">
              <Text variant="h4" aria-level={1}>
                {title}
              </Text>
              <Text variant="muted" className="text-center">
                {description}
              </Text>
            </View>
          </CardHeader>
          <CardContent>{children}</CardContent>
          <View className="flex-row flex-wrap items-center justify-center px-6">
            <Text variant="muted">{footer.text}</Text>
            {/* Replaces this screen, so going back and forth doesn't pile up screens */}
            <Link href={footer.href} replace asChild>
              <Button variant="link" size="lg" className="px-2">
                <Text className="text-brand-fg">{footer.link}</Text>
              </Button>
            </Link>
          </View>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
