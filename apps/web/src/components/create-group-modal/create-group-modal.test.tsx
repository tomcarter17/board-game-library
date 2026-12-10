import { GROUP_NAME_MAX_LENGTH } from "@board-game-library/api/group-schemas";
import noop from "lodash.noop";
import { expect, it, vi } from "vitest";

import { render } from "../../utils/test-utils";
import CreateGroupModal from "./create-group-modal";

const renderModal = (onConfirm = vi.fn().mockResolvedValue(undefined)) =>
  render(<CreateGroupModal isOpen={true} onChangeOpen={noop} onConfirm={onConfirm} />);

it("renders the title and an empty name, with create disabled", async () => {
  const { getByRole } = await renderModal();

  await expect.element(getByRole("heading", { name: "Create group" })).toBeVisible();
  await expect.element(getByRole("textbox", { name: "Name" })).toHaveValue("");
  await expect.element(getByRole("button", { name: "Create", exact: true })).toBeDisabled();
});

it("shows an error and disables create when the name is cleared", async () => {
  const { getByRole, getByText } = await renderModal();

  await getByRole("textbox", { name: "Name" }).fill("Friday night");
  await expect.element(getByRole("button", { name: "Create", exact: true })).toBeEnabled();

  await getByRole("textbox", { name: "Name" }).clear();
  await expect.element(getByRole("button", { name: "Create", exact: true })).toBeDisabled();
  await expect.element(getByText("You must enter a name")).toBeVisible();
});

it("treats a name of only spaces as empty", async () => {
  const { getByRole, getByText } = await renderModal();

  await getByRole("textbox", { name: "Name" }).fill("   ");

  await expect.element(getByText("You must enter a name")).toBeVisible();
  await expect.element(getByRole("button", { name: "Create", exact: true })).toBeDisabled();
});

it("limits the name's length", async () => {
  const { getByRole } = await renderModal();

  await expect
    .element(getByRole("textbox", { name: "Name" }))
    .toHaveAttribute("maxlength", String(GROUP_NAME_MAX_LENGTH));
});

it("calls onConfirm with the trimmed name", async () => {
  const onConfirm = vi.fn().mockResolvedValue(undefined);
  const { getByRole } = await renderModal(onConfirm);

  await getByRole("textbox", { name: "Name" }).fill("  Friday night  ");
  await getByRole("button", { name: "Create", exact: true }).click();

  await expect.poll(() => onConfirm.mock.calls.length).toBe(1);
  expect(onConfirm).toHaveBeenCalledWith({ name: "Friday night" });
});

it("shows an error and keeps the name if creating fails", async () => {
  const onConfirm = vi.fn().mockRejectedValue(new Error("Network error"));
  const { getByRole, getByText } = await renderModal(onConfirm);

  await getByRole("textbox", { name: "Name" }).fill("Friday night");
  await getByRole("button", { name: "Create", exact: true }).click();

  await expect.element(getByText("Something went wrong. Please try again.")).toBeVisible();
  await expect.element(getByRole("textbox", { name: "Name" })).toHaveValue("Friday night");
});
