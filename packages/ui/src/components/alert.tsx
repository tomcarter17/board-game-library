import type { ReactNode } from "react";
import { View } from "react-native";

import { cn } from "../lib/utils";
import { Text } from "./text";

interface AlertProps {
  className?: string;
  children: ReactNode;
}

/** An error about a whole form or screen. Screen readers announce it when it appears. */
export function Alert({ className, children }: AlertProps) {
  return (
    <View
      role="alert"
      aria-live="polite"
      className={cn("bg-destructive-subtle rounded-lg px-4 py-3", className)}
    >
      <Text className="text-destructive-fg text-sm font-medium">{children}</Text>
    </View>
  );
}
