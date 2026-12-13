import noop from "lodash.noop";
import { expect, it, vi } from "vitest";

import { render } from "@/utils/test-utils";

import DeleteGroupModal from "./delete-group-modal";

const props = {
  groupName: "Friday night",
  memberCount: 3,
  isOpen: true,
  onChangeOpen: noop,
  onConfirm: () => Promise.resolve(),
};

it("warns that the group is deleted for everyone, and that games stay in libraries", async () => {
  const { getByRole, getByText } = await render(<DeleteGroupModal {...props} />);

  await expect.element(getByRole("heading", { name: "Delete group" })).toBeVisible();
  await expect
    .element(getByText("Delete Friday night for everyone?", { exact: false }))
    .toBeVisible();
  await expect.element(getByText(/The 2 other members will lose access/)).toBeVisible();
  await expect.element(getByText(/games will stay in their own libraries/)).toBeVisible();
});

it("doesn't mention other members when the owner is the only one", async () => {
  const { getByText } = await render(<DeleteGroupModal {...props} memberCount={1} />);

  await expect.element(getByText(/Its library and invite links will be deleted/)).toBeVisible();
  await expect.element(getByText(/other member/)).not.toBeInTheDocument();
});

it("deletes when confirmed", async () => {
  const onConfirm = vi.fn().mockResolvedValue(undefined);
  const { getByRole } = await render(<DeleteGroupModal {...props} onConfirm={onConfirm} />);

  await getByRole("alertdialog").getByRole("button", { name: "Delete group" }).click();

  expect(onConfirm).toHaveBeenCalledOnce();
});

it("shows an error if deleting fails", async () => {
  const onConfirm = vi.fn().mockRejectedValue(new Error("Network error"));
  const { getByRole, getByText } = await render(
    <DeleteGroupModal {...props} onConfirm={onConfirm} />,
  );

  await getByRole("alertdialog").getByRole("button", { name: "Delete group" }).click();

  await expect.element(getByText("Couldn't delete the group. Please try again.")).toBeVisible();
});
