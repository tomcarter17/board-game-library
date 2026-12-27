import { UsernameForm } from "@board-game-library/ui";
import { describe, expect, it, vi } from "vitest";

import { render, screen, userEvent } from "@/utils/test-utils";

async function renderForm({
  checkAvailability = vi.fn(async (_username: string) => true),
  onSubmit = vi.fn(async (_username: string): Promise<string | undefined> => undefined),
} = {}) {
  await render(<UsernameForm checkAvailability={checkAvailability} onSubmit={onSubmit} />);
  return { checkAvailability, onSubmit };
}

const type = (username: string) => userEvent.type(screen.getByLabelText("Username"), username);
const continueButton = () => screen.getByRole("button", { name: "Continue" });

describe("UsernameForm", () => {
  it("starts with the rules and a disabled button", async () => {
    await renderForm();

    expect(screen.getByText(/3 to 20 letters, numbers, _ or -/)).toBeOnTheScreen();
    expect(continueButton()).toBeDisabled();
  });

  it("says when a username is free, and submits it", async () => {
    const { checkAvailability, onSubmit } = await renderForm();

    await type("Sam_Plays");
    expect(await screen.findByText("Username available")).toBeOnTheScreen();
    await userEvent.press(continueButton());

    expect(checkAvailability).toHaveBeenLastCalledWith("Sam_Plays");
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith("Sam_Plays");
  });

  it("says when a username is taken, and blocks submitting", async () => {
    await renderForm({ checkAvailability: vi.fn(async () => false) });

    await type("sam");

    expect(await screen.findByText("That username is taken")).toBeOnTheScreen();
    expect(continueButton()).toBeDisabled();
  });

  it.each([
    ["ab", "Must be at least 3 characters"],
    ["sam plays", "Use only letters A to Z, numbers, _ and -"],
    ["josé", "Use only letters A to Z, numbers, _ and -"],
  ])("rejects %j", async (username, message) => {
    const { checkAvailability } = await renderForm();

    await type(username);

    expect(await screen.findByText(message)).toBeOnTheScreen();
    expect(continueButton()).toBeDisabled();
    expect(checkAvailability).not.toHaveBeenCalledWith(username);
  });

  it("shows a general message when the request fails", async () => {
    await renderForm({ onSubmit: vi.fn(() => Promise.reject(new Error("Network error"))) });

    await type("sam");
    await screen.findByText("Username available");
    await userEvent.press(continueButton());

    expect(await screen.findByText("Something went wrong. Please try again.")).toBeOnTheScreen();
  });
});
