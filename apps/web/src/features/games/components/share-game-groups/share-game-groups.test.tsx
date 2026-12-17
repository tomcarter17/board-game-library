import type { Group } from "@board-game-library/data";
import { expect, it, vi } from "vitest";

import { renderWithRouter } from "@/utils/test-utils";

import ShareGameGroups from "./share-game-groups";

const createdAt = new Date(2026, 11, 1).toISOString();
const groups: Group[] = [
  { id: "family", name: "Family", role: "owner", createdAt, updatedAt: createdAt },
  { id: "friday", name: "Friday night", role: "member", createdAt, updatedAt: createdAt },
];

const renderGroups = (props: Partial<Parameters<typeof ShareGameGroups>[0]> = {}) =>
  renderWithRouter(
    <ShareGameGroups
      groups={groups}
      sharedGroupIds={["friday"]}
      onShare={vi.fn().mockResolvedValue(undefined)}
      onUnshare={vi.fn().mockResolvedValue(undefined)}
      {...props}
    />,
  );

it("shows which groups the game is shared with", async () => {
  const { getByRole } = await renderGroups();

  await expect.element(getByRole("checkbox", { name: "Family" })).not.toBeChecked();
  await expect.element(getByRole("checkbox", { name: "Friday night" })).toBeChecked();
});

it("shares the game with a group", async () => {
  const onShare = vi.fn().mockResolvedValue(undefined);
  const { getByText } = await renderGroups({ onShare });

  await getByText("Family").click();

  expect(onShare).toHaveBeenCalledWith("family");
});

it("unshares the game from a group", async () => {
  const onUnshare = vi.fn().mockResolvedValue(undefined);
  const { getByText } = await renderGroups({ onUnshare });

  await getByText("Friday night").click();

  expect(onUnshare).toHaveBeenCalledWith("friday");
});

it("shows an error and the unchanged state if sharing fails", async () => {
  const onShare = vi.fn().mockRejectedValue(new Error("Network error"));
  const { getByRole, getByText } = await renderGroups({ onShare });

  await getByText("Family").click();

  await expect.element(getByText("Couldn't share the game. Please try again.")).toBeVisible();
  await expect.element(getByRole("checkbox", { name: "Family" })).not.toBeChecked();
});

it("points users who aren't in any groups to the groups page", async () => {
  const { getByRole } = await renderGroups({ groups: [] });

  await expect
    .element(getByRole("link", { name: "Create or join a group" }))
    .toHaveAttribute("href", "/groups");
});
