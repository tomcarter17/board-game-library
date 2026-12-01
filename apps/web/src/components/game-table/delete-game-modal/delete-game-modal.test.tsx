import noop from "lodash.noop";
import { expect, it, vi } from "vitest";

import { render } from "../../../utils/test-utils";
import DeleteGameModal from "./delete-game-modal";

it("renders correct title and game name", async () => {
  const { getByRole, getByText } = await render(
    <DeleteGameModal isOpen={true} onChangeOpen={noop} onConfirm={vi.fn()} gameName="Test Game" />,
  );

  await expect.element(getByRole("heading", { name: "Delete game" })).toBeVisible();
  await expect.element(getByText(/Delete Test Game\?/)).toBeVisible();
});

it("calls onConfirm when delete button is clicked", async () => {
  const onConfirm = vi.fn();
  const { getByRole } = await render(
    <DeleteGameModal
      isOpen={true}
      onChangeOpen={noop}
      onConfirm={onConfirm}
      gameName="Test Game"
    />,
  );

  await getByRole("button", { name: "Delete", exact: true }).click();
  expect(onConfirm).toHaveBeenCalledOnce();
});

it("closes without confirming when cancel is clicked", async () => {
  const onConfirm = vi.fn();
  const onChangeOpen = vi.fn();
  const { getByRole } = await render(
    <DeleteGameModal
      isOpen={true}
      onChangeOpen={onChangeOpen}
      onConfirm={onConfirm}
      gameName="Test Game"
    />,
  );

  await getByRole("button", { name: "Cancel" }).click();
  expect(onChangeOpen).toHaveBeenCalledWith(expect.objectContaining({ open: false }));
  expect(onConfirm).not.toHaveBeenCalled();
});
