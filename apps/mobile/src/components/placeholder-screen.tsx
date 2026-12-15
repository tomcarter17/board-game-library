import { StyleSheet } from "react-native";

import { Spacing } from "@/constants/theme";

import { ThemedText } from "./themed-text";
import { ThemedView } from "./themed-view";

interface PlaceholderScreenProps {
  message: string;
}

// Stands in for a screen that hasn't been built yet. The stack header shows the screen's title
export function PlaceholderScreen({ message }: PlaceholderScreenProps) {
  return (
    <ThemedView style={styles.container}>
      <ThemedText themeColor="textSecondary" style={styles.message}>
        {message}
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.four,
  },
  message: {
    textAlign: "center",
  },
});
