import {
  AUTH_ERRORS,
  signInSchema,
  type SignInValues,
  signUpSchema,
  type SignUpValues,
} from "@board-game-library/data";
import { useForm } from "@tanstack/react-form";
import { type ComponentProps, type ComponentRef, type ReactNode, useRef, useState } from "react";
import { Platform, type TextInput } from "react-native";
import * as z from "zod";

import { Alert } from "../components/alert";
import { Button } from "../components/button";
import { Form } from "../components/form";
import { Text } from "../components/text";
import { TextField } from "../components/text-field";

export type LegalPage = "privacy" | "terms";

// Wraps the text in the app's own link to the page
type RenderLegalLink = (page: LegalPage, text: string) => ReactNode;

// The form always holds a name value; on sign-in it's unused, so any string passes
const signInFormSchema = signInSchema.extend({ name: z.string() });

// Resolves to an error message to show above the form, or undefined on success
type SubmitHandler<T> = (values: T) => Promise<string | undefined>;

type AuthFormProps =
  | { mode: "sign-in"; onSubmit: SubmitHandler<SignInValues> }
  | {
      mode: "sign-up";
      onSubmit: SubmitHandler<SignUpValues>;
      renderLegalLink: RenderLegalLink;
    };

interface FieldConfig {
  name: keyof SignUpValues;
  label: string;
  // The keyboard, and what the device's password manager can fill in
  input: ComponentProps<typeof TextInput>;
}

const nameField: FieldConfig = {
  name: "name",
  label: "Name",
  input: { autoComplete: "name", autoCapitalize: "words" },
};

const emailField: FieldConfig = {
  name: "email",
  label: "Email",
  input: {
    autoComplete: "email",
    autoCapitalize: "none",
    autoCorrect: false,
    inputMode: "email",
  },
};

const passwordField = (autoComplete: "current-password" | "new-password"): FieldConfig => ({
  name: "password",
  label: "Password",
  input: { autoComplete, autoCapitalize: "none", autoCorrect: false, secureTextEntry: true },
});

const signInFields = [emailField, passwordField("current-password")];
const signUpFields = [nameField, emailField, passwordField("new-password")];

/** The sign-in and sign-up forms, for both apps. */
export function AuthForm(props: AuthFormProps) {
  const isSignUp = props.mode === "sign-up";
  const fields = isSignUp ? signUpFields : signInFields;
  const inputs = useRef<Partial<Record<keyof SignUpValues, ComponentRef<typeof TextInput> | null>>>(
    {},
  );
  const [submitError, setSubmitError] = useState<string>();

  const form = useForm({
    defaultValues: { name: "", email: "", password: "" } satisfies SignUpValues,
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

  const submit = () => void form.handleSubmit();

  return (
    <Form onSubmit={submit}>
      {submitError && <Alert>{submitError}</Alert>}
      {fields.map(({ name, label, input }, index) => {
        const next = fields[index + 1];

        return (
          <form.Field key={name} name={name}>
            {(field) => (
              <TextField
                ref={(element) => {
                  inputs.current[name] = element;
                }}
                label={label}
                value={field.state.value}
                error={field.state.meta.errors[0]?.message}
                onBlur={field.handleBlur}
                onChangeText={field.handleChange}
                {...Platform.select<ComponentProps<typeof TextInput>>({
                  // Enter submits from any field, as in any web form
                  web: { enterKeyHint: "go", blurOnSubmit: false, onSubmitEditing: submit },
                  // The keyboard's return key goes to the next field, or submits from the last
                  default: {
                    enterKeyHint: next ? "next" : "go",
                    submitBehavior: next ? "submit" : "blurAndSubmit",
                    onSubmitEditing: () => (next ? inputs.current[next.name]?.focus() : submit()),
                  },
                })}
                {...input}
              />
            )}
          </form.Field>
        );
      })}
      {props.mode === "sign-up" && <SignUpNotice renderLegalLink={props.renderLegalLink} />}
      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(isSubmitting) => (
          <Button size="lg" loading={isSubmitting} onPress={submit}>
            <Text>{isSignUp ? "Create account" : "Sign in"}</Text>
          </Button>
        )}
      </form.Subscribe>
    </Form>
  );
}

// What creating an account agrees to
function SignUpNotice({ renderLegalLink }: { renderLegalLink: RenderLegalLink }) {
  return (
    <Text variant="muted">
      By creating an account, you confirm you’re 18 or over and agree to our{" "}
      {renderLegalLink("terms", "terms")}. Our {renderLegalLink("privacy", "privacy policy")}{" "}
      explains how we use your data.
    </Text>
  );
}
