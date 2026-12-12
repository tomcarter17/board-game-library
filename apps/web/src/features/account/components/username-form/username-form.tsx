import {
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
  usernameSchema,
} from "@board-game-library/api/profile-schemas";
import { Alert, Button, Field, Input, Stack } from "@chakra-ui/react";
import { useForm } from "@tanstack/react-form";
import { useState } from "react";

// Wait for a pause in typing before asking the API whether a username is free
export const AVAILABILITY_DEBOUNCE_MS = 400;

export const TAKEN_MESSAGE = "That username is taken";

interface UsernameFormProps {
  checkAvailability: (username: string) => Promise<boolean>;
  // Resolves to an error message to show above the form, or undefined on success
  onSubmit: (username: string) => Promise<string | undefined>;
}

function firstError(errors: unknown[]) {
  const [error] = errors;
  if (typeof error === "string") return error;
  if (error && typeof error === "object" && "message" in error) return String(error.message);
  return undefined;
}

export default function UsernameForm({ checkAvailability, onSubmit }: UsernameFormProps) {
  const [submitError, setSubmitError] = useState<string>();

  const form = useForm({
    defaultValues: { username: "" },
    onSubmit: async ({ value }) => {
      setSubmitError(undefined);
      try {
        setSubmitError(await onSubmit(value.username));
      } catch {
        setSubmitError("Something went wrong. Please try again.");
      }
    },
  });

  return (
    <form
      noValidate
      onSubmit={async (e) => {
        e.preventDefault();
        e.stopPropagation();
        await form.handleSubmit();
      }}
    >
      <Stack gap={5}>
        {submitError && (
          <Alert.Root status="error" rounded="lg">
            <Alert.Indicator />
            <Alert.Title>{submitError}</Alert.Title>
          </Alert.Root>
        )}
        <form.Field
          name="username"
          validators={{
            onChange: usernameSchema,
            onChangeAsyncDebounceMs: AVAILABILITY_DEBOUNCE_MS,
            // Only runs once the sync check passes, so the API only sees well-formed usernames
            onChangeAsync: async ({ value }) =>
              (await checkAvailability(value)) ? undefined : TAKEN_MESSAGE,
          }}
        >
          {(field) => {
            const { errors, isTouched, isValidating } = field.state.meta;
            const error = isTouched ? firstError(errors) : undefined;
            const isAvailable =
              isTouched && !isValidating && !error && field.state.value.length > 0;

            return (
              <Field.Root invalid={!!error} required>
                <Field.Label>Username</Field.Label>
                <Input
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="e.g. sam_plays"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  maxLength={USERNAME_MAX_LENGTH}
                />
                {error ? (
                  <Field.ErrorText>{error}</Field.ErrorText>
                ) : (
                  <Field.HelperText color={isAvailable ? "green.fg" : undefined}>
                    {isValidating
                      ? "Checking…"
                      : isAvailable
                        ? "Username available"
                        : `${USERNAME_MIN_LENGTH} to ${USERNAME_MAX_LENGTH} letters, numbers, _ or -. You can't change it later.`}
                  </Field.HelperText>
                )}
              </Field.Root>
            );
          }}
        </form.Field>
        <form.Subscribe
          selector={(state) => [state.canSubmit, state.isPristine, state.isSubmitting] as const}
        >
          {([canSubmit, isPristine, isSubmitting]) => (
            <Button
              colorPalette="brand"
              type="submit"
              disabled={!canSubmit || isPristine}
              loading={isSubmitting}
              width="full"
            >
              Continue
            </Button>
          )}
        </form.Subscribe>
      </Stack>
    </form>
  );
}
