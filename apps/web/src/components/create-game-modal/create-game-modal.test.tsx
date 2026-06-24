import noop from "lodash.noop";
import { expect, it, vi } from "vitest";
import { render } from "vitest-browser-react";

import CreateGameModal from "./create-game-modal";

const mockOnConfirm = vi.fn();

it("renders title and empty name input", async () => {
  const { getByRole } = await render(
    <CreateGameModal isOpen={true} onChangeOpen={noop} onConfirm={mockOnConfirm} />,
  );

  await expect.element(getByRole("heading", { name: "Create game" })).toBeVisible();
  await expect.element(getByRole("textbox", { name: "Name" })).toHaveValue("");
  await expect.element(getByRole("button", { name: "Submit" })).toBeDisabled();
});

it("disables submit button when name is empty", async () => {
  const { getByRole } = await render(
    <CreateGameModal isOpen={true} onChangeOpen={noop} onConfirm={mockOnConfirm} />,
  );

  await getByRole("textbox", { name: "Name" }).fill("test");
  await expect.element(getByRole("button", { name: "Submit" })).toBeEnabled();

  await getByRole("textbox", { name: "Name" }).clear();
  await expect.element(getByRole("button", { name: "Submit" })).toBeDisabled();
});

it("calls onConfirm when submit button is clicked", async () => {
  const { getByRole } = await render(
    <CreateGameModal isOpen={true} onChangeOpen={noop} onConfirm={mockOnConfirm} />,
  );

  await getByRole("textbox", { name: "Name" }).fill("test");
  await getByRole("button", { name: "Submit" }).click();
  expect(mockOnConfirm).toHaveBeenCalledWith("test");
});
