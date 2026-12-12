import noop from "lodash.noop";
import { expect, it, vi } from "vitest";

import { render } from "../../utils/test-utils";
import TransferOwnershipModal from "./transfer-ownership-modal";

const props = {
  groupName: "Friday night",
  newOwnerUsername: "bob",
  isOpen: true,
  onChangeOpen: noop,
  onConfirm: () => Promise.resolve(),
};

it("names the new owner and the group, and explains what happens", async () => {
  const { getByRole, getByText } = await render(<TransferOwnershipModal {...props} />);

  await expect.element(getByRole("heading", { name: "Transfer ownership" })).toBeVisible();
  await expect
    .element(getByText("Make bob the owner of Friday night?", { exact: false }))
    .toBeVisible();
  await expect.element(getByText(/your unused invite links will stop working/)).toBeVisible();
});

it("transfers ownership when confirmed", async () => {
  const onConfirm = vi.fn().mockResolvedValue(undefined);
  const { getByRole } = await render(<TransferOwnershipModal {...props} onConfirm={onConfirm} />);

  await getByRole("button", { name: "Transfer ownership" }).click();

  expect(onConfirm).toHaveBeenCalledOnce();
});

it("shows an error if the transfer fails", async () => {
  const onConfirm = vi.fn().mockRejectedValue(new Error("Network error"));
  const { getByRole, getByText } = await render(
    <TransferOwnershipModal {...props} onConfirm={onConfirm} />,
  );

  await getByRole("button", { name: "Transfer ownership" }).click();

  await expect.element(getByText("Couldn't transfer ownership. Please try again.")).toBeVisible();
});

it("closes without transferring when cancelled", async () => {
  const onConfirm = vi.fn();
  const onChangeOpen = vi.fn();
  const { getByRole } = await render(
    <TransferOwnershipModal {...props} onChangeOpen={onChangeOpen} onConfirm={onConfirm} />,
  );

  await getByRole("button", { name: "Cancel" }).click();

  expect(onChangeOpen).toHaveBeenCalledWith(expect.objectContaining({ open: false }));
  expect(onConfirm).not.toHaveBeenCalled();
});
