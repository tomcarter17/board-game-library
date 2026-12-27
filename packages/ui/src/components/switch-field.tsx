import { Platform, Pressable, View } from "react-native";

import { cn } from "../lib/utils";
import { Text } from "./text";

interface SwitchFieldProps {
  className?: string;
  disabled?: boolean;
  label: string;
  onChangeValue: (value: boolean) => void;
  value: boolean;
}

/** A label with a switch at the end of its row. Pressing anywhere on the row changes it. */
export function SwitchField({
  className,
  disabled,
  label,
  onChangeValue,
  value,
}: SwitchFieldProps) {
  const toggle = () => onChangeValue(!value);

  // react-native-web handles Enter, but the space bar only for buttons. React Native's types don't
  // have onKeyDown
  const webProps = Platform.select<object>({
    web: {
      onKeyDown: (event: { key: string; repeat: boolean; preventDefault: () => void }) => {
        if (event.key !== " ") return;
        // Or the page would scroll
        event.preventDefault();
        if (!disabled && !event.repeat) toggle();
      },
    },
  });

  return (
    <Pressable
      role="switch"
      aria-checked={value}
      aria-label={label}
      disabled={disabled}
      onPress={toggle}
      className={cn(
        "flex-row items-center justify-between gap-4",
        Platform.select({
          web: "focus-visible:ring-ring/50 outline-none focus-visible:ring-[3px] focus-visible:ring-inset",
        }),
        className,
      )}
      {...webProps}
    >
      <Text className="min-w-0 flex-1 text-sm font-medium" numberOfLines={1}>
        {label}
      </Text>
      <View
        className={cn(
          "h-6 w-10 rounded-full p-0.5",
          value ? "bg-primary" : "bg-muted-foreground/50",
          disabled && "opacity-50",
          Platform.select({ web: "transition-colors" }),
        )}
      >
        <View
          className={cn(
            "size-5 rounded-full bg-white",
            value && "translate-x-4",
            Platform.select({ web: "transition-transform" }),
          )}
        />
      </View>
    </Pressable>
  );
}
