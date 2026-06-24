import noop from "lodash.noop";
import { expect, it, vi } from "vitest";
import { render } from "vitest-browser-react";

import DeleteGameModal from "./delete-game-modal";

const mockOnConfirm = vi.fn();

it("renders correct title and game name", async () => {
  const { getByRole, getByText } = await render(
    <DeleteGameModal
      isOpen={true}
      onChangeOpen={noop}
      onConfirm={mockOnConfirm}
      gameName="Test Game"
    />,
  );

  await expect.element(getByRole("heading", { name: "Delete game" })).toBeVisible();
  await expect.element(getByText("Delete Test Game")).toBeVisible();
});

it("calls onConfirm when submit button is clicked", async () => {
  const { getByRole } = await render(
    <DeleteGameModal
      isOpen={true}
      onChangeOpen={noop}
      onConfirm={mockOnConfirm}
      gameName="Test Game"
    />,
  );

  await getByRole("button", { name: "Delete" }).click();
  expect(mockOnConfirm).toHaveBeenCalledWith("1");
});
