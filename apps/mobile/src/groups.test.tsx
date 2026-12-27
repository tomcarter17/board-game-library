import {
  GroupLibrary,
  GroupList,
  JoinGroupCard,
  MemberList,
  PendingInvites,
} from "@board-game-library/ui";
import { Text } from "react-native";
import { describe, expect, it, vi } from "vitest";

import { render, screen, userEvent } from "@/utils/test-utils";

const createdAt = "2026-12-01T00:00:00.000Z";
const press = (name: string | RegExp) => userEvent.press(screen.getByRole("button", { name }));

// The shared groups components (packages/ui) on iOS and Android
describe("shared groups components", () => {
  it("lists groups, marking the ones the user owns", async () => {
    await render(
      <GroupList
        emptyIcon={null}
        groups={[
          { id: "1", name: "Family", role: "owner", createdAt, updatedAt: createdAt },
          { id: "2", name: "Work", role: "member", createdAt, updatedAt: createdAt },
        ]}
        renderGroupLink={(_group, name) => name}
      />,
    );

    expect(screen.getByRole("heading", { name: "Family" })).toBeOnTheScreen();
    expect(screen.getByRole("heading", { name: "Work" })).toBeOnTheScreen();
    expect(screen.getAllByText("Owner")).toHaveLength(1);
  });

  it("links only the user's own games in a group's library", async () => {
    const game = { minimumPlayers: 2, maximumPlayers: 4, sharedAt: createdAt };
    await render(
      <GroupLibrary
        currentUsername="BOB"
        emptyIcon={null}
        games={[
          { ...game, id: "1", name: "Azul", owner: { id: "a", username: "alice" } },
          { ...game, id: "2", name: "Root", owner: { id: "b", username: "bob" } },
        ]}
        renderGameLink={(_game, name) => <Text role="link">{name}</Text>}
      />,
    );

    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Root" })).toBeOnTheScreen();
    expect(screen.getByText("alice")).toBeOnTheScreen();
    expect(screen.getByText("Yours")).toBeOnTheScreen();
  });

  it("lets the owner make another member the owner", async () => {
    const onMakeOwner = vi.fn();
    const bob = { id: "2", username: "bob", role: "member" as const, joinedAt: createdAt };
    await render(
      <MemberList
        currentUsername="alice"
        members={[{ id: "1", username: "alice", role: "owner", joinedAt: createdAt }, bob]}
        onMakeOwner={onMakeOwner}
      />,
    );

    expect(screen.queryByRole("button", { name: "Make alice the owner" })).toBeNull();
    await press("Make bob the owner");
    expect(onMakeOwner).toHaveBeenCalledExactlyOnceWith(bob);
  });

  it("shows an error if revoking an invite fails", async () => {
    await render(
      <PendingInvites
        icon={null}
        invites={[{ id: "1", createdAt }]}
        onRevoke={() => Promise.reject(new Error("Network error"))}
      />,
    );

    await press("Revoke invite link created 1 Dec 2026");
    expect(await screen.findByText(/Couldn't revoke the link/)).toBeOnTheScreen();
  });

  it("joins a group, or shows why it couldn't", async () => {
    const onJoin = vi.fn(async () => "This link has been used.");
    await render(
      <JoinGroupCard
        preview={{
          group: { id: "1", name: "Friday night" },
          memberCount: 3,
          invitedBy: { id: "a", username: "alice" },
          isMember: false,
        }}
        onJoin={onJoin}
        invalidIcon={null}
        groupsLink={null}
        renderGroupLink={() => null}
      />,
    );

    expect(screen.getByText("alice invited you to join")).toBeOnTheScreen();
    await press("Join group");
    expect(await screen.findByText("This link has been used.")).toBeOnTheScreen();
  });
});
