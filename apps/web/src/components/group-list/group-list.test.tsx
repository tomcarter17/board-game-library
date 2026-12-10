import { expect, it } from "vitest";

import type { Group } from "@/api/groups";

import { render } from "../../utils/test-utils";
import GroupList from "./group-list";

const group = (overrides: Partial<Group>): Group => ({
  id: crypto.randomUUID(),
  name: "Friday night",
  role: "member",
  createdAt: new Date(2026, 11, 1).toISOString(),
  updatedAt: new Date(2026, 11, 1).toISOString(),
  ...overrides,
});

it("shows each group, marking the ones the user owns", async () => {
  const { getByRole } = await render(
    <GroupList
      groups={[group({ name: "Family", role: "owner" }), group({ name: "Work", role: "member" })]}
    />,
  );

  const items = getByRole("listitem");
  await expect.element(items.nth(0).getByRole("heading", { name: "Family" })).toBeVisible();
  await expect.element(items.nth(0).getByText("Owner")).toBeVisible();
  await expect.element(items.nth(1).getByRole("heading", { name: "Work" })).toBeVisible();
  await expect.element(items.nth(1).getByText("Owner")).not.toBeInTheDocument();
});

it("shows an empty state with the given action when there are no groups", async () => {
  const { getByText, getByRole } = await render(
    <GroupList groups={[]} emptyAction={<button type="button">Create group</button>} />,
  );

  await expect.element(getByText("No groups yet")).toBeVisible();
  await expect.element(getByRole("button", { name: "Create group" })).toBeVisible();
});
