import { UsernameForm } from "@board-game-library/ui";
import { describe, expect, it, vi } from "vitest";

import { render } from "@/utils/test-utils";

import "@/styles.css";

const renderForm = ({
  checkAvailability = vi.fn().mockResolvedValue(true),
  onSubmit = vi.fn().mockResolvedValue(undefined),
} = {}) => ({
  checkAvailability,
  onSubmit,
  screen: render(<UsernameForm checkAvailability={checkAvailability} onSubmit={onSubmit} />),
});

describe("UsernameForm", () => {
  it("starts empty, with the rules and a disabled button", async () => {
    const { screen } = renderForm();
    const { getByRole, getByText } = await screen;

    await expect.element(getByRole("textbox", { name: "Username" })).toHaveValue("");
    await expect.element(getByText(/3 to 20 letters, numbers, _ or -/)).toBeVisible();
    await expect.element(getByRole("button", { name: "Continue" })).toBeDisabled();
  });

  it("shows when a username is available", async () => {
    const { screen, checkAvailability } = renderForm();
    const { getByRole, getByText } = await screen;

    await getByRole("textbox", { name: "Username" }).fill("sam_plays");

    await expect.element(getByText("Username available")).toBeVisible();
    await expect.element(getByRole("button", { name: "Continue" })).toBeEnabled();
    expect(checkAvailability).toHaveBeenLastCalledWith("sam_plays");
  });

  it("shows when a username is taken, and blocks submitting", async () => {
    const { screen } = renderForm({ checkAvailability: vi.fn().mockResolvedValue(false) });
    const { getByRole, getByText } = await screen;

    await getByRole("textbox", { name: "Username" }).fill("sam");

    await expect.element(getByText("That username is taken")).toBeVisible();
    await expect.element(getByRole("button", { name: "Continue" })).toBeDisabled();
  });

  it.each([
    ["ab", "Must be at least 3 characters"],
    ["sam plays", "Use only letters A to Z, numbers, _ and -"],
    ["josé", "Use only letters A to Z, numbers, _ and -"],
  ])("rejects %j without asking the API", async (username, message) => {
    const { screen, checkAvailability } = renderForm();
    const { getByRole, getByText } = await screen;

    await getByRole("textbox", { name: "Username" }).fill(username);

    await expect.element(getByText(message)).toBeVisible();
    await expect.element(getByRole("button", { name: "Continue" })).toBeDisabled();
    expect(checkAvailability).not.toHaveBeenCalled();
  });

  it("submits the username", async () => {
    const { screen, onSubmit } = renderForm();
    const { getByRole, getByText } = await screen;

    await getByRole("textbox", { name: "Username" }).fill("Sam_Plays");
    await expect.element(getByText("Username available")).toBeVisible();
    await getByRole("button", { name: "Continue" }).click();

    await expect.poll(() => onSubmit.mock.calls.length).toBe(1);
    expect(onSubmit).toHaveBeenCalledWith("Sam_Plays");
  });

  it("shows the error returned by onSubmit, e.g. when someone else claimed the name first", async () => {
    const { screen } = renderForm({
      onSubmit: vi.fn().mockResolvedValue("That username is taken"),
    });
    const { getByRole, getByText } = await screen;

    await getByRole("textbox", { name: "Username" }).fill("sam");
    await expect.element(getByText("Username available")).toBeVisible();
    await getByRole("button", { name: "Continue" }).click();

    await expect.element(getByText("That username is taken")).toBeVisible();
  });
});
