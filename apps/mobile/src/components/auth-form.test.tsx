import { AuthForm } from "@board-game-library/ui";
import { describe, expect, it, vi } from "vitest";

import { render, screen, userEvent } from "@/utils/test-utils";

import { LegalTextLink } from "./legal-links";

const submit = (name: string) => userEvent.press(screen.getByRole("button", { name }));

describe("AuthForm", () => {
  it("asks for what's missing on sign-in, and doesn't submit", async () => {
    const onSubmit = vi.fn();
    await render(<AuthForm mode="sign-in" onSubmit={onSubmit} />);

    await submit("Sign in");

    expect(await screen.findByText("Enter a valid email address")).toBeOnTheScreen();
    expect(screen.getByText("Enter your password")).toBeOnTheScreen();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("asks for a name and a long enough password on sign-up", async () => {
    const onSubmit = vi.fn();
    await render(
      <AuthForm
        mode="sign-up"
        onSubmit={onSubmit}
        renderLegalLink={(page, text) => <LegalTextLink page={page}>{text}</LegalTextLink>}
      />,
    );

    await userEvent.type(screen.getByLabelText("Email"), "ada@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "short");
    await submit("Create account");

    expect(await screen.findByText("Enter your name")).toBeOnTheScreen();
    expect(screen.getByText("Use at least 8 characters")).toBeOnTheScreen();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("submits only the email and password on sign-in", async () => {
    const onSubmit = vi.fn(async () => undefined);
    await render(<AuthForm mode="sign-in" onSubmit={onSubmit} />);

    await userEvent.type(screen.getByLabelText("Email"), "ada@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "correct-horse");
    await submit("Sign in");

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
      email: "ada@example.com",
      password: "correct-horse",
    });
  });

  it("disables the button while submitting", async () => {
    await render(<AuthForm mode="sign-in" onSubmit={() => new Promise(() => {})} />);

    await userEvent.type(screen.getByLabelText("Email"), "ada@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "correct-horse");
    await submit("Sign in");

    expect(screen.getByRole("button", { name: "Sign in" })).toBeDisabled();
  });

  it("shows a general message when the request fails", async () => {
    await render(
      <AuthForm mode="sign-in" onSubmit={() => Promise.reject(new Error("Network error"))} />,
    );

    await userEvent.type(screen.getByLabelText("Email"), "ada@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "correct-horse");
    await submit("Sign in");

    expect(await screen.findByText("Something went wrong. Please try again.")).toBeOnTheScreen();
  });
});
