import {
  AVAILABILITY_DEBOUNCE_MS,
  USERNAME_MAX_LENGTH,
  USERNAME_MESSAGES,
  usernameSchema,
} from "@board-game-library/data";
import { Alert, Button, Text, TextField } from "@board-game-library/ui";
import { useForm } from "@tanstack/react-form";
import { useState } from "react";
import { View } from "react-native";

interface UsernameFormProps {
  checkAvailability: (username: string) => Promise<boolean>;
  // Resolves to an error message to show above the form, or undefined on success
  onSubmit: (username: string) => Promise<string | undefined>;
}

// Like the web app's form (apps/web/src/features/account/components/username-form), with the same
// rules and messages
export function UsernameForm({ checkAvailability, onSubmit }: UsernameFormProps) {
  const [submitError, setSubmitError] = useState<string>();

  const form = useForm({
    defaultValues: { username: "" },
    onSubmit: async ({ value }) => {
      setSubmitError(undefined);
      try {
        setSubmitError(await onSubmit(value.username));
      } catch {
        setSubmitError(USERNAME_MESSAGES.UNEXPECTED);
      }
    },
  });

  return (
    <View className="gap-5">
      {submitError && <Alert>{submitError}</Alert>}
      <form.Field
        name="username"
        validators={{
          onChange: usernameSchema,
          onChangeAsyncDebounceMs: AVAILABILITY_DEBOUNCE_MS,
          // Only runs once the sync check passes, so the API only sees well-formed usernames
          onChangeAsync: async ({ value }) =>
            (await checkAvailability(value)) ? undefined : USERNAME_MESSAGES.TAKEN,
        }}
      >
        {(field) => {
          const { errors, isTouched, isValidating } = field.state.meta;
          const [firstError] = isTouched ? errors : [];
          const error = typeof firstError === "string" ? firstError : firstError?.message;
          const isAvailable = isTouched && !isValidating && !error && field.state.value.length > 0;

          return (
            <TextField
              label="Username"
              value={field.state.value}
              error={error}
              success={isAvailable ? USERNAME_MESSAGES.AVAILABLE : undefined}
              helpText={isValidating ? USERNAME_MESSAGES.CHECKING : USERNAME_MESSAGES.RULES}
              onBlur={field.handleBlur}
              onChangeText={field.handleChange}
              placeholder="e.g. sam_plays"
              maxLength={USERNAME_MAX_LENGTH}
              autoCapitalize="none"
              autoCorrect={false}
              // They sign in with their email, so a password manager has nothing to fill in here
              autoComplete="off"
              enterKeyHint="go"
              onSubmitEditing={() => void form.handleSubmit()}
            />
          );
        }}
      </form.Field>
      <form.Subscribe
        selector={(state) => [state.canSubmit, state.isPristine, state.isSubmitting] as const}
      >
        {([canSubmit, isPristine, isSubmitting]) => (
          <Button
            size="lg"
            disabled={!canSubmit || isPristine}
            loading={isSubmitting}
            onPress={() => void form.handleSubmit()}
          >
            <Text>Continue</Text>
          </Button>
        )}
      </form.Subscribe>
    </View>
  );
}
