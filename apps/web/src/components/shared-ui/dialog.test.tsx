import { Button, ConfirmDialog, Text } from "@board-game-library/ui";
import noop from "lodash.noop";
import { useState } from "react";
import { expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";

import InviteModal from "@/features/groups/components/invite-modal";
import RenameGroupModal from "@/features/groups/components/rename-group-modal";
import { render } from "@/utils/test-utils";

// How the shared library's dialogs behave in a browser. What each dialog says is tested with it

function Rename() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <RenameGroupModal
      groupName="Friday night"
      isOpen={isOpen}
      onChangeOpen={setIsOpen}
      onConfirm={() => Promise.resolve()}
    />
  );
}

function Confirm({ onConfirm = noop }: { onConfirm?: () => Promise<void> | void }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button onPress={() => setIsOpen(true)}>
        <Text>Open</Text>
      </Button>
      <ConfirmDialog
        title="Delete game"
        confirmLabel="Delete"
        errorMessage="Couldn't delete it"
        isOpen={isOpen}
        onChangeOpen={setIsOpen}
        onConfirm={onConfirm}
      >
        <Text>Delete Catan?</Text>
      </ConfirmDialog>
    </>
  );
}

// The page behind the dialog, in the corner
const pressOutside = () =>
  userEvent.click(document.elementFromPoint(5, 5)!, { position: { x: 5, y: 5 } });

it("moves focus into the dialog, and back to the button when Escape closes it", async () => {
  const { getByRole } = await render(<Rename />);
  const openButton = getByRole("button", { name: "Rename" });

  await openButton.click();
  await expect.element(getByRole("textbox", { name: "Name" })).toHaveFocus();
  await userEvent.keyboard("{Escape}");

  await expect.element(getByRole("dialog")).not.toBeInTheDocument();
  await expect.element(openButton).toHaveFocus();
});

it("keeps the Tab key inside the dialog", async () => {
  const { getByRole } = await render(<Confirm />);
  await getByRole("button", { name: "Open" }).click();
  const dialog = getByRole("alertdialog");
  await expect.element(dialog.getByRole("button", { name: "Cancel" })).toHaveFocus();

  for (const key of ["{Tab}", "{Tab}", "{Tab}", "{Tab}", "{Shift>}{Tab}{/Shift}"]) {
    await userEvent.keyboard(key);
    expect(dialog.element().contains(document.activeElement)).toBe(true);
  }
});

it("closes a form when the user presses outside it", async () => {
  const { getByRole } = await render(<Rename />);
  await getByRole("button", { name: "Rename" }).click();
  await expect.element(getByRole("dialog")).toBeVisible();

  await pressOutside();

  await expect.element(getByRole("dialog")).not.toBeInTheDocument();
});

it("keeps a confirmation open when the user presses outside it", async () => {
  const { getByRole } = await render(<Confirm />);
  await getByRole("button", { name: "Open" }).click();
  await expect.element(getByRole("alertdialog")).toBeVisible();

  await pressOutside();

  await expect.element(getByRole("alertdialog")).toBeVisible();
});

it("gives screen readers the dialog's name and what it says", async () => {
  const { getByRole } = await render(<Confirm />);
  await getByRole("button", { name: "Open" }).click();

  const dialog = getByRole("alertdialog", { name: "Delete game" });
  await expect.element(dialog).toHaveAccessibleDescription("Delete Catan?");
});

it("starts afresh when reopened after an error", async () => {
  const onConfirm = vi.fn().mockRejectedValue(new Error("Network error"));
  const { getByRole, getByText } = await render(<Confirm onConfirm={onConfirm} />);
  await getByRole("button", { name: "Open" }).click();
  await getByRole("button", { name: "Delete" }).click();
  await expect.element(getByText("Couldn't delete it")).toBeVisible();

  await getByRole("button", { name: "Cancel" }).click();
  await getByRole("button", { name: "Open" }).click();

  await expect.element(getByRole("alertdialog")).toBeVisible();
  await expect.element(getByText("Couldn't delete it")).not.toBeInTheDocument();
});

it("saves with the Enter key, but only when there's something to save", async () => {
  const onConfirm = vi.fn().mockResolvedValue(undefined);
  const { getByRole } = await render(
    <RenameGroupModal groupName="Friday night" isOpen onChangeOpen={noop} onConfirm={onConfirm} />,
  );
  const name = getByRole("textbox", { name: "Name" });

  await name.click();
  await userEvent.keyboard("{Enter}");
  expect(onConfirm).not.toHaveBeenCalled();

  await name.fill("Saturday night");
  await userEvent.keyboard("{Enter}");
  await expect.poll(() => onConfirm.mock.calls).toEqual([[{ name: "Saturday night" }]]);
});

it("copies an invite link, and says so", async () => {
  const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
  const { getByRole } = await render(
    <InviteModal
      groupName="Friday night"
      isOpen
      onChangeOpen={noop}
      onCreateLink={() => Promise.resolve("http://localhost:3000/join/abc123")}
    />,
  );

  await getByRole("button", { name: "Create link" }).click();
  await getByRole("button", { name: "Copy to clipboard" }).click();

  await expect.element(getByRole("button", { name: "Copied" })).toBeVisible();
  expect(writeText).toHaveBeenCalledExactlyOnceWith("http://localhost:3000/join/abc123");
});
