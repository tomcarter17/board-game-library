import { Alert, Button, Field, Input, Stack } from "@chakra-ui/react";
import { useForm } from "@tanstack/react-form";
import { useState } from "react";
import * as z from "zod";

const nameSchema = z.string().trim().min(1, "Enter your name");
const emailSchema = z.email("Enter a valid email address");

const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password"),
});

const signUpSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  // Better Auth's default minimum
  password: z.string().min(8, "Use at least 8 characters"),
});

// The form always holds a name value; on sign-in it's unused, so any string passes
const signInFormSchema = signInSchema.extend({ name: z.string() });

export type SignInValues = z.infer<typeof signInSchema>;
export type SignUpValues = z.infer<typeof signUpSchema>;
type AuthValues = SignUpValues;

// Resolves to an error message to show above the form, or undefined on success
type SubmitHandler<T> = (values: T) => Promise<string | undefined>;

type AuthFormProps =
  | { mode: "sign-in"; onSubmit: SubmitHandler<SignInValues> }
  | { mode: "sign-up"; onSubmit: SubmitHandler<SignUpValues> };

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
