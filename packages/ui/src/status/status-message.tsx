import type { ReactNode } from "react";
import { View } from "react-native";

import { Text } from "../components/text";

interface StatusMessageProps {
  title: string;
  description: string;
  icon: ReactNode;
  // Buttons and links that help people carry on
  actions: ReactNode;
}

/** What's shown in place of a page or screen that can't be. Each app centres it in its own layout. */
export function StatusMessage({ title, description, icon, actions }: StatusMessageProps) {
  return (
    <View className="w-full max-w-md items-center gap-6 self-center">
      <View className="bg-muted size-14 items-center justify-center rounded-full" aria-hidden>
        {icon}
      </View>
      <View className="items-center gap-2">
        <Text variant="h3" aria-level={1} className="text-center">
          {title}
        </Text>
        <Text variant="muted" className="text-center">
          {description}
        </Text>
      </View>
      <View className="flex-row flex-wrap justify-center gap-3">{actions}</View>
    </View>
  );
}
