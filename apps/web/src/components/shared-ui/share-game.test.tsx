import type { Group } from "@board-game-library/data";
import { ShareGame } from "@board-game-library/ui";
import { expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";

import { render } from "@/utils/test-utils";

import "@/styles.css";

const createdAt = new Date(2026, 11, 1).toISOString();
const groups: Group[] = [
  { id: "family", name: "Family", role: "owner", createdAt, updatedAt: createdAt },
  { id: "friday", name: "Friday night", role: "member", createdAt, updatedAt: createdAt },
];

const renderGroups = (props: Partial<Parameters<typeof ShareGame>[0]> = {}) =>
  render(
    <ShareGame
      groups={groups}
      sharedGroupIds={["friday"]}
      onShare={vi.fn().mockResolvedValue(undefined)}
      onUnshare={vi.fn().mockResolvedValue(undefined)}
      renderGroupsLink={(text) => <a href="/groups">{text}</a>}
      {...props}
    />,
  );

it("shows which groups the game is shared with", async () => {
  const { getByRole } = await renderGroups();

  await expect.element(getByRole("switch", { name: "Family" })).not.toBeChecked();
  await expect.element(getByRole("switch", { name: "Friday night" })).toBeChecked();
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
  await expect.element(getByRole("switch", { name: "Family" })).not.toBeChecked();
});

it("changes a switch with the keyboard, one at a time", async () => {
  let finish = () => {};
  const onShare = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
  const { getByRole } = await renderGroups({ onShare });
  const family = getByRole("switch", { name: "Family" });

  await userEvent.tab();
  await expect.element(family).toHaveFocus();
  await userEvent.keyboard(" ");

  // It moves straight away, and nothing else can change until it's saved
  await expect.element(family).toBeChecked();
  await expect.element(getByRole("switch", { name: "Friday night" })).toBeDisabled();
  await userEvent.keyboard(" ");
  expect(onShare).toHaveBeenCalledExactlyOnceWith("family");

  finish();
  await expect.element(family).toBeEnabled();
  await expect.element(family).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  expect(onShare).toHaveBeenCalledTimes(2);
  finish();
});

it("points users who aren't in any groups to the groups page", async () => {
  const { getByRole } = await renderGroups({ groups: [] });

  await expect
    .element(getByRole("link", { name: "Create or join a group" }))
    .toHaveAttribute("href", "/groups");
});
