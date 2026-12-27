import type { ComponentProps } from "react";
import { Platform } from "react-native";

import { Button } from "./button";
import { Text } from "./text";
import { TextField } from "./text-field";

interface NumberFieldProps extends Pick<
  ComponentProps<typeof TextField>,
  "error" | "label" | "onSubmitEditing"
> {
  min: number;
  max: number;
  // NaN when the field is empty
  value: number;
  onBlur: () => void;
  onChange: (value: number) => void;
}

const STEPS: Partial<Record<string, number>> = { ArrowUp: 1, ArrowDown: -1 };

/** A field for a whole number, with buttons to change it by one. */
export function NumberField({
  label,
  min,
  max,
  value,
  onBlur,
  onChange,
  onSubmitEditing,
  error,
}: NumberFieldProps) {
  const isEmpty = Number.isNaN(value);
  const clamp = (number: number) => Math.min(Math.max(number, min), max);
  const step = (by: number) => onChange(isEmpty ? min : clamp(value + by));

  return (
    <TextField
      label={label}
      error={error}
      value={isEmpty ? "" : String(value)}
      inputMode="numeric"
      autoComplete="off"
      selectTextOnFocus
      onChangeText={(text) => {
        const digits = text.replace(/\D/g, "");
        onChange(digits ? Number(digits) : NaN);
      }}
      onBlur={() => {
        if (!isEmpty && clamp(value) !== value) onChange(clamp(value));
        onBlur();
      }}
      onKeyPress={(event) => {
        const by = STEPS[event.nativeEvent.key];
        if (!by) return;
        // Or the cursor would move too
        event.preventDefault();
        step(by);
      }}
      onSubmitEditing={onSubmitEditing}
      blurOnSubmit={Platform.OS !== "web"}
      {...Platform.select({
        web: {
          role: "spinbutton" as const,
          "aria-valuemin": min,
          "aria-valuemax": max,
          "aria-valuenow": isEmpty ? undefined : value,
        },
      })}
      actions={
        <>
          <StepButton
            label={`Decrease ${label.toLowerCase()}`}
            symbol="−"
            disabled={value <= min}
            onPress={() => step(-1)}
          />
          <StepButton
            label={`Increase ${label.toLowerCase()}`}
            symbol="+"
            disabled={value >= max}
            onPress={() => step(1)}
          />
        </>
      }
    />
  );
}

interface StepButtonProps {
  disabled: boolean;
  label: string;
  onPress: () => void;
  symbol: string;
}

function StepButton({ disabled, label, onPress, symbol }: StepButtonProps) {
  return (
    <Button
      variant="outline"
      size="icon"
      className="size-11 sm:size-11"
      aria-label={label}
      disabled={disabled}
      onPress={onPress}
      // The arrow keys do the same from the field
      {...Platform.select({ web: { tabIndex: -1 as const } })}
    >
      <Text aria-hidden className="text-lg">
        {symbol}
      </Text>
    </Button>
  );
}
