import {
  CreateGameDialog,
  CreateGroupDialog,
  DeleteAccountDialog,
  LeaveGroupDialog,
} from "@board-game-library/ui";
import { QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";

import { queryClient } from "@/api/query-client";
import { render, screen, userEvent } from "@/utils/test-utils";

const press = (name: string) => userEvent.press(screen.getByRole("button", { name }));

describe("shared dialogs", () => {
  it("shows nothing until it's open", async () => {
    await render(
      <CreateGroupDialog isOpen={false} onChangeOpen={vi.fn()} onConfirm={vi.fn(async () => {})} />,
    );

    expect(screen.queryByText("Create group")).not.toBeOnTheScreen();
  });

  it("creates a group", async () => {
    const onConfirm = vi.fn(async () => {});
    await render(<CreateGroupDialog isOpen onChangeOpen={vi.fn()} onConfirm={onConfirm} />);

    expect(screen.getByRole("heading", { name: "Create group" })).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Create" })).toBeDisabled();
    await userEvent.type(screen.getByLabelText("Name"), " Friday night ");
    await press("Create");

    expect(onConfirm).toHaveBeenCalledExactlyOnceWith({ name: "Friday night" });
  });

  it("adds a game, with player counts from the buttons", async () => {
    const onConfirm = vi.fn(async () => {});
    await render(
      <QueryClientProvider client={queryClient}>
        <CreateGameDialog
          isOpen
          onChangeOpen={vi.fn()}
          onConfirm={onConfirm}
          searchCatalog={async () => []}
          getCatalogGame={() => Promise.reject(new Error("Not used"))}
        />
      </QueryClientProvider>,
    );

    await userEvent.type(screen.getByLabelText("Name"), "Catan");
    await press("Increase minimum players");
    await press("Submit");

    expect(onConfirm).toHaveBeenCalledExactlyOnceWith({
      name: "Catan",
      minimumPlayers: 2,
      maximumPlayers: 4,
    });
  });

  it("closes without leaving when cancelled, and shows an error if leaving fails", async () => {
    const onChangeOpen = vi.fn();
    const onConfirm = vi.fn(() => Promise.reject(new Error("Network error")));
    await render(
      <LeaveGroupDialog
        groupName="Friday night"
        isOwner={false}
        isLastMember={false}
        icon={null}
        isOpen
        onChangeOpen={onChangeOpen}
        onConfirm={onConfirm}
      />,
    );

    await press("Cancel");
    expect(onChangeOpen).toHaveBeenCalledExactlyOnceWith(false);
    expect(onConfirm).not.toHaveBeenCalled();

    await press("Leave group");
    expect(await screen.findByText(/Couldn't leave the group/)).toBeOnTheScreen();
  });

  it("lists the groups to hand over before deleting an account", async () => {
    await render(
      <DeleteAccountDialog
        icon={null}
        isOpen
        onChangeOpen={vi.fn()}
        onConfirm={async () => [{ id: "1", name: "Friday night" }]}
      />,
    );

    await press("Delete account");

    expect(await screen.findByText("Friday night")).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Delete account" })).not.toBeOnTheScreen();
  });
});
