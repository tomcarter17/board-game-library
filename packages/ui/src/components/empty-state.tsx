import type { ReactNode } from "react";
import { View } from "react-native";

import { Text } from "./text";

interface EmptyStateProps {
  title: string;
  description: string;
  icon: ReactNode;
  // What to do about it, e.g. a button to add the first one
  action?: ReactNode;
}

/** What a card shows when there's nothing to list yet. */
export function EmptyState({ title, description, icon, action }: EmptyStateProps) {
  return (
    <View className="items-center gap-4 px-6 py-16">
      <View aria-hidden>{icon}</View>
      <View className="items-center gap-1">
        <Text className="font-semibold">{title}</Text>
        <Text variant="muted" className="text-center">
          {description}
        </Text>
      </View>
      {action}
    </View>
  );
}
