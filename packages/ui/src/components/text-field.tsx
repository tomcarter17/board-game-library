import { type ReactNode, useId } from "react";
import { Platform, TextInput, View } from "react-native";

import { cn } from "../lib/utils";
import { Text } from "./text";

type TextFieldProps = Omit<React.ComponentProps<typeof TextInput>, "aria-label"> & {
  label: string;
  // Buttons beside the input, such as one to copy its value
  actions?: ReactNode;
  // What's wrong with the value. Shown instead of the help text
  error?: string;
  helpText?: string;
  // What's right with the value, such as a free username. Shown instead of the help text
  success?: string;
};

/** A text input with its label, and help text or an error below it. */
export function TextField({
  className,
  actions,
  label,
  error,
  success,
  helpText,
  ...props
}: TextFieldProps) {
  const messageId = useId();
  const message = error ?? success ?? helpText;

  // Tells screen readers about the message when the input is focused. Each platform has its own way
  const description = Platform.select({
    web: { "aria-invalid": !!error, "aria-describedby": message ? messageId : undefined },
    default: { accessibilityHint: message },
  });

  return (
    <View className="gap-1.5">
      {/* The input has the label as its name, so screen readers don't need to read it twice */}
      <Text className="text-sm font-medium" aria-hidden>
        {label}
      </Text>
      <View className="flex-row items-center gap-2">
        <TextInput
          className={cn(
            "border-input bg-background text-foreground h-11 min-w-0 flex-1 rounded-md border px-3",
            // No line height, which text-base would set: with one, iOS wraps a long value onto a second
            // line, outside the box
            "text-[16px]",
            Platform.select({
              web: "focus-visible:border-ring focus-visible:ring-ring/50 font-sans outline-none focus-visible:ring-[3px]",
            }),
            error && "border-destructive",
            className,
          )}
          placeholderTextColorClassName="accent-muted-foreground"
          {...description}
          {...props}
          aria-label={label}
        />
        {actions}
      </View>
      {message && (
        <Text
          id={messageId}
          aria-live={error || success ? "polite" : "off"}
          className={cn(
            "text-muted-foreground text-sm",
            success && "text-brand-fg",
            error && "text-destructive-fg",
          )}
        >
          {message}
        </Text>
      )}
    </View>
  );
}
