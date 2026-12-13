import { GROUP_NAME_MAX_LENGTH } from "@board-game-library/api/group-schemas";
import noop from "lodash.noop";
import { expect, it, vi } from "vitest";

import { render } from "@/utils/test-utils";

import RenameGroupModal from "./rename-group-modal";

const renderModal = (onConfirm = vi.fn().mockResolvedValue(undefined)) =>
  render(
    <RenameGroupModal
      groupName="Friday night"
      isOpen={true}
      onChangeOpen={noop}
      onConfirm={onConfirm}
    />,
  );

it("starts from the group's current name, with save disabled", async () => {
  const { getByRole } = await renderModal();

  await expect.element(getByRole("heading", { name: "Rename group" })).toBeVisible();
  await expect.element(getByRole("textbox", { name: "Name" })).toHaveValue("Friday night");
  await expect.element(getByRole("button", { name: "Save" })).toBeDisabled();
});

it("keeps save disabled when the name only differs by surrounding spaces", async () => {
  const { getByRole } = await renderModal();

  await getByRole("textbox", { name: "Name" }).fill("  Friday night ");

  await expect.element(getByRole("button", { name: "Save" })).toBeDisabled();
});

it("shows an error and disables save when the name is cleared", async () => {
  const { getByRole, getByText } = await renderModal();

  await getByRole("textbox", { name: "Name" }).clear();

  await expect.element(getByText("You must enter a name")).toBeVisible();
  await expect.element(getByRole("button", { name: "Save" })).toBeDisabled();
});

it("limits the name's length", async () => {
  const { getByRole } = await renderModal();

  await expect
    .element(getByRole("textbox", { name: "Name" }))
    .toHaveAttribute("maxlength", String(GROUP_NAME_MAX_LENGTH));
});

it("calls onConfirm with the trimmed new name", async () => {
  const onConfirm = vi.fn().mockResolvedValue(undefined);
  const { getByRole } = await renderModal(onConfirm);

  await getByRole("textbox", { name: "Name" }).fill("  Saturday night  ");
  await getByRole("button", { name: "Save" }).click();

  await expect.poll(() => onConfirm.mock.calls.length).toBe(1);
  expect(onConfirm).toHaveBeenCalledWith({ name: "Saturday night" });
});

it("shows an error and keeps the new name if renaming fails", async () => {
  const onConfirm = vi.fn().mockRejectedValue(new Error("Network error"));
  const { getByRole, getByText } = await renderModal(onConfirm);

  await getByRole("textbox", { name: "Name" }).fill("Saturday night");
  await getByRole("button", { name: "Save" }).click();

  await expect.element(getByText("Something went wrong. Please try again.")).toBeVisible();
  await expect.element(getByRole("textbox", { name: "Name" })).toHaveValue("Saturday night");
});
