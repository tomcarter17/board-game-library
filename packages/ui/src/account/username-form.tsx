import {
  AVAILABILITY_DEBOUNCE_MS,
  USERNAME_MAX_LENGTH,
  USERNAME_MESSAGES,
  usernameSchema,
} from "@board-game-library/data";
import { useForm } from "@tanstack/react-form";
import { useState } from "react";
import { Platform } from "react-native";

import { Alert } from "../components/alert";
import { Button } from "../components/button";
import { Form } from "../components/form";
import { Text } from "../components/text";
import { TextField } from "../components/text-field";

interface UsernameFormProps {
  checkAvailability: (username: string) => Promise<boolean>;
  // Resolves to an error message to show above the form, or undefined on success
  onSubmit: (username: string) => Promise<string | undefined>;
}

/** Where a new user chooses their username, for both apps. Says whether it's free as they type. */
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

  const submit = () => void form.handleSubmit();

  return (
    <Form onSubmit={submit}>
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
              // Keeps the field focused in a browser, where there's no on-screen keyboard to close
              blurOnSubmit={Platform.OS !== "web"}
              onSubmitEditing={submit}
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
            onPress={submit}
          >
            <Text>Continue</Text>
          </Button>
        )}
      </form.Subscribe>
    </Form>
  );
}
