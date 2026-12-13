import noop from "lodash.noop";
import { expect, it, vi } from "vitest";

import { render } from "@/utils/test-utils";

import LeaveGroupModal from "./leave-group-modal";

const props = {
  groupName: "Friday night",
  isOwner: false,
  isLastMember: false,
  isOpen: true,
  onChangeOpen: noop,
  onConfirm: () => Promise.resolve(),
};

it("asks a member to confirm, and explains what happens to their games", async () => {
  const { getByRole, getByText } = await render(<LeaveGroupModal {...props} />);

  await expect.element(getByRole("heading", { name: "Leave group" })).toBeVisible();
  await expect.element(getByText("Leave Friday night?", { exact: false })).toBeVisible();
  await expect.element(getByText(/will no longer be shared with it/)).toBeVisible();
});

it("leaves when confirmed", async () => {
  const onConfirm = vi.fn().mockResolvedValue(undefined);
  const { getByRole } = await render(<LeaveGroupModal {...props} onConfirm={onConfirm} />);

  await getByRole("alertdialog").getByRole("button", { name: "Leave group" }).click();

  expect(onConfirm).toHaveBeenCalledOnce();
});

it("warns the last member that leaving deletes the group", async () => {
  const onConfirm = vi.fn().mockResolvedValue(undefined);
  const { getByRole, getByText } = await render(
    <LeaveGroupModal {...props} isOwner isLastMember onConfirm={onConfirm} />,
  );

  await expect.element(getByText(/leaving will delete the group/)).toBeVisible();
  await getByRole("button", { name: "Leave and delete group" }).click();

  expect(onConfirm).toHaveBeenCalledOnce();
});

it("tells an owner with other members to transfer ownership first, without letting them leave", async () => {
  const onConfirm = vi.fn();
  const { getByRole, getByText } = await render(
    <LeaveGroupModal {...props} isOwner onConfirm={onConfirm} />,
  );

  await expect.element(getByText(/make another member the owner/)).toBeVisible();
  const dialog = getByRole("alertdialog");
  await expect.element(dialog.getByRole("button", { name: "Leave group" })).not.toBeInTheDocument();
  await dialog.getByRole("button", { name: "OK" }).click();

  expect(onConfirm).not.toHaveBeenCalled();
});

it("shows an error if leaving fails", async () => {
  const onConfirm = vi.fn().mockRejectedValue(new Error("Network error"));
  const { getByRole, getByText } = await render(
    <LeaveGroupModal {...props} onConfirm={onConfirm} />,
  );

  await getByRole("alertdialog").getByRole("button", { name: "Leave group" }).click();

  await expect.element(getByText("Couldn't leave the group. Please try again.")).toBeVisible();
});

it("closes without leaving when cancelled", async () => {
  const onConfirm = vi.fn();
  const onChangeOpen = vi.fn();
  const { getByRole } = await render(
    <LeaveGroupModal {...props} onChangeOpen={onChangeOpen} onConfirm={onConfirm} />,
  );

  await getByRole("button", { name: "Cancel" }).click();

  expect(onChangeOpen).toHaveBeenCalledWith(expect.objectContaining({ open: false }));
  expect(onConfirm).not.toHaveBeenCalled();
});
