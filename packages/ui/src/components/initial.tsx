import { View } from "react-native";

import { cn } from "../lib/utils";
import { Text } from "./text";

interface InitialProps {
  name: string;
  // Round for people, square for things
  shape?: "circle" | "square";
  size?: "default" | "lg";
}

/** The first letter of a name, in place of a picture. Always next to the name itself. */
export function Initial({ name, shape = "square", size = "default" }: InitialProps) {
  const isLarge = size === "lg";

  return (
    <View
      aria-hidden
      className={cn(
        "bg-brand-subtle shrink-0 items-center justify-center",
        shape === "circle" ? "rounded-full" : "rounded-lg",
        isLarge ? "size-12" : "size-9",
      )}
    >
      <Text className={cn("text-brand-fg font-semibold", isLarge ? "text-xl" : "text-sm")}>
        {name.charAt(0).toUpperCase()}
      </Text>
    </View>
  );
}
