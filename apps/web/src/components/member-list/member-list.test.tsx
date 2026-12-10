import { expect, it } from "vitest";

import type { GroupMember } from "@/api/groups";

import { render } from "../../utils/test-utils";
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
