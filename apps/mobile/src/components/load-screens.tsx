import { Button, Text } from "@board-game-library/ui";
import { ActivityIndicator, View } from "react-native";

// Fills a screen while its data loads for the first time
export function LoadingScreen({ label }: { label: string }) {
  return (
    <View className="bg-subtle flex-1 items-center justify-center">
      <ActivityIndicator accessibilityLabel={label} />
    </View>
  );
}

interface LoadErrorScreenProps {
  message: string;
  onRetry: () => void;
}

// Fills a screen whose data couldn't be loaded, when there's none from before to show
export function LoadErrorScreen({ message, onRetry }: LoadErrorScreenProps) {
  return (
    <View className="bg-subtle flex-1 items-center justify-center gap-4 p-6">
      <Text variant="muted">{message}</Text>
      <Button variant="outline" onPress={onRetry}>
        <Text>Try again</Text>
      </Button>
    </View>
  );
}
