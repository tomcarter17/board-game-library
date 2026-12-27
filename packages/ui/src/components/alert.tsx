import type { ReactNode } from "react";
import { View } from "react-native";

import { cn } from "../lib/utils";
import { Text } from "./text";

interface AlertProps {
  className?: string;
  children: ReactNode;
  variant?: "error" | "success";
}

/** A message about a whole form or screen. Screen readers announce it when it appears. */
export function Alert({ className, children, variant = "error" }: AlertProps) {
  const isError = variant === "error";

  return (
    <View
      role={isError ? "alert" : "status"}
      aria-live="polite"
      className={cn(
        "rounded-lg px-4 py-3",
        isError ? "bg-destructive-subtle" : "bg-brand-subtle",
        className,
      )}
    >
      <Text
        className={cn("text-sm font-medium", isError ? "text-destructive-fg" : "text-brand-fg")}
      >
        {children}
      </Text>
    </View>
  );
}
