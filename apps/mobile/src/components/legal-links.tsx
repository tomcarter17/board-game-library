import { Button, Text } from "@board-game-library/ui";
import * as WebBrowser from "expo-web-browser";
import type { PropsWithChildren } from "react";
import { View } from "react-native";

import { config } from "@/config";

type LegalPage = "privacy" | "terms";

// The web app's pages, in a browser inside the app, so there's one copy of the wording
const openLegalPage = (page: LegalPage) =>
  void WebBrowser.openBrowserAsync(new URL(`/${page}`, config.apiUrl).href);

function LegalTextLink({ page, children }: PropsWithChildren<{ page: LegalPage }>) {
  return (
    <Text
      role="link"
      className="text-brand-fg text-sm underline"
      onPress={() => openLegalPage(page)}
    >
      {children}
    </Text>
  );
}

// What creating an account agrees to, with the same wording as the web app's sign-up page
export function SignUpNotice() {
  return (
    <Text variant="muted">
      By creating an account, you confirm you’re 18 or over and agree to our{" "}
      <LegalTextLink page="terms">terms</LegalTextLink>. Our{" "}
      <LegalTextLink page="privacy">privacy policy</LegalTextLink> explains how we use your data.
    </Text>
  );
}

export function LegalLinks() {
  return (
    <View className="flex-row justify-center">
      <Button variant="link" size="lg" role="link" onPress={() => openLegalPage("privacy")}>
        <Text className="text-muted-foreground">Privacy</Text>
      </Button>
      <Button variant="link" size="lg" role="link" onPress={() => openLegalPage("terms")}>
        <Text className="text-muted-foreground">Terms</Text>
      </Button>
    </View>
  );
}
