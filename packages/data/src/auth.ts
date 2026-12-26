import * as z from "zod";

// The rules and messages of the sign-in and sign-up forms, the same in both apps

const emailSchema = z.email("Enter a valid email address");

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password"),
});

export const signUpSchema = z.object({
  name: z.string().trim().min(1, "Enter your name"),
  email: emailSchema,
  // Better Auth's default minimum
  password: z.string().min(8, "Use at least 8 characters"),
});

export type SignInValues = z.infer<typeof signInSchema>;
export type SignUpValues = z.infer<typeof signUpSchema>;

// Shown when signing in or up fails without a message from the API
export const AUTH_ERRORS = {
  SIGN_IN: "Couldn't sign you in. Please try again.",
  SIGN_UP: "Couldn't create your account. Please try again.",
  UNEXPECTED: "Something went wrong. Please try again.",
} as const;
