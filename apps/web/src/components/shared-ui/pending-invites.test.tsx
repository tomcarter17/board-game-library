import type { GroupInvite } from "@board-game-library/data";
import { PendingInvites } from "@board-game-library/ui";
import { expect, it, vi } from "vitest";

import { render } from "@/utils/test-utils";

import "@/styles.css";

const invites: GroupInvite[] = [{ id: "invite-1", createdAt: "2026-12-09T12:00:00.000Z" }];

it("lists each invite with when it was created", async () => {
  const { getByRole } = await render(
    <PendingInvites icon={null} invites={invites} onRevoke={vi.fn()} />,
  );

  await expect.element(getByRole("listitem").getByText("Created 9 Dec 2026")).toBeVisible();
});

it("revokes an invite", async () => {
  const onRevoke = vi.fn().mockResolvedValue(undefined);
  const { getByRole } = await render(
    <PendingInvites icon={null} invites={invites} onRevoke={onRevoke} />,
  );

  await getByRole("button", { name: "Revoke invite link created 9 Dec 2026" }).click();

  expect(onRevoke).toHaveBeenCalledWith("invite-1");
});

it("shows an error if revoking fails", async () => {
  const onRevoke = vi.fn().mockRejectedValue(new Error("Network error"));
  const { getByRole, getByText } = await render(
    <PendingInvites icon={null} invites={invites} onRevoke={onRevoke} />,
  );

  await getByRole("button", { name: /Revoke/ }).click();

  await expect.element(getByText("Couldn't revoke the link. Please try again.")).toBeVisible();
});

it("says when there are no invites", async () => {
  const { getByText } = await render(
    <PendingInvites icon={null} invites={[]} onRevoke={vi.fn()} />,
  );

  await expect.element(getByText("No unused invite links.")).toBeVisible();
});
