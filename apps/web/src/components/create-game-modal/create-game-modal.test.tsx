import noop from "lodash.noop";
import { expect, it, vi } from "vitest";

import { render } from "../../utils/test-utils";
import CreateGameModal from "./create-game-modal";

it("renders title, empty name input and default player counts", async () => {
  const { getByRole } = await render(
    <CreateGameModal isOpen={true} onChangeOpen={noop} onConfirm={vi.fn()} />,
  );

  await expect.element(getByRole("heading", { name: "Create game" })).toBeVisible();
  await expect.element(getByRole("textbox", { name: "Name" })).toHaveValue("");
  await expect.element(getByRole("spinbutton", { name: "Minimum players" })).toHaveValue("1");
  await expect.element(getByRole("spinbutton", { name: "Maximum players" })).toHaveValue("4");
  await expect.element(getByRole("button", { name: "Submit" })).toBeDisabled();
});

it("disables submit button when name is empty", async () => {
  const { getByRole, getByText } = await render(
    <CreateGameModal isOpen={true} onChangeOpen={noop} onConfirm={vi.fn()} />,
  );

  await getByRole("textbox", { name: "Name" }).fill("test");
  await expect.element(getByRole("button", { name: "Submit" })).toBeEnabled();

  await getByRole("textbox", { name: "Name" }).clear();
  await expect.element(getByRole("button", { name: "Submit" })).toBeDisabled();
  await expect.element(getByText("You must enter a name")).toBeVisible();
});

it("shows an error when maximum players is below minimum", async () => {
  const { getByRole, getByText } = await render(
    <CreateGameModal isOpen={true} onChangeOpen={noop} onConfirm={vi.fn()} />,
  );

  await getByRole("textbox", { name: "Name" }).fill("test");
  await getByRole("spinbutton", { name: "Minimum players" }).fill("5");

  await expect.element(getByText("Can't be below the minimum")).toBeVisible();
  await expect.element(getByRole("button", { name: "Submit" })).toBeDisabled();
});

it("shows the player range error before a name is entered", async () => {
  const { getByRole, getByText } = await render(
    <CreateGameModal isOpen={true} onChangeOpen={noop} onConfirm={vi.fn()} />,
  );

  await getByRole("spinbutton", { name: "Minimum players" }).fill("5");

  await expect.element(getByText("Can't be below the minimum")).toBeVisible();
});

it("calls onConfirm with the form values when submit button is clicked", async () => {
  const onConfirm = vi.fn().mockResolvedValue(undefined);
  const { getByRole } = await render(
    <CreateGameModal isOpen={true} onChangeOpen={noop} onConfirm={onConfirm} />,
  );

  await getByRole("textbox", { name: "Name" }).fill("test");
  await getByRole("button", { name: "Submit" }).click();

  await expect.poll(() => onConfirm.mock.calls.length).toBe(1);
  expect(onConfirm).toHaveBeenCalledWith({ name: "test", minimumPlayers: 1, maximumPlayers: 4 });
});
