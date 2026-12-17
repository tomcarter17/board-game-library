import type { InvitePreview } from "@board-game-library/data";
import { expect, it, vi } from "vitest";

import { renderWithRouter } from "@/utils/test-utils";

import JoinGroupCard, { INVITE_GONE_MESSAGE } from "./join-group-card";

const preview: InvitePreview = {
  group: { id: "group-1", name: "Friday night" },
  memberCount: 3,
  invitedBy: { id: "alice", username: "alice" },
  isMember: false,
};

it("shows the group and who sent the invite", async () => {
  const { getByRole, getByText } = await renderWithRouter(
    <JoinGroupCard preview={preview} onJoin={vi.fn()} />,
  );

  await expect.element(getByRole("heading", { name: "Friday night" })).toBeVisible();
  await expect.element(getByText("alice invited you to join")).toBeVisible();
  await expect.element(getByText("3 members")).toBeVisible();
});

it("joins the group", async () => {
  const onJoin = vi.fn().mockResolvedValue(undefined);
  const { getByRole } = await renderWithRouter(<JoinGroupCard preview={preview} onJoin={onJoin} />);

  await getByRole("button", { name: "Join group" }).click();

  expect(onJoin).toHaveBeenCalledTimes(1);
});

it("shows the message joining resolves to", async () => {
  const onJoin = vi.fn().mockResolvedValue(INVITE_GONE_MESSAGE);
  const { getByRole, getByText } = await renderWithRouter(
    <JoinGroupCard preview={preview} onJoin={onJoin} />,
  );

  await getByRole("button", { name: "Join group" }).click();

  await expect.element(getByText(INVITE_GONE_MESSAGE)).toBeVisible();
});

it("shows a general error if joining fails for another reason", async () => {
  const onJoin = vi.fn().mockRejectedValue(new Error("Network error"));
  const { getByRole, getByText } = await renderWithRouter(
    <JoinGroupCard preview={preview} onJoin={onJoin} />,
  );

  await getByRole("button", { name: "Join group" }).click();

  await expect.element(getByText("Something went wrong. Please try again.")).toBeVisible();
});

it("links members to the group instead of offering to join", async () => {
  const { getByRole } = await renderWithRouter(
    <JoinGroupCard preview={{ ...preview, isMember: true }} onJoin={vi.fn()} />,
  );

  await expect
    .element(getByRole("heading", { name: "You're already in Friday night" }))
    .toBeVisible();
  await expect.element(getByRole("link", { name: "Go to group" })).toBeVisible();
  await expect.element(getByRole("button", { name: "Join group" })).not.toBeInTheDocument();
});

it("explains an invite that can't be used", async () => {
  const { getByRole } = await renderWithRouter(<JoinGroupCard preview={null} onJoin={vi.fn()} />);

  await expect
    .element(getByRole("heading", { name: "This invite link doesn't work" }))
    .toBeVisible();
  await expect.element(getByRole("link", { name: "Go to your groups" })).toBeVisible();
});
