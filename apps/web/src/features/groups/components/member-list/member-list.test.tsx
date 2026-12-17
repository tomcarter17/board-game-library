import type { GroupMember } from "@board-game-library/data";
import { expect, it, vi } from "vitest";

import { render } from "@/utils/test-utils";

import MemberList from "./member-list";

const member = (overrides: Partial<GroupMember>): GroupMember => ({
  id: crypto.randomUUID(),
  username: "alice",
  role: "member",
  joinedAt: new Date(2026, 11, 1).toISOString(),
  ...overrides,
});

it("shows each member, marking the owner", async () => {
  const { getByRole } = await render(
    <MemberList
      members={[member({ username: "alice", role: "owner" }), member({ username: "bob" })]}
    />,
  );

  const items = getByRole("listitem");
  await expect.element(items.nth(0).getByText("alice")).toBeVisible();
  await expect.element(items.nth(0).getByText("Owner")).toBeVisible();
  await expect.element(items.nth(1).getByText("bob")).toBeVisible();
  await expect.element(items.nth(1).getByText("Owner")).not.toBeInTheDocument();
});

it("marks the signed-in user, ignoring case", async () => {
  const { getByRole } = await render(
    <MemberList
      currentUsername="BOB"
      members={[member({ username: "alice", role: "owner" }), member({ username: "bob" })]}
    />,
  );

  const items = getByRole("listitem");
  await expect.element(items.nth(0).getByText("(you)")).not.toBeInTheDocument();
  await expect.element(items.nth(1).getByText("(you)")).toBeVisible();
});

it("shows when each member joined", async () => {
  const joinedAt = new Date(2026, 10, 15);
  const { getByText } = await render(
    <MemberList members={[member({ joinedAt: joinedAt.toISOString() })]} />,
  );

  const expected = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(joinedAt);
  await expect.element(getByText(`Joined ${expected}`)).toBeVisible();
});

it("lets the owner make another member the owner", async () => {
  const bob = member({ username: "bob" });
  const onMakeOwner = vi.fn();
  const { getByRole } = await render(
    <MemberList
      currentUsername="alice"
      members={[member({ username: "alice", role: "owner" }), bob]}
      onMakeOwner={onMakeOwner}
    />,
  );

  await expect
    .element(getByRole("button", { name: "Make alice the owner" }))
    .not.toBeInTheDocument();
  await getByRole("button", { name: "Make bob the owner" }).click();

  expect(onMakeOwner).toHaveBeenCalledWith(bob);
});

it("doesn't offer to make anyone the owner unless asked to", async () => {
  const { getByRole } = await render(
    <MemberList
      members={[member({ username: "alice", role: "owner" }), member({ username: "bob" })]}
    />,
  );

  await expect.element(getByRole("button", { name: /Make .* the owner/ })).not.toBeInTheDocument();
});
