import type { InvitePreview } from "@board-game-library/data";
import { INVITE_GONE_MESSAGE, JoinGroupCard } from "@board-game-library/ui";
import type { ComponentProps } from "react";
import { expect, it, vi } from "vitest";

import { render } from "@/utils/test-utils";

import "@/styles.css";

const preview: InvitePreview = {
  group: { id: "group-1", name: "Friday night" },
  memberCount: 3,
  invitedBy: { id: "alice", username: "alice" },
  isMember: false,
};

const renderCard = (props: Partial<ComponentProps<typeof JoinGroupCard>> = {}) =>
  render(
    <JoinGroupCard
      preview={preview}
      onJoin={vi.fn()}
      invalidIcon={null}
      groupsLink={<a href="/groups">Go to your groups</a>}
      renderGroupLink={(groupId) => <a href={`/groups/${groupId}`}>Go to group</a>}
      {...props}
    />,
  );

it("shows the group and who sent the invite", async () => {
  const { getByRole, getByText } = await renderCard();

  await expect.element(getByRole("heading", { name: "Friday night" })).toBeVisible();
  await expect.element(getByText("alice invited you to join")).toBeVisible();
  await expect.element(getByText("3 members")).toBeVisible();
});

it("joins the group", async () => {
  const onJoin = vi.fn().mockResolvedValue(undefined);
  const { getByRole } = await renderCard({ onJoin });

  await getByRole("button", { name: "Join group" }).click();

  expect(onJoin).toHaveBeenCalledTimes(1);
});

it("shows the message joining resolves to", async () => {
  const onJoin = vi.fn().mockResolvedValue(INVITE_GONE_MESSAGE);
  const { getByRole, getByText } = await renderCard({ onJoin });

  await getByRole("button", { name: "Join group" }).click();

  await expect.element(getByText(INVITE_GONE_MESSAGE)).toBeVisible();
});

it("shows a general error if joining fails for another reason", async () => {
  const onJoin = vi.fn().mockRejectedValue(new Error("Network error"));
  const { getByRole, getByText } = await renderCard({ onJoin });

  await getByRole("button", { name: "Join group" }).click();

  await expect.element(getByText("Something went wrong. Please try again.")).toBeVisible();
});

it("links members to the group instead of offering to join", async () => {
  const { getByRole } = await renderCard({ preview: { ...preview, isMember: true } });

  await expect
    .element(getByRole("heading", { name: "You're already in Friday night" }))
    .toBeVisible();
  await expect
    .element(getByRole("link", { name: "Go to group" }))
    .toHaveAttribute("href", "/groups/group-1");
  await expect.element(getByRole("button", { name: "Join group" })).not.toBeInTheDocument();
});

it("explains an invite that can't be used", async () => {
  const { getByRole } = await renderCard({ preview: null });

  await expect
    .element(getByRole("heading", { name: "This invite link doesn't work" }))
    .toBeVisible();
  await expect.element(getByRole("link", { name: "Go to your groups" })).toBeVisible();
});
