import { Button, Text, TextField } from "@board-game-library/ui";
import { expect, it, vi } from "vitest";

import { render } from "@/utils/test-utils";

import "@/styles.css";

// The shared components (packages/ui) in a browser. The mobile app tests them as iOS and Android

it("describes a text field by its error rather than its help text", async () => {
  const { getByRole, getByText } = await render(
    <TextField label="Email" helpText="We never share it." error="Enter a valid email address" />,
  );

  const input = getByRole("textbox", { name: "Email" });
  await expect.element(input).toHaveAccessibleDescription("Enter a valid email address");
  await expect.element(input).toHaveAttribute("aria-invalid", "true");
  await expect.element(getByText("We never share it.")).not.toBeInTheDocument();
});

it("ignores presses while loading, and keeps the button's name", async () => {
  const onPress = vi.fn();
  const { getByRole } = await render(
    <Button loading onPress={onPress}>
      <Text>Save</Text>
    </Button>,
  );

  const button = getByRole("button", { name: "Save", exact: true });
  await expect.element(button).toBeDisabled();
  await button.click({ force: true });
  expect(onPress).not.toHaveBeenCalled();
});
