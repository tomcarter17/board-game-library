import noop from "lodash.noop";
import { expect, it, vi } from "vitest";

import { render } from "@/utils/test-utils";

import DeleteAccountModal from "./delete-account-modal";

const renderModal = (onConfirm = vi.fn().mockResolvedValue([])) =>
  render(<DeleteAccountModal isOpen={true} onChangeOpen={noop} onConfirm={onConfirm} />);

it("asks to confirm, and explains what's deleted", async () => {
  const { getByRole, getByText } = await renderModal();

  await expect.element(getByRole("heading", { name: "Delete account" })).toBeVisible();
  await expect.element(getByText(/can't be undone/)).toBeVisible();
  await expect.element(getByText(/removed from every group/)).toBeVisible();
});

it("deletes when confirmed", async () => {
  const onConfirm = vi.fn().mockResolvedValue([]);
  const { getByRole } = await renderModal(onConfirm);

  await getByRole("alertdialog").getByRole("button", { name: "Delete account" }).click();

  expect(onConfirm).toHaveBeenCalledOnce();
});

it("lists the groups to hand over first, and stops offering to delete", async () => {
  const onConfirm = vi.fn().mockResolvedValue([
    { id: "1", name: "Friday night" },
    { id: "2", name: "Work" },
  ]);
  const { getByRole, getByText } = await renderModal(onConfirm);

  await getByRole("alertdialog").getByRole("button", { name: "Delete account" }).click();

  await expect.element(getByText(/make another member the owner of each/)).toBeVisible();
  await expect.element(getByRole("listitem").nth(0)).toHaveTextContent("Friday night");
  await expect.element(getByRole("listitem").nth(1)).toHaveTextContent("Work");
  await expect
    .element(getByRole("alertdialog").getByRole("button", { name: "Delete account" }))
    .not.toBeInTheDocument();
  await expect.element(getByRole("button", { name: "OK" })).toBeVisible();
});

it("shows an error if deleting fails", async () => {
  const onConfirm = vi.fn().mockRejectedValue(new Error("Network error"));
  const { getByRole, getByText } = await renderModal(onConfirm);

  await getByRole("alertdialog").getByRole("button", { name: "Delete account" }).click();

  await expect.element(getByText("Couldn't delete your account. Please try again.")).toBeVisible();
});
