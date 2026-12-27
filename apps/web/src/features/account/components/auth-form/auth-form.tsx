import {
  AUTH_ERRORS,
  signInSchema,
  type SignInValues,
  signUpSchema,
  type SignUpValues,
} from "@board-game-library/data";
import { Alert, Button, Field, Input, Stack, Text } from "@chakra-ui/react";
import { useForm } from "@tanstack/react-form";
import { type ReactNode, useState } from "react";
import * as z from "zod";

// The form always holds a name value; on sign-in it's unused, so any string passes
const signInFormSchema = signInSchema.extend({ name: z.string() });

type AuthValues = SignUpValues;

// Resolves to an error message to show above the form, or undefined on success
type SubmitHandler<T> = (values: T) => Promise<string | undefined>;

type AuthFormProps = (
  | { mode: "sign-in"; onSubmit: SubmitHandler<SignInValues> }
  | { mode: "sign-up"; onSubmit: SubmitHandler<SignUpValues> }
) & {
  // Shown above the submit button, for what submitting agrees to
  notice?: ReactNode;
};

interface TextFieldConfig {
  name: keyof AuthValues;
  label: string;
  type: "text" | "email" | "password";
  autoComplete: string;
}

function firstError(errors: ({ message: string } | undefined)[]) {
  return errors[0]?.message;
}

export default function AuthForm(props: AuthFormProps) {
  const isSignUp = props.mode === "sign-up";
  const [submitError, setSubmitError] = useState<string>();

  const fields: TextFieldConfig[] = [
    ...(isSignUp
      ? [{ name: "name", label: "Name", type: "text", autoComplete: "name" } as const]
      : []),
    { name: "email", label: "Email", type: "email", autoComplete: "email" },
    {
      name: "password",
      label: "Password",
      type: "password",
      autoComplete: isSignUp ? "new-password" : "current-password",
    },
  ];

  const form = useForm({
    defaultValues: { name: "", email: "", password: "" } satisfies AuthValues,
    validators: { onSubmit: isSignUp ? signUpSchema : signInFormSchema },
    onSubmit: async ({ value }) => {
      setSubmitError(undefined);
      try {
        const error =
          props.mode === "sign-up"
            ? await props.onSubmit(value)
            : await props.onSubmit({ email: value.email, password: value.password });
        setSubmitError(error);
      } catch {
        setSubmitError(AUTH_ERRORS.UNEXPECTED);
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
        {fields.map(({ name, label, type, autoComplete }) => (
          <form.Field key={name} name={name}>
            {(field) => {
              const error = firstError(field.state.meta.errors);

              return (
                <Field.Root invalid={!!error} required>
                  <Field.Label>{label}</Field.Label>
                  <Input
                    name={field.name}
                    type={type}
                    autoComplete={autoComplete}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                  />
                  <Field.ErrorText>{error}</Field.ErrorText>
                </Field.Root>
              );
            }}
          </form.Field>
        ))}
        {props.notice && (
          <Text color="fg.muted" fontSize="sm">
            {props.notice}
          </Text>
        )}
        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(isSubmitting) => (
            <Button colorPalette="brand" type="submit" loading={isSubmitting} width="full">
              {isSignUp ? "Create account" : "Sign in"}
            </Button>
          )}
        </form.Subscribe>
      </Stack>
    </form>
  );
}
