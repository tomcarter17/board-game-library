import { Button, ErrorMessage, NotFoundMessage, Text } from "@board-game-library/ui";
import { useQueryErrorResetBoundary } from "@tanstack/react-query";
import { type ErrorBoundaryProps, type Href, router, SplashScreen } from "expo-router";
import { type ComponentProps, type PropsWithChildren, useEffect } from "react";
import { ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { authClient } from "@/auth/client";
import { useHasUsername } from "@/auth/use-has-username";

import { Icon } from "./icon";

function StatusScreen({ children }: PropsWithChildren) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      className="bg-subtle flex-1"
      contentContainerClassName="grow justify-center p-4"
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }}
    >
      {children}
    </ScrollView>
  );
}

function StatusIcon({ name }: Pick<ComponentProps<typeof Icon>, "name">) {
  return <Icon name={name} size={24} colorClassName="accent-muted-foreground" />;
}

// The first screen the user can open. The same checks as the root layout, which ignores links to the
// screens it's hiding
function useHomeHref(): Href {
  const { data: session } = authClient.useSession();
  const { hasUsername } = useHasUsername(session?.user.id);

  if (!session) return "/sign-in";
  return hasUsername ? "/" : "/welcome";
}

function HomeLink({ variant }: Pick<ComponentProps<typeof Button>, "variant">) {
  const homeHref = useHomeHref();

  const goHome = () => {
    // So going back doesn't return here
    if (router.canDismiss()) router.dismissAll();
    router.replace(homeHref);
  };

  return (
    <Button role="link" variant={variant} onPress={goHome}>
      <Text>Go home</Text>
    </Button>
  );
}

// For links into the app that don't lead anywhere
export function NotFoundScreen() {
  return (
    <StatusScreen>
      <NotFoundMessage
        icon={<StatusIcon name={{ ios: "questionmark", android: "explore_off" }} />}
        homeLink={<HomeLink />}
      />
    </StatusScreen>
  );
}

// Takes the place of a screen that crashes or whose data fails to load
export function ErrorScreen({ retry }: ErrorBoundaryProps) {
  const { reset } = useQueryErrorResetBoundary();

  // The app may have failed before it was ready to hide the splash screen, which would cover this
  useEffect(() => SplashScreen.hide(), []);

  return (
    <StatusScreen>
      <ErrorMessage
        icon={<StatusIcon name={{ ios: "exclamationmark", android: "error" }} />}
        homeLink={<HomeLink variant="outline" />}
        onRetry={async () => {
          // Or React Query throws the last error again instead of making the request
          reset();
          await retry();
        }}
      />
    </StatusScreen>
  );
}
