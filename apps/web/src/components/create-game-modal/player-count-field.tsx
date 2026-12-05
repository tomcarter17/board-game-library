import { MAX_PLAYERS } from "@board-game-library/api/schemas";
import { Field, NumberInput } from "@chakra-ui/react";

interface PlayerCountFieldProps {
  error?: string;
  label: string;
  name: string;
  onBlur: () => void;
  onChange: (value: number) => void;
  value: number;
}

export default function PlayerCountField({
  error,
  label,
  name,
  onBlur,
  onChange,
  value,
}: PlayerCountFieldProps) {
  return (
    <Field.Root invalid={!!error} required>
      <Field.Label>{label}</Field.Label>
      <NumberInput.Root
        width="full"
        min={1}
        max={MAX_PLAYERS}
        // A cleared input gives NaN, which should show as empty rather than "NaN"
        value={Number.isNaN(value) ? "" : String(value)}
        onValueChange={({ valueAsNumber }) => onChange(valueAsNumber)}
      >
        <NumberInput.Control />
        <NumberInput.Input name={name} onBlur={onBlur} />
      </NumberInput.Root>
      <Field.ErrorText>{error}</Field.ErrorText>
    </Field.Root>
  );
}
