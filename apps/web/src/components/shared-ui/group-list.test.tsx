import type { Group } from "@board-game-library/data";
import { GroupList } from "@board-game-library/ui";
import { expect, it } from "vitest";

import { render } from "@/utils/test-utils";

import "@/styles.css";

const group = (overrides: Partial<Group>): Group => ({
  id: crypto.randomUUID(),
  name: "Friday night",
  role: "member",
  createdAt: new Date(2026, 11, 1).toISOString(),
  updatedAt: new Date(2026, 11, 1).toISOString(),
  ...overrides,
});

const renderGroupLink = ({ id }: Group, name: string) => (
  <a className="after:absolute after:inset-0" href={`/groups/${id}`}>
    {name}
  </a>
);

it("shows each group, marking the ones the user owns", async () => {
  const { getByRole } = await render(
    <GroupList
      emptyIcon={null}
      renderGroupLink={renderGroupLink}
      groups={[group({ name: "Family", role: "owner" }), group({ name: "Work", role: "member" })]}
    />,
  );

  const items = getByRole("listitem");
  await expect.element(items.nth(0).getByRole("heading", { name: "Family" })).toBeVisible();
  await expect.element(items.nth(0).getByText("Owner")).toBeVisible();
  await expect.element(items.nth(1).getByRole("heading", { name: "Work" })).toBeVisible();
  await expect.element(items.nth(1).getByText("Owner")).not.toBeInTheDocument();
});

it("links each group to its page", async () => {
  const family = group({ name: "Family" });
  const { getByRole } = await render(
    <GroupList emptyIcon={null} renderGroupLink={renderGroupLink} groups={[family]} />,
  );

  await expect
    .element(getByRole("link", { name: "Family" }))
    .toHaveAttribute("href", `/groups/${family.id}`);
});

it("makes the whole card a link", async () => {
  const { getByRole } = await render(
    <GroupList emptyIcon={null} renderGroupLink={renderGroupLink} groups={[group({})]} />,
  );

  const link = getByRole("link").element();
  const card = getByRole("listitem").element().getBoundingClientRect();
  for (const [x, y] of [
    [card.left + 15, card.top + 15],
    [card.right - 15, card.bottom - 15],
  ] as const) {
    expect(document.elementFromPoint(x, y)).toBe(link);
  }
});

it("shows an empty state with the given action when there are no groups", async () => {
  const { getByText, getByRole } = await render(
    <GroupList
      emptyIcon={null}
      renderGroupLink={renderGroupLink}
      groups={[]}
      emptyAction={<button type="button">Create group</button>}
    />,
  );

  await expect.element(getByText("No groups yet")).toBeVisible();
  await expect.element(getByRole("button", { name: "Create group" })).toBeVisible();
});
