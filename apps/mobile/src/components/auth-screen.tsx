import { AuthCard, Button, Text } from "@board-game-library/ui";
import { type Href, Link } from "expo-router";
import type { ReactNode } from "react";
import { KeyboardAvoidingView, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon } from "./icon";

interface AuthScreenProps {
  title: string;
  description: string;
  footer: ReactNode;
  children: ReactNode;
}

// The sign-in, sign-up and username screens' layout: the shared card, clear of the keyboard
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
        <AuthCard
          title={title}
          description={description}
          icon={
            <Icon
              name={{ ios: "dice.fill", android: "casino" }}
              size={22}
              colorClassName="accent-primary-foreground"
            />
          }
          footer={footer}
        >
          {children}
        </AuthCard>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

interface AuthScreenLinkProps {
  text: string;
  link: string;
  href: Href;
}

// Footer with the way to the other screen: sign-up from sign-in, and back
export function AuthScreenLink({ text, link, href }: AuthScreenLinkProps) {
  return (
    <>
      <Text variant="muted">{text}</Text>
      {/* Replaces this screen, so going back and forth doesn't pile up screens */}
      <Link href={href} replace asChild>
        <Button variant="link" size="lg" className="px-2">
          <Text className="text-brand-fg">{link}</Text>
        </Button>
      </Link>
    </>
  );
}
